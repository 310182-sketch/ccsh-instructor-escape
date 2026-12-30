const CODE_LENGTH = 5
const { randomBytes } = require('node:crypto')
const { neon } = require('@neondatabase/serverless')

function reply(res, status, body) {
  res.status(status).json(body)
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  try { return JSON.parse(req.body || '{}') } catch { return {} }
}

function dbUrl() {
  const value = process.env.DATABASE_URL
  if (!value) throw new Error('Vercel 尚未設定 DATABASE_URL')
  const url = new URL(value)
  if (!url.hostname.endsWith('.neon.tech')) throw new Error('DATABASE_URL 必須指向 Neon PostgreSQL')
  return { connectionString: value }
}

let sql
async function query(statement, params = []) {
  if (!sql) sql = neon(dbUrl().connectionString)
  return sql.query(statement, params)
}

let schemaPromise
async function ensureSchema() {
  if (!schemaPromise) schemaPromise = (async () => {
    await query(`CREATE TABLE IF NOT EXISTS game_rooms (
      code CHAR(5) PRIMARY KEY,
      host_player_id TEXT,
      game_state JSONB NOT NULL DEFAULT '{"phase":"idle"}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`)
    await query(`CREATE TABLE IF NOT EXISTS game_room_players (
      room_code CHAR(5) NOT NULL REFERENCES game_rooms(code) ON DELETE CASCADE,
      player_id TEXT NOT NULL,
      slot SMALLINT NOT NULL CHECK (slot IN (1, 2)),
      name VARCHAR(18) NOT NULL,
      x REAL NOT NULL DEFAULT 0,
      z REAL NOT NULL DEFAULT 0,
      floor SMALLINT NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (room_code, player_id),
      UNIQUE (room_code, slot)
    )`)
    await query('ALTER TABLE game_room_players ADD COLUMN IF NOT EXISTS floor SMALLINT NOT NULL DEFAULT 0')
  })().catch(error => { schemaPromise = null; throw error })
  await schemaPromise
}

function cleanName(value) {
  return String(value || '').trim().replace(/[<>\u0000-\u001f]/g, '').slice(0, 18) || '同學'
}

function validIdentity(code, playerId) {
  return typeof code === 'string' && /^[A-Z0-9]{5}$/.test(code) &&
    typeof playerId === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(playerId)
}

async function newCode() {
  const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
  for (let attempt = 0; attempt < 8; attempt++) {
    const bytes = randomBytes(CODE_LENGTH)
    const code = [...bytes].map(byte => alphabet[byte % alphabet.length]).join('')
    const exists = await query('SELECT 1 FROM game_rooms WHERE code = $1', [code])
    if (!exists.length) return code
  }
  throw new Error('暫時無法產生房間代碼，請再試一次')
}

async function createRoom(playerId, name) {
  await query(`DELETE FROM game_rooms WHERE updated_at < now() - interval '1 day' AND NOT EXISTS (
    SELECT 1 FROM game_room_players WHERE room_code = game_rooms.code AND active = TRUE
      AND last_seen > now() - interval '30 seconds'
  )`)
  const code = await newCode()
  const initialState = JSON.stringify({ phase: 'idle', mode: 'patrol', count: 0, players: [] })
  await sql.transaction([
    sql`INSERT INTO game_rooms (code, host_player_id, game_state) VALUES (${code}, ${playerId}, ${initialState}::jsonb)`,
    sql`INSERT INTO game_room_players (room_code, player_id, slot, name) VALUES (${code}, ${playerId}, 1, ${cleanName(name)})`
  ])
  return { code, playerId, hostPlayerId: playerId }
}

async function joinRoom(code, playerId, name) {
  const room = await query('SELECT code, host_player_id FROM game_rooms WHERE code = $1', [code])
  if (!room.length) throw Object.assign(new Error('找不到這個房間，請確認房碼。'), { status: 404 })
  const existing = await query('UPDATE game_room_players SET active = TRUE, last_seen = now(), name = $3 WHERE room_code = $1 AND player_id = $2 RETURNING player_id, slot', [code, playerId, cleanName(name)])
  if (!existing.length) {
    const slots = await query('SELECT slot FROM game_room_players WHERE room_code = $1 AND active = TRUE AND last_seen > now() - interval \'30 seconds\'', [code])
    const used = new Set(slots.map(row => Number(row.slot)))
    const slot = [1, 2].find(candidate => !used.has(candidate))
    if (!slot) throw Object.assign(new Error('這個房間已有兩位玩家。'), { status: 409 })
    const added = await query(`INSERT INTO game_room_players (room_code, player_id, slot, name)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (room_code, slot) DO UPDATE SET
        player_id = EXCLUDED.player_id, name = EXCLUDED.name, active = TRUE, last_seen = now(), x = 0, z = 0
      WHERE game_room_players.active = FALSE OR game_room_players.last_seen <= now() - interval '30 seconds'
      RETURNING player_id, slot`, [code, playerId, slot, cleanName(name)])
    if (!added.length) throw Object.assign(new Error('有人剛加入這個房間，請重新輸入房碼。'), { status: 409 })
  }
  await query(`UPDATE game_rooms SET host_player_id = $2, updated_at = now()
    WHERE code = $1 AND (host_player_id IS NULL OR NOT EXISTS (
      SELECT 1 FROM game_room_players WHERE room_code = $1 AND player_id = game_rooms.host_player_id
        AND active = TRUE AND last_seen > now() - interval '30 seconds'
    ))`, [code, playerId])
  const latest = await query('SELECT host_player_id FROM game_rooms WHERE code = $1', [code])
  return { code, playerId, hostPlayerId: latest[0]?.host_player_id || playerId }
}

function formatRoomSnapshot(rooms, players) {
  if (!rooms.length) throw Object.assign(new Error('房間已不存在。'), { status: 404 })
  let gameState = rooms[0].game_state
  if (typeof gameState === 'string') { try { gameState = JSON.parse(gameState) } catch { gameState = { phase: 'idle' } } }
  return {
    room: { code: rooms[0].code.trim(), hostPlayerId: rooms[0].host_player_id, gameState },
    players: players.filter(player => player.active && player.online).map(({ player_id, slot, name, x, z, floor }) => ({ id: player_id, slot: Number(slot), name, x: Number(x), z: Number(z), floor: Number(floor) }))
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: '請使用 POST。' })
  try {
    const body = parseBody(req)
    const action = String(body.action || '')
    const playerId = String(body.playerId || '')
    if (!/^[A-Za-z0-9-]{8,64}$/.test(playerId)) return reply(res, 400, { error: '玩家識別碼無效。' })
    if (!['create', 'join', 'tick', 'leave'].includes(action)) return reply(res, 400, { error: '不支援的房間操作。' })
    const code = String(body.code || '').trim().toUpperCase()
    if (action !== 'create' && !validIdentity(code, playerId)) return reply(res, 400, { error: '房碼或玩家識別碼無效。' })
    await ensureSchema()
    if (action === 'create') return reply(res, 200, await createRoom(playerId, body.name))
    if (action === 'join') return reply(res, 200, await joinRoom(code, playerId, body.name))
    if (action === 'tick') {
      const x = Number(body.x), z = Number(body.z), floor = Math.max(0, Math.min(20, Math.trunc(Number(body.floor) || 0)))
      if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > 120 || Math.abs(z) > 120) return reply(res, 400, { error: '玩家位置無效。' })
      const statements = [
        sql`UPDATE game_room_players SET x = ${x}, z = ${z}, floor = ${floor}, active = TRUE, last_seen = now()
          WHERE room_code = ${code} AND player_id = ${playerId} RETURNING player_id`,
        sql`UPDATE game_rooms SET host_player_id = (
            SELECT player_id FROM game_room_players WHERE room_code = ${code} AND active = TRUE
              AND last_seen > now() - interval '30 seconds' ORDER BY slot LIMIT 1
          ), updated_at = now()
          WHERE code = ${code} AND host_player_id IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM game_room_players WHERE room_code = ${code} AND player_id = game_rooms.host_player_id
              AND active = TRUE AND last_seen > now() - interval '30 seconds'
          )`
      ]
      if (body.gameState) statements.push(sql`UPDATE game_rooms SET game_state = ${JSON.stringify(body.gameState)}::jsonb, updated_at = now()
        WHERE code = ${code} AND host_player_id = ${playerId}`)
      statements.push(
        sql`SELECT code, host_player_id, game_state FROM game_rooms WHERE code = ${code}`,
        sql`SELECT player_id, slot, name, x, z, floor, active, last_seen > now() - interval '30 seconds' AS online
          FROM game_room_players WHERE room_code = ${code} ORDER BY slot`
      )
      const results = await sql.transaction(statements)
      if (!results[0].length) return reply(res, 404, { error: '你已離開這個房間。' })
      const roomOffset = body.gameState ? 3 : 2
      return reply(res, 200, formatRoomSnapshot(results[roomOffset], results[roomOffset + 1]))
    }
    if (action === 'leave') {
      await query('UPDATE game_room_players SET active = FALSE, last_seen = now() WHERE room_code = $1 AND player_id = $2', [code, playerId])
      const rooms = await query('SELECT host_player_id FROM game_rooms WHERE code = $1', [code])
      if (rooms[0]?.host_player_id === playerId) {
        const next = await query(`SELECT player_id FROM game_room_players WHERE room_code = $1 AND active = TRUE ORDER BY slot LIMIT 1`, [code])
        await query('UPDATE game_rooms SET host_player_id = $2, updated_at = now() WHERE code = $1', [code, next[0]?.player_id || null])
      }
      return reply(res, 200, { left: true })
    }
    return reply(res, 400, { error: '不支援的房間操作。' })
  } catch (error) {
    console.error('Room API error:', error)
    return reply(res, error.status || 503, { error: error.status ? error.message : '多人服務暫時無法連線，請稍後再試。' })
  }
}

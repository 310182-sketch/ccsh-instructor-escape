const crypto = require('node:crypto')
const { Pool } = require('pg')

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE = /^[A-HJ-NP-Z2-9]{6}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN = /^[A-Za-z0-9_-]{43}$/
const SPAWN = { x: 1.84, z: 77, height: 0, yaw: 0, floor: 1 }

class GameError extends Error {
  constructor(code, status, message) { super(message); this.code = code; this.status = status }
}
const invalid = () => new GameError('invalid_input', 400, '輸入資料不正確。')
const missingRoom = () => new GameError('room_not_found', 404, '找不到房間，或房間已過期。')
const expiredPlayer = () => new GameError('session_expired', 401, '連線已逾時，請重新加入房間。')

function nameValue(value) {
  if (typeof value !== 'string') throw invalid()
  const name = value.trim()
  if (!name || Array.from(name).length > 16 || /[\u0000-\u001f\u007f-\u009f]/.test(name)) throw invalid()
  return name
}
function roomValue(value) {
  if (typeof value !== 'string') throw invalid()
  const code = value.trim().toUpperCase()
  if (!CODE.test(code)) throw invalid()
  return code
}
function sessionValue(body) {
  const roomCode = roomValue(body.roomCode)
  if (typeof body.playerId !== 'string' || !UUID.test(body.playerId) || typeof body.token !== 'string' || !TOKEN.test(body.token)) throw invalid()
  return { roomCode, playerId: body.playerId.toLowerCase(), tokenHash: crypto.createHash('sha256').update(body.token).digest('hex') }
}
function number(value, minimum, maximum) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum || value > maximum) throw invalid()
  return value
}
function positionValue(position) {
  if (!position || typeof position !== 'object' || Array.isArray(position)) throw invalid()
  const floor = number(position.floor, 1, 5)
  if (!Number.isInteger(floor)) throw invalid()
  return {
    x: number(position.x, -150, 150), z: number(position.z, -150, 150),
    height: number(position.height, -5, 40), yaw: number(position.yaw, -1000, 1000), floor
  }
}
function worldValue(world) {
  if (!world || typeof world !== 'object' || Array.isArray(world) || !world.instructor || typeof world.instructor !== 'object') throw invalid()
  if (!['playing', 'won', 'lost'].includes(world.phase) || !['patrol', 'chase', 'search'].includes(world.instructor.mode)) throw invalid()
  if (!Array.isArray(world.items) || world.items.length !== 3 || world.items.some(item => typeof item !== 'boolean')) throw invalid()
  if (!Array.isArray(world.caught) || world.caught.length > 4 || world.caught.some(id => typeof id !== 'string' || !UUID.test(id)) || new Set(world.caught).size !== world.caught.length) throw invalid()
  if (!Number.isSafeInteger(world.sequence) || world.sequence < 0) throw invalid()
  return {
    phase: world.phase,
    instructor: {
      x: number(world.instructor.x, -150, 150), z: number(world.instructor.z, -150, 150),
      height: number(world.instructor.height, -5, 40), heading: number(world.instructor.heading, -1000, 1000), mode: world.instructor.mode
    },
    items: [...world.items], caught: [...world.caught], sequence: world.sequence
  }
}
function newCode() {
  let code = ''
  for (let i = 0; i < 6; i++) code += ALPHABET[crypto.randomInt(ALPHABET.length)]
  return code
}
function newIdentity(name) {
  const token = crypto.randomBytes(32).toString('base64url')
  return { id: crypto.randomUUID(), token, tokenHash: crypto.createHash('sha256').update(token).digest('hex'), name }
}
function publicPlayer(row, hostId) {
  return { id: row.id, name: row.name, ...row.position, lastSeen: new Date(row.last_seen).toISOString(), isHost: row.id === hostId }
}
function snapshot(code, playerId, hostId, players, world) {
  return { roomCode: code, playerId, isHost: playerId === hostId, players: players.map(player => publicPlayer(player, hostId)), world: world || null }
}

class PostgresStore {
  constructor(connectionString, testPool) {
    this.pool = testPool || new Pool({ connectionString, max: 1, connectionTimeoutMillis: 10000, idleTimeoutMillis: 10000, allowExitOnIdle: true })
    if (!testPool) this.pool.on('error', () => console.error('Multiplayer database connection ended.'))
  }
  async transaction(fn) {
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await fn(client)
      await client.query('COMMIT')
      return result
    } catch (error) {
      try { await client.query('ROLLBACK') } catch (_) { /* preserve the original failure */ }
      throw error
    } finally { client.release() }
  }
  async create(identity) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = newCode()
      try {
        return await this.transaction(async client => {
          await client.query('DELETE FROM ccsh_rooms WHERE expires_at < NOW()')
          await client.query('INSERT INTO ccsh_rooms(code, host_id) VALUES ($1,$2)', [code, identity.id])
          const added = await client.query('INSERT INTO ccsh_players(id,room_code,token_hash,name,position) VALUES ($1,$2,$3,$4,$5::jsonb) RETURNING *', [identity.id, code, identity.tokenHash, identity.name, JSON.stringify(SPAWN)])
          return snapshot(code, identity.id, identity.id, added.rows, null)
        })
      } catch (error) { if (error.code !== '23505' || attempt === 7) throw error }
    }
  }
  async room(client, code) {
    const result = await client.query('SELECT code,host_id,world FROM ccsh_rooms WHERE code=$1 AND expires_at>NOW() FOR UPDATE', [code])
    if (!result.rows.length) throw missingRoom()
    await client.query("DELETE FROM ccsh_players WHERE room_code=$1 AND last_seen < NOW() - INTERVAL '45 seconds'", [code])
    const players = (await client.query('SELECT * FROM ccsh_players WHERE room_code=$1 ORDER BY joined_at,id', [code])).rows
    const room = result.rows[0]
    const hostId = players.some(player => player.id === room.host_id) ? room.host_id : players[0]?.id || null
    return { room, players, hostId }
  }
  authenticate(players, session) {
    const player = players.find(item => item.id === session.playerId && item.token_hash.trim() === session.tokenHash)
    if (!player) throw expiredPlayer()
    return player
  }
  async join(code, identity) {
    return this.transaction(async client => {
      const { room, players, hostId } = await this.room(client, code)
      if (players.length >= 4) throw new GameError('room_full', 409, '房間已滿（最多四人）。')
      const added = await client.query('INSERT INTO ccsh_players(id,room_code,token_hash,name,position) VALUES ($1,$2,$3,$4,$5::jsonb) RETURNING *', [identity.id, code, identity.tokenHash, identity.name, JSON.stringify(SPAWN)])
      const nextHost = hostId || identity.id, world = players.length ? room.world : null
      players.push(added.rows[0])
      await client.query("UPDATE ccsh_rooms SET host_id=$2,world=$3::jsonb,expires_at=NOW()+INTERVAL '30 minutes' WHERE code=$1", [code, nextHost, world && JSON.stringify(world)])
      return snapshot(code, identity.id, nextHost, players, world)
    })
  }
  async sync(session, position, proposedWorld) {
    return this.transaction(async client => {
      const { room, players, hostId } = await this.room(client, session.roomCode)
      const player = this.authenticate(players, session)
      if (proposedWorld && hostId !== player.id) throw new GameError('host_only', 403, '只有房主可以更新教官與共用任務。')
      const changed = await client.query('UPDATE ccsh_players SET position=$2::jsonb,last_seen=NOW() WHERE id=$1 RETURNING *', [player.id, JSON.stringify(position)])
      players[players.indexOf(player)] = changed.rows[0]
      const world = proposedWorld && (!room.world || proposedWorld.sequence > room.world.sequence) ? proposedWorld : room.world
      await client.query("UPDATE ccsh_rooms SET host_id=$2,world=$3::jsonb,expires_at=NOW()+INTERVAL '30 minutes' WHERE code=$1", [session.roomCode, hostId, world && JSON.stringify(world)])
      return snapshot(session.roomCode, player.id, hostId, players, world)
    })
  }
  async leave(session) {
    return this.transaction(async client => {
      const { room, players } = await this.room(client, session.roomCode)
      const player = this.authenticate(players, session)
      await client.query('DELETE FROM ccsh_players WHERE id=$1', [player.id])
      const remaining = players.filter(item => item.id !== player.id)
      if (!remaining.length) await client.query('DELETE FROM ccsh_rooms WHERE code=$1', [session.roomCode])
      else {
        const hostId = remaining.some(item => item.id === room.host_id) ? room.host_id : remaining[0].id
        await client.query("UPDATE ccsh_rooms SET host_id=$2,expires_at=NOW()+INTERVAL '30 minutes' WHERE code=$1", [session.roomCode, hostId])
      }
      return { ok: true }
    })
  }
}

let database
function defaultStore() {
  if (!process.env.DATABASE_URL) throw new GameError('not_configured', 503, '多人服務尚未設定，請稍後再試。')
  if (!database) database = new PostgresStore(process.env.DATABASE_URL)
  return database
}
function createHandler({ store } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    try {
      if (req.method !== 'POST') throw new GameError('method_not_allowed', 405, '請使用 POST。')
      const size = Number(req.headers?.['content-length'] || 0)
      if (size > 8192) throw new GameError('too_large', 413, '資料過大。')
      let body = req.body
      if (typeof body === 'string') {
        if (Buffer.byteLength(body) > 8192) throw new GameError('too_large', 413, '資料過大。')
        try { body = JSON.parse(body) } catch (_) { throw invalid() }
      }
      if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body)) > 8192) throw invalid()
      const db = store || defaultStore()
      let result
      if (body.action === 'create') {
        const identity = newIdentity(nameValue(body.name))
        result = { ...await db.create(identity), token: identity.token }
      } else if (body.action === 'join') {
        const code = roomValue(body.roomCode), identity = newIdentity(nameValue(body.name))
        result = { ...await db.join(code, identity), token: identity.token }
      } else if (body.action === 'sync') {
        const session = sessionValue(body), position = positionValue(body.position)
        result = await db.sync(session, position, body.world === undefined || body.world === null ? null : worldValue(body.world))
      } else if (body.action === 'leave') {
        result = await db.leave(sessionValue(body))
      } else throw invalid()
      res.statusCode = 200
      res.end(JSON.stringify(result))
    } catch (error) {
      res.statusCode = error instanceof GameError ? error.status : 500
      if (!(error instanceof GameError)) console.error('Multiplayer request failed.', /^[0-9A-Z]{1,10}$/.test(error.code || '') ? error.code : '')
      res.end(JSON.stringify({ code: error instanceof GameError ? error.code : 'server_error', message: error instanceof GameError ? error.message : '多人服務暫時無法使用，請稍後再試。' }))
    }
  }
}

const handler = createHandler()
module.exports = handler
module.exports.createHandler = createHandler
module.exports.GameError = GameError
module.exports.PostgresStore = PostgresStore

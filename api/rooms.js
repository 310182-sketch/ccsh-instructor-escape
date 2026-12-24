const crypto = require('node:crypto')
const { Pool } = require('pg')

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const ROOM_CODE = /^[A-HJ-NP-Z2-9]{6}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN = /^[A-Za-z0-9_-]{43}$/
const SPAWN = { x: 1.84, z: 77, height: 0, yaw: 0, deck: 0 }

class RoomError extends Error {
  constructor(code, status, message) {
    super(message)
    this.code = code
    this.status = status
  }
}

const invalid = () => new RoomError('invalid_input', 400, '輸入資料不正確。')
const roomMissing = () => new RoomError('room_not_found', 404, '找不到房間，或房間已過期。')
const sessionExpired = () => new RoomError('session_expired', 401, '連線已逾時，請重新加入房間。')

function readName(value) {
  if (typeof value !== 'string') throw invalid()
  const name = value.trim()
  if (!name || Array.from(name).length > 16 || /[\u0000-\u001f\u007f-\u009f]/.test(name)) throw invalid()
  return name
}

function readRoomCode(value) {
  if (typeof value !== 'string') throw invalid()
  const code = value.trim().toUpperCase()
  if (!ROOM_CODE.test(code)) throw invalid()
  return code
}

function readSession(body) {
  const roomCode = readRoomCode(body.roomCode)
  if (typeof body.playerId !== 'string' || !UUID.test(body.playerId) || typeof body.token !== 'string' || !TOKEN.test(body.token)) throw invalid()
  return {
    roomCode,
    playerId: body.playerId.toLowerCase(),
    tokenHash: crypto.createHash('sha256').update(body.token).digest('hex')
  }
}

function readNumber(value, minimum, maximum) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum || value > maximum) throw invalid()
  return value
}

function readPosition(position) {
  if (!position || typeof position !== 'object' || Array.isArray(position)) throw invalid()
  const deck = readNumber(position.deck, -2, 4)
  if (!Number.isInteger(deck)) throw invalid()
  return {
    x: readNumber(position.x, -150, 150),
    z: readNumber(position.z, -150, 150),
    height: readNumber(position.height, -10, 40),
    yaw: readNumber(position.yaw, -1000, 1000),
    deck
  }
}

function newRoomCode() {
  let code = ''
  for (let index = 0; index < 6; index++) code += ALPHABET[crypto.randomInt(ALPHABET.length)]
  return code
}

function newIdentity(name) {
  const token = crypto.randomBytes(32).toString('base64url')
  return {
    id: crypto.randomUUID(),
    token,
    tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
    name
  }
}

function publicPlayer(row, hostId) {
  const position = typeof row.position === 'string' ? JSON.parse(row.position) : row.position
  return {
    id: row.id,
    name: row.name,
    ...position,
    lastSeen: new Date(row.last_seen).toISOString(),
    isHost: row.id === hostId
  }
}

function snapshot(roomCode, playerId, hostId, players) {
  return {
    roomCode,
    playerId,
    isHost: playerId === hostId,
    players: players.map(player => publicPlayer(player, hostId))
  }
}

class PostgresRoomStore {
  constructor(connectionString, testPool) {
    this.pool = testPool || new Pool({
      connectionString,
      max: 1,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 10000,
      allowExitOnIdle: true
    })
    if (!testPool) this.pool.on('error', () => console.error('Room database connection ended.'))
  }

  async transaction(operation) {
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await operation(client)
      await client.query('COMMIT')
      return result
    } catch (error) {
      try { await client.query('ROLLBACK') } catch (_) { /* preserve the original error */ }
      throw error
    } finally {
      client.release()
    }
  }

  async create(identity) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = newRoomCode()
      try {
        return await this.transaction(async client => {
          await client.query('DELETE FROM ccsh_rooms WHERE expires_at < NOW()')
          await client.query('INSERT INTO ccsh_rooms(code, host_id) VALUES ($1, $2)', [code, identity.id])
          const result = await client.query(
            'INSERT INTO ccsh_players(id, room_code, token_hash, name, position) VALUES ($1, $2, $3, $4, $5::jsonb) RETURNING *',
            [identity.id, code, identity.tokenHash, identity.name, JSON.stringify(SPAWN)]
          )
          return snapshot(code, identity.id, identity.id, result.rows)
        })
      } catch (error) {
        if (error.code !== '23505' || attempt === 7) throw error
      }
    }
  }

  async readRoom(client, code) {
    const result = await client.query(
      'SELECT code, host_id FROM ccsh_rooms WHERE code = $1 AND expires_at > NOW() FOR UPDATE',
      [code]
    )
    if (!result.rows.length) throw roomMissing()

    await client.query(
      "DELETE FROM ccsh_players WHERE room_code = $1 AND last_seen < NOW() - INTERVAL '45 seconds'",
      [code]
    )
    const players = (await client.query(
      'SELECT * FROM ccsh_players WHERE room_code = $1 ORDER BY joined_at, id',
      [code]
    )).rows
    const room = result.rows[0]
    const hostId = players.some(player => player.id === room.host_id)
      ? room.host_id
      : players[0]?.id || null
    return { room, players, hostId }
  }

  authenticate(players, session) {
    const player = players.find(item =>
      item.id === session.playerId && item.token_hash.trim() === session.tokenHash
    )
    if (!player) throw sessionExpired()
    return player
  }

  async join(code, identity) {
    return this.transaction(async client => {
      const { room, players, hostId } = await this.readRoom(client, code)
      if (players.length >= 2) throw new RoomError('room_full', 409, '房間已滿（最多兩人）。')

      const result = await client.query(
        'INSERT INTO ccsh_players(id, room_code, token_hash, name, position) VALUES ($1, $2, $3, $4, $5::jsonb) RETURNING *',
        [identity.id, code, identity.tokenHash, identity.name, JSON.stringify(SPAWN)]
      )
      const nextHost = hostId || identity.id
      const playersWithJoiner = [...players, result.rows[0]]
      await client.query(
        "UPDATE ccsh_rooms SET host_id = $2, expires_at = NOW() + INTERVAL '30 minutes' WHERE code = $1",
        [code, nextHost]
      )
      return snapshot(room.code, identity.id, nextHost, playersWithJoiner)
    })
  }

  async sync(session, position) {
    return this.transaction(async client => {
      const { room, players, hostId } = await this.readRoom(client, session.roomCode)
      const player = this.authenticate(players, session)
      const result = await client.query(
        'UPDATE ccsh_players SET position = $2::jsonb, last_seen = NOW() WHERE id = $1 RETURNING *',
        [player.id, JSON.stringify(position)]
      )
      const nextPlayers = players.map(item => item.id === player.id ? result.rows[0] : item)
      await client.query(
        "UPDATE ccsh_rooms SET host_id = $2, expires_at = NOW() + INTERVAL '30 minutes' WHERE code = $1",
        [room.code, hostId]
      )
      return snapshot(room.code, player.id, hostId, nextPlayers)
    })
  }

  async leave(session) {
    return this.transaction(async client => {
      const { room, players } = await this.readRoom(client, session.roomCode)
      const player = this.authenticate(players, session)
      await client.query('DELETE FROM ccsh_players WHERE id = $1', [player.id])
      const remaining = players.filter(item => item.id !== player.id)

      if (!remaining.length) {
        await client.query('DELETE FROM ccsh_rooms WHERE code = $1', [room.code])
      } else {
        const hostId = remaining.some(item => item.id === room.host_id) ? room.host_id : remaining[0].id
        await client.query(
          "UPDATE ccsh_rooms SET host_id = $2, expires_at = NOW() + INTERVAL '30 minutes' WHERE code = $1",
          [room.code, hostId]
        )
      }
      return { ok: true }
    })
  }
}

let database
function defaultStore() {
  if (!process.env.DATABASE_URL) throw new RoomError('not_configured', 503, '多人服務尚未設定。')
  if (!database) database = new PostgresRoomStore(process.env.DATABASE_URL)
  return database
}

function createHandler({ store } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    try {
      if (req.method !== 'POST') throw new RoomError('method_not_allowed', 405, '請使用 POST。')
      if (Number(req.headers?.['content-length'] || 0) > 4096) throw new RoomError('too_large', 413, '資料過大。')

      let body = req.body
      if (Buffer.isBuffer(body)) body = body.toString('utf8')
      if (typeof body === 'string') {
        if (Buffer.byteLength(body) > 4096) throw new RoomError('too_large', 413, '資料過大。')
        try { body = JSON.parse(body) } catch (_) { throw invalid() }
      }
      if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body)) > 4096) throw invalid()

      const databaseStore = store || defaultStore()
      let result
      if (body.action === 'create') {
        const identity = newIdentity(readName(body.name))
        result = { ...await databaseStore.create(identity), token: identity.token }
      } else if (body.action === 'join') {
        const code = readRoomCode(body.roomCode)
        const identity = newIdentity(readName(body.name))
        result = { ...await databaseStore.join(code, identity), token: identity.token }
      } else if (body.action === 'sync') {
        result = await databaseStore.sync(readSession(body), readPosition(body.position))
      } else if (body.action === 'leave') {
        result = await databaseStore.leave(readSession(body))
      } else {
        throw invalid()
      }

      res.statusCode = 200
      res.end(JSON.stringify(result))
    } catch (error) {
      res.statusCode = error instanceof RoomError ? error.status : 500
      if (!(error instanceof RoomError)) console.error('Room request failed.')
      res.end(JSON.stringify({
        code: error instanceof RoomError ? error.code : 'server_error',
        message: error instanceof RoomError ? error.message : '多人服務暫時無法使用，請稍後再試。'
      }))
    }
  }
}

const handler = createHandler()
module.exports = handler
module.exports.createHandler = createHandler
module.exports.RoomError = RoomError
module.exports.PostgresRoomStore = PostgresRoomStore

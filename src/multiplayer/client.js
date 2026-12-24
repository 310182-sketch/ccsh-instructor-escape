export class MultiplayerError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'MultiplayerError'
    this.code = code
  }
}

async function request(payload) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    let response
    try {
      response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        signal: controller.signal
      })
    } catch (error) {
      const timedOut = error.name === 'AbortError'
      throw new MultiplayerError(
        timedOut ? 'timeout' : 'network_error',
        timedOut ? '連線逾時，請檢查網路後再試。' : '無法連接多人服務，請檢查網路後再試。'
      )
    }

    let result
    try {
      result = await response.json()
    } catch (_) {
      throw new MultiplayerError('invalid_response', '多人服務回應異常，請稍後再試。')
    }
    if (!response.ok) {
      throw new MultiplayerError(
        typeof result.code === 'string' ? result.code : 'server_error',
        typeof result.message === 'string' ? result.message : '多人服務暫時無法使用。'
      )
    }
    return result
  } finally {
    clearTimeout(timer)
  }
}

function sessionFields(session) {
  if (!session || !session.roomCode || !session.playerId || !session.token) {
    throw new MultiplayerError('session_missing', '請先建立或加入房間。')
  }
  return { roomCode: session.roomCode, playerId: session.playerId, token: session.token }
}

export function createRoom(name) {
  return request({ action: 'create', name })
}

export function joinRoom(roomCode, name) {
  return request({ action: 'join', roomCode, name })
}

export function syncRoom(session, position) {
  return request({ action: 'sync', ...sessionFields(session), position })
}

export function leaveRoom(session) {
  return request({ action: 'leave', ...sessionFields(session) })
}

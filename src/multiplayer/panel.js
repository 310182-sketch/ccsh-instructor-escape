import { createRoom, joinRoom, leaveRoom, syncRoom } from './client.js'

const SNAPSHOT_EVENT = 'ccsh:multiplayer-snapshot'

const styleText = `
  #multiplayer-toggle{position:fixed;z-index:6;top:126px;right:18px;background:#d4ecae;color:#173c30;font-weight:700}
  #multiplayer-panel{position:fixed;z-index:30;inset:0;display:grid;place-items:center;padding:16px;background:#081f1eae;backdrop-filter:blur(5px)}
  #multiplayer-panel[hidden]{display:none}
  .multiplayer-card{width:min(100%,390px);padding:22px;border:1px solid #d3e8bb70;border-radius:20px;background:#163a35f7;box-shadow:0 24px 70px #061c1b9c;color:#eef8ea;font:14px system-ui,sans-serif}
  .multiplayer-card h2{margin:0 0 14px;color:#fffbe5;font-size:24px}
  .multiplayer-card label{display:block;margin:12px 0 5px;color:#cfe5d5;font-size:12px}
  .multiplayer-card input{box-sizing:border-box;width:100%;min-height:42px;padding:9px 11px;border:1px solid #c1e5bf50;border-radius:9px;background:#0e2d2b;color:white;font:inherit}
  .multiplayer-actions{display:flex;gap:8px;margin-top:12px}
  .multiplayer-actions button,.multiplayer-card button{min-height:42px}
  .multiplayer-actions button{flex:1}
  #multiplayer-message{min-height:1.5em;margin:12px 0;color:#d2e1df}
  #multiplayer-message[data-error="true"]{color:#ffb1a8}
  #multiplayer-room{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0;padding:10px;border-radius:9px;background:#ffffff12;font-size:15px}
  #multiplayer-room strong{font-size:19px;letter-spacing:2px}
  #multiplayer-players{margin:8px 0 0;padding-left:20px;color:#d8efce;line-height:1.8}
  #multiplayer-close{float:right}
  @media(max-width:650px){#multiplayer-toggle{top:72px;right:10px;min-height:42px}.multiplayer-card{padding:18px}}
`

function makeElement(tag, attributes = {}, text = '') {
  const element = document.createElement(tag)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  element.textContent = text
  return element
}

function floorLabel(deck) {
  if (deck <= -2) return 'B2'
  if (deck === -1) return 'B1'
  return `${deck + 1}F`
}

function publishSnapshot(result) {
  const detail = {
    roomCode: result.roomCode,
    localPlayerId: result.playerId,
    isHost: result.isHost,
    players: result.players.map(player => ({ ...player }))
  }
  window.dispatchEvent(new CustomEvent(SNAPSHOT_EVENT, { detail }))
}

function clearSnapshot() {
  window.dispatchEvent(new CustomEvent(SNAPSHOT_EVENT, { detail: null }))
}

export function createMultiplayerPanel({ getPosition }) {
  const style = makeElement('style')
  style.textContent = styleText
  document.head.append(style)

  const toggle = makeElement('button', {
    id: 'multiplayer-toggle',
    type: 'button',
    'aria-controls': 'multiplayer-panel',
    'aria-expanded': 'false'
  }, '雙人連線')
  const panel = makeElement('section', {
    id: 'multiplayer-panel',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'multiplayer-title',
    hidden: ''
  })
  const card = makeElement('div', { class: 'multiplayer-card' })
  const close = makeElement('button', { id: 'multiplayer-close', type: 'button' }, '關閉')
  const title = makeElement('h2', { id: 'multiplayer-title' }, '雙人連線')
  const description = makeElement('p', {}, '建立房間後，把六位房號分享給另一位玩家。')
  const nameLabel = makeElement('label', { for: 'multiplayer-name' }, '玩家名稱')
  const name = makeElement('input', { id: 'multiplayer-name', maxlength: '16', autocomplete: 'nickname', value: '玩家' })
  const codeLabel = makeElement('label', { for: 'multiplayer-code' }, '房間代碼')
  const code = makeElement('input', {
    id: 'multiplayer-code',
    maxlength: '6',
    autocomplete: 'off',
    autocapitalize: 'characters',
    placeholder: '輸入六位房號'
  })
  const actions = makeElement('div', { class: 'multiplayer-actions' })
  const create = makeElement('button', { id: 'multiplayer-create', type: 'button' }, '建立房間')
  const join = makeElement('button', { id: 'multiplayer-join', type: 'button' }, '加入房間')
  const message = makeElement('p', { id: 'multiplayer-message', 'aria-live': 'polite' }, '尚未連線')
  const room = makeElement('p', { id: 'multiplayer-room' }, '房號 ')
  const roomCode = makeElement('strong', { id: 'multiplayer-room-code' })
  const copy = makeElement('button', { id: 'multiplayer-copy', type: 'button', hidden: '' }, '複製房號')
  const players = makeElement('ul', { id: 'multiplayer-players', 'aria-label': '房間玩家' })
  const leave = makeElement('button', { id: 'multiplayer-leave', type: 'button', hidden: '' }, '離開房間')

  actions.append(create, join)
  room.append(roomCode, copy)
  card.append(close, title, description, nameLabel, name, codeLabel, code, actions, message, room, players, leave)
  panel.append(card)
  document.body.append(toggle, panel)

  let session = null
  let pollTimer = null
  let syncing = false
  let connecting = false

  function showPanel(visible) {
    panel.hidden = !visible
    toggle.setAttribute('aria-expanded', String(visible))
    if (visible) name.focus()
  }

  function setMessage(text, error = false) {
    message.textContent = text
    message.dataset.error = String(error)
  }

  function renderPlayers(result) {
    players.replaceChildren()
    for (const player of result.players) {
      const self = player.id === session.playerId
      const role = player.isHost ? '（房主）' : ''
      const suffix = self ? '（你）' : ''
      players.append(makeElement('li', {}, `${player.name}${suffix}${role} · ${floorLabel(player.deck)}`))
    }
    setMessage(result.players.length === 2 ? '兩位玩家已連線' : '房間已建立，等待另一位玩家加入。')
    publishSnapshot(result)
  }

  function stopPolling() {
    if (pollTimer !== null) clearInterval(pollTimer)
    pollTimer = null
  }

  async function poll() {
    const pollSession = session
    if (!pollSession || syncing || document.hidden) return
    syncing = true
    try {
      const result = await syncRoom(pollSession, getPosition())
      if (session !== pollSession) return
      pollSession.isHost = result.isHost
      renderPlayers(result)
    } catch (error) {
      if (session !== pollSession) return
      setMessage(error.message, true)
      if (error.code === 'session_expired' || error.code === 'room_not_found') {
        session = null
        stopPolling()
        roomCode.textContent = ''
        players.replaceChildren()
        leave.hidden = true
        copy.hidden = true
        clearSnapshot()
      }
    } finally {
      syncing = false
    }
  }

  async function connect(joinExisting) {
    if (connecting) return
    const playerName = name.value.trim()
    if (!playerName) {
      setMessage('請輸入玩家名稱。', true)
      name.focus()
      return
    }

    connecting = true
    create.disabled = true
    join.disabled = true
    setMessage('連線中……')
    try {
      const result = joinExisting
        ? await joinRoom(code.value, playerName)
        : await createRoom(playerName)
      session = {
        roomCode: result.roomCode,
        playerId: result.playerId,
        token: result.token,
        isHost: result.isHost
      }
      roomCode.textContent = result.roomCode
      code.value = result.roomCode
      leave.hidden = false
      copy.hidden = false
      renderPlayers(result)
      stopPolling()
      pollTimer = setInterval(poll, 750)
    } catch (error) {
      setMessage(error.message, true)
    } finally {
      connecting = false
      create.disabled = false
      join.disabled = false
    }
  }

  async function disconnect() {
    const previous = session
    session = null
    stopPolling()
    leave.hidden = true
    roomCode.textContent = ''
    copy.hidden = true
    players.replaceChildren()
    clearSnapshot()
    if (!previous) {
      setMessage('尚未連線')
      return
    }
    try {
      await leaveRoom(previous)
      setMessage('已離開房間')
    } catch (error) {
      setMessage(error.message, true)
    }
  }

  toggle.addEventListener('click', () => showPanel(true))
  close.addEventListener('click', () => showPanel(false))
  panel.addEventListener('click', event => {
    if (event.target === panel) showPanel(false)
  })
  create.addEventListener('click', () => connect(false))
  join.addEventListener('click', () => connect(true))
  leave.addEventListener('click', disconnect)
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(roomCode.textContent)
      setMessage('房號已複製，傳給另一位玩家即可加入。')
    } catch (_) {
      setMessage('請手動複製畫面上的房號。')
    }
  })
  code.addEventListener('input', () => { code.value = code.value.toUpperCase() })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll() })
  window.addEventListener('pagehide', () => {
    if (!session || !navigator.sendBeacon) return
    const payload = new Blob([JSON.stringify({
      action: 'leave', roomCode: session.roomCode, playerId: session.playerId, token: session.token
    })], { type: 'application/json' })
    navigator.sendBeacon('/api/rooms', payload)
  })

  return { close: disconnect }
}

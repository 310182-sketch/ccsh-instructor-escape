# Multiplayer presence interface

The room panel publishes read-only connection snapshots for game modules that need to observe the other player. It does not create scene objects or decide gameplay outcomes.

Register a listener before the player creates or joins a room:

```js
window.addEventListener('ccsh:multiplayer-snapshot', event => {
  const snapshot = event.detail
  if (snapshot === null) {
    // The local connection ended or expired; clear remote presence.
    return
  }

  const { roomCode, localPlayerId, isHost, players } = snapshot
  // Consume connection data in the game-owned module.
})
```

The event is emitted after room creation or joining and after each successful position sync. It is emitted with `null` when the player leaves or the server reports an expired session or room.

Each non-null snapshot contains:

- `roomCode`: six-character room code.
- `localPlayerId`: the current browser's player ID.
- `isHost`: room-presence host flag. It is used for host handoff only and does not grant gameplay authority.
- `players`: the room's current active players. Each entry contains `id`, `name`, `x`, `z`, `height`, `yaw`, `deck`, `lastSeen`, and `isHost`.

Positions are client-reported presence data. The server checks their numeric ranges, but does not validate collision, movement, or game rules. The room service never sends session tokens through this event. The visible-page sync interval is approximately 750 ms; browsers may throttle background pages.

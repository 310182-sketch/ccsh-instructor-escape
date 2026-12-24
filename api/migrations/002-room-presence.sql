-- Store only room membership and player position. Game rules remain client-owned.
CREATE TABLE IF NOT EXISTS ccsh_rooms (
  code VARCHAR(6) PRIMARY KEY,
  host_id UUID NOT NULL,
  world JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '30 minutes'
);

ALTER TABLE ccsh_rooms ADD COLUMN IF NOT EXISTS world JSONB;

CREATE TABLE IF NOT EXISTS ccsh_players (
  id UUID PRIMARY KEY,
  room_code VARCHAR(6) NOT NULL REFERENCES ccsh_rooms(code) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL,
  name VARCHAR(64) NOT NULL,
  position JSONB NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ccsh_players_room_idx ON ccsh_players (room_code, joined_at);
CREATE INDEX IF NOT EXISTS ccsh_rooms_expiry_idx ON ccsh_rooms (expires_at);

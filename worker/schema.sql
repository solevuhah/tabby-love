CREATE TABLE IF NOT EXISTS players (
  telegram_id TEXT PRIMARY KEY,
  save_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS telegram_updates (
  update_id INTEGER PRIMARY KEY,
  created_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('GLOBAL_RESET_AT', '0');

CREATE INDEX IF NOT EXISTS idx_telegram_updates_created_at
ON telegram_updates(created_at);


-- Shared two-player pet sessions. Deleting a session ends and resets the co-op run.
CREATE TABLE IF NOT EXISTS coop_sessions (
  id TEXT PRIMARY KEY,
  member_a_id TEXT NOT NULL,
  member_b_id TEXT NOT NULL,
  save_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  tick_owner_id TEXT,
  tick_lease_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS coop_members (
  telegram_id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL,
  display_name TEXT NOT NULL,
  last_seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS coop_invites (
  token TEXT PRIMARY KEY,
  inviter_id TEXT NOT NULL,
  inviter_name TEXT NOT NULL,
  save_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  accepted_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_coop_members_session ON coop_members(session_id);
CREATE INDEX IF NOT EXISTS idx_coop_invites_inviter ON coop_invites(inviter_id, expires_at);

-- Global Tabby Love progress reset.
-- Players' Telegram CloudStorage saves are replaced with fresh saves the next
-- time they open the Mini App and read the new GLOBAL_RESET_AT generation.
-- Keep bot settings and telegram_updates so the bot webhook is not affected.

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

INSERT OR IGNORE INTO settings (key, value) VALUES ('GLOBAL_RESET_AT', '0');

UPDATE settings
SET value = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'GLOBAL_RESET_AT';

DELETE FROM coop_invites;
DELETE FROM coop_members;
DELETE FROM coop_sessions;
DELETE FROM players;

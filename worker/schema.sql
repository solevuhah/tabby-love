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

-- Run once in Cloudflare D1 Console for tabby-love-db.
-- Marks every existing player save as obsolete without deleting rows.
INSERT INTO settings (key, value)
VALUES ('GLOBAL_RESET_AT', CAST(strftime('%s', 'now') AS INTEGER) * 1000)
ON CONFLICT(key) DO UPDATE SET value = excluded.value;

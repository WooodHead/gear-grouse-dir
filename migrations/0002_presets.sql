CREATE TABLE IF NOT EXISTS gg_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  items INTEGER NOT NULL,
  seats INTEGER NOT NULL,
  cycle TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_gg_presets_owner_time ON gg_presets(owner_user_id, created_at DESC);

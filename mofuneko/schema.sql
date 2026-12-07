-- もふねこ D1 schema
CREATE TABLE IF NOT EXISTS devices (
  id            TEXT PRIMARY KEY,          -- random device id (32 hex chars)
  save          TEXT,                      -- full save JSON
  save_updated  INTEGER DEFAULT 0,         -- save.lastTick (ms)
  tz            TEXT,                      -- IANA time zone, e.g. Asia/Tokyo
  last_seen     INTEGER DEFAULT 0,         -- last time the app was open (ms)
  sub           TEXT,                      -- Web Push subscription JSON
  origin        TEXT,                      -- site origin (used as VAPID subject)
  prefs         TEXT,                      -- notification prefs JSON
  notif_day     TEXT,                      -- local day of notif_count
  notif_count   INTEGER DEFAULT 0,
  notif_last    INTEGER DEFAULT 0,
  notif_state   TEXT,                      -- JSON: what has been notified already
  badge         INTEGER DEFAULT 0,         -- unread count for the app icon badge
  created       INTEGER
);
CREATE INDEX IF NOT EXISTS idx_devices_sub ON devices(sub) WHERE sub IS NOT NULL;

CREATE TABLE IF NOT EXISTS usage (
  day   TEXT NOT NULL,
  id    TEXT NOT NULL,                     -- device id, or '*' for the global total
  kind  TEXT NOT NULL,                     -- chat / diary / testpush
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, id, kind)
);

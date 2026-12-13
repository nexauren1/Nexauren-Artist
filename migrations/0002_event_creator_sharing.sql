-- Private creator management for direct-share events.
-- Public event discovery/list endpoints are intentionally disabled in the Worker.
ALTER TABLE events ADD COLUMN owner_token_hash TEXT;

CREATE TABLE IF NOT EXISTS event_creation_limits (
  fingerprint TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_events_slug_status ON events(slug, status);

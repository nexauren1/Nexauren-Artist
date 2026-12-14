-- Account-owned setlists and ImageKit asset metadata.
-- Image bytes stay in ImageKit. Audio and MIDI are never accepted by this API.

CREATE TABLE IF NOT EXISTS setlists (
  id TEXT PRIMARY KEY,
  artist_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  songs_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  artist_id TEXT NOT NULL,
  imagekit_file_id TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  purpose TEXT NOT NULL CHECK (purpose IN ('event-cover', 'release-cover', 'artist-avatar', 'artist-cover')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_media_assets_artist_created
  ON media_assets(artist_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_setlists_artist
  ON setlists(artist_id);

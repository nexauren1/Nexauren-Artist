-- Remove retired artist showcase fields and all image-library metadata.
-- Artwork tools process local files in the browser and export results to the device.

UPDATE artists
SET bio = '',
    avatar_url = '',
    cover_url = '',
    location = '',
    website_url = '';

UPDATE events SET cover_url = '';

DROP TABLE IF EXISTS artist_links;
DROP TABLE IF EXISTS media_assets;

ALTER TABLE artists DROP COLUMN bio;
ALTER TABLE artists DROP COLUMN avatar_url;
ALTER TABLE artists DROP COLUMN cover_url;
ALTER TABLE artists DROP COLUMN location;
ALTER TABLE artists DROP COLUMN website_url;
ALTER TABLE events DROP COLUMN cover_url;

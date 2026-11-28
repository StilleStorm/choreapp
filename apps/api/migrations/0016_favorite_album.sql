-- A child's favourite sticker album, shown next to the avatar on the profile.
-- Albums have no table of their own: this is the album name (item.album).
-- NULL = no favourite. A name that no longer matches an album is ignored.
ALTER TABLE member ADD COLUMN favorite_album TEXT;

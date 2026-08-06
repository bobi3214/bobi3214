# Profile file uploads

The same local adapter also stores listing photos under `listings/`. Database rows contain relative random keys, never base64 data or trusted client filenames. Deleted listing photos are removed from disk, and a failed listing-photo database write removes the newly written file.

Development uploads use `lib/storage/local.ts`, behind replaceable save/read/delete functions. Files live under server-only `UPLOAD_DIR` (default `uploads`) in randomized `avatars/` and `covers/` keys. Clients receive `/api/uploads/...` URLs, never filesystem paths.

Avatar uploads allow JPEG, PNG, and WebP up to 5 MB. Covers allow the same formats up to 10 MB. The server checks MIME type, byte size, and file signature; randomized names and strict key patterns prevent filename trust and path traversal. SVG and executable formats are rejected. Replaced local files are removed only after the database points to the new key; default or external assets are never deleted. Endpoints derive ownership from the session and use an in-memory rate limit.

Optional server variables are `UPLOAD_DIR`, `MAX_AVATAR_SIZE_MB`, and `MAX_COVER_SIZE_MB`. Fixed reviewed limits remain authoritative in Phase 5. A cloud adapter can implement the same contract with S3-compatible storage or Cloudinary. Production should also use distributed limiting, full image decoding, malware scanning, and asynchronous resizing.

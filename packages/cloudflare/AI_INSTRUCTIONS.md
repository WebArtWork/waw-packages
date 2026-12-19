# waw-cloudflare: AI agent guide

**Purpose:** file storage on Cloudflare R2 through its S3 API. Routes under `/api/cloudflare`, a `waw cloudflare` CLI, and `waw.base64ToUrl` for other modules.

- Config: `cloudflare` in `config.json` or, for the keys, the gitignored `server.json` (`accountId`, `accessKeyId`, `secretAccessKey`, `bucket`, `publicUrl`, `defaultContainer`, `maxUploadMb` (default 50), `allowedMime`).
- Routes: `POST /upload-intent` (signed PUT URL), `POST /confirm`, `GET /:id/url`, `DELETE /:id`, `POST /upload-base64`. Uploads need a signed-in user, the `workflowWorkerKey` bearer token, or a Firebase ID token when the project has a `deploy` module with `util.firebase.js` (optional, project specific).
- Objects are stored as `<bucket>/<containerId>/<imageId>/*`.
- Upload records of `upload-intent` live in memory: they are lost on restart, so `confirm` must follow soon after.
- Never log or return the R2 keys.

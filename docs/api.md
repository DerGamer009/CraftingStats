# CraftingStats REST API

Base URL: `${API_BASE_URL}` (default `http://localhost:4000`)

All endpoints return JSON unless otherwise noted. Errors have the shape:

```json
{ "error": "validation_error", "message": "...", "details": {} }
```

## Authentication

Two auth modes:

- **JWT (dashboard / human users)** — `Authorization: Bearer <jwt>`
- **API key (SDKs / servers)** — `Authorization: Bearer cs_live_<prefix>_<body>`

Routes under `/api/v1/auth/*`, `/api/v1/projects/*` and `/api/v1/projects/:id/keys` use JWT.
`POST /api/v1/metrics/submit` uses an API key.
Everything under `/api/v1/public/*` and `/api/v1/badges/*` is unauthenticated.

## Health

`GET /health` → `{ "status": "ok", ... }`
`GET /health/ready` → 200 if DB is reachable, 503 otherwise.

## Auth

### `POST /api/v1/auth/register`
```json
{ "email": "you@example.com", "password": "longpassphrase", "displayName": "you" }
```
Returns `{ token, user }`.

### `POST /api/v1/auth/login`
```json
{ "email": "you@example.com", "password": "longpassphrase" }
```
Returns `{ token, user }`.

### `GET /api/v1/auth/me`
Returns the current user.

## Projects

All require JWT.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/projects` | List projects the user owns or is a member of |
| `POST` | `/api/v1/projects` | Create a project |
| `GET` | `/api/v1/projects/:id` | Get a single project |
| `PATCH` | `/api/v1/projects/:id` | Update a project (owner only) |
| `DELETE` | `/api/v1/projects/:id` | Delete a project (owner only) |

Body shape for create/update — see `packages/shared/src/schemas/project.ts`.

## API Keys

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/projects/:projectId/keys` | List keys |
| `POST` | `/api/v1/projects/:projectId/keys` | Create a key. Returns `plaintext` once. |
| `POST` | `/api/v1/projects/:projectId/keys/:keyId/disable` | Soft-disable |
| `DELETE` | `/api/v1/projects/:projectId/keys/:keyId` | Hard-delete |

## Metrics

### `POST /api/v1/metrics/submit`

Body — see `packages/shared/src/schemas/metrics.ts`:

```json
{
  "projectId": "playerdatasync",
  "serverIdHash": "5f3c1e9b…",
  "pluginVersion": "26.5.5.1-ALPHA",
  "minecraftVersion": "1.21.1",
  "serverSoftware": "Paper",
  "javaVersion": "21",
  "osName": "Linux",
  "playersOnline": 12,
  "customMetrics": { "storage": "mysql", "folia": true }
}
```

Returns `202 { "ok": true }` on success. Rate-limited to 60 requests per minute per IP.

## Public stats

Public projects only.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/public/projects/:slug` | Project metadata |
| `GET` | `/api/v1/public/projects/:slug/stats` | Active servers + players |
| `GET` | `/api/v1/public/projects/:slug/charts/plugin-versions` | Bucketed counts |
| `GET` | `/api/v1/public/projects/:slug/charts/minecraft-versions` | Bucketed counts |
| `GET` | `/api/v1/public/projects/:slug/charts/server-software` | Bucketed counts |

## Badges

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/badges/:slug/servers` | SVG badge |
| `GET` | `/api/v1/badges/:slug/players` | SVG badge |

Cached for 5 minutes.

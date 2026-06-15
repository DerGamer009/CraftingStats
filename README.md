# CraftingStats

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/status-alpha-orange.svg)](#roadmap)

> Modern, self-hostable analytics platform for Minecraft plugins, mods, server software and (soon) Discord bots.

CraftingStats is an open-source alternative to bStats with a focus on **modern architecture, full self-hosting, public API access, a real developer dashboard and privacy by default**. It is built as a monorepo and ships with a Node.js/Fastify backend, a Next.js dashboard and a Java SDK that supports Paper, Spigot and Bukkit out of the box.

---

## Table of Contents

- [Why CraftingStats?](#why-craftingstats)
- [Features](#features)
- [Architecture](#architecture)
- [Quickstart with Docker](#quickstart-with-docker)
- [Local Development](#local-development)
- [Java SDK Example](#java-sdk-example)
- [REST API Example](#rest-api-example)
- [Privacy](#privacy)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why CraftingStats?

bStats has served the Minecraft community for years, but it has limitations: a single hosted instance, limited self-hosting story, no first-class API for third-party tooling, no real per-project access control. CraftingStats is designed to fill these gaps:

- **Self-hostable by design** — one `docker compose up` and you have your own analytics stack.
- **Privacy first** — no IP storage, no player names, no UUIDs. Server IDs are SHA-256 hashed locally.
- **Modern stack** — TypeScript, Fastify, Prisma, Next.js, Tailwind. Built to be readable and maintained.
- **Real dashboard** — projects, API keys, charts, public pages and badges.
- **Public API + SDKs** — anyone can build tooling on top.
- **Multi-platform** — Java SDK first, more platforms (Velocity, Bungee, Fabric, NeoForge, Discord bots) on the roadmap.

## Features

- User accounts with JWT-based auth (OAuth-ready architecture).
- Project management with slugs, descriptions, platforms and visibility.
- Per-project hashed API keys (shown in plain text once, never again).
- Anonymous metrics submission endpoint with strict Zod validation.
- Custom metrics (arbitrary key/value pairs supplied by the SDK).
- Historical snapshots for charts.
- Public stats API + SVG badges (`/badges/<slug>/servers`, `/badges/<slug>/players`).
- Rate limiting and configurable CORS.
- Docker Compose deployment with PostgreSQL (and optional Redis).

## Architecture

```
craftingstats/
├─ apps/
│  ├─ api/               # Fastify + Prisma backend
│  └─ dashboard/         # Next.js dashboard
├─ packages/
│  └─ shared/            # Shared TS types & Zod schemas
├─ sdk/
│  └─ java/              # Java SDK (Gradle, Java 8 compatible)
├─ docs/                 # Privacy, API and SDK documentation
├─ docker/               # Dockerfiles
├─ .github/workflows/    # CI pipelines
├─ docker-compose.yml
├─ .env.example
├─ LICENSE
└─ README.md
```

The backend is the single source of truth for projects, API keys, metrics and snapshots. The dashboard talks to it over HTTP. The Java SDK posts payloads to `POST /api/v1/metrics/submit` authenticated by an API key.

## Quickstart with Docker

Requirements: Docker 24+ and Docker Compose v2.

```bash
git clone https://github.com/your-org/craftingstats.git
cd craftingstats
cp .env.example .env
docker compose up -d --build
```

This brings up:

- `postgres` on port `5432`
- `api` on `http://localhost:4000`
- `dashboard` on `http://localhost:3000`
- (optional) `redis` on port `6379`

Run database migrations once the API container is up:

```bash
docker compose exec api npm run prisma:migrate:deploy
```

Open [http://localhost:3000](http://localhost:3000) and create your first account.

## Local Development

You can also run things directly without Docker (recommended while hacking on the codebase):

```bash
# 1. Install dependencies (uses npm workspaces)
npm install

# 2. Boot a local Postgres (or use Docker just for the DB)
docker compose up -d postgres

# 3. Prepare the API
cp apps/api/.env.example apps/api/.env
cd apps/api
npm run prisma:generate
npm run prisma:migrate:dev
npm run dev

# 4. In a second terminal, run the dashboard
cd apps/dashboard
cp .env.example .env.local
npm run dev
```

## Java SDK Example

Add the SDK to your Gradle plugin:

```gradle
dependencies {
    implementation 'dev.craftingstats:craftingstats-java:0.1.0'
}
```

Then in your plugin's `onEnable`:

```java
CraftingStats stats = CraftingStats.builder()
    .projectId("playerdatasync")
    .apiKey("YOUR_API_KEY")
    .apiUrl("https://stats.example.com/api/v1/metrics/submit")
    .pluginVersion(getDescription().getVersion())
    .serverSoftware(getServer().getName())
    .minecraftVersion(getServer().getBukkitVersion())
    .playersOnlineProvider(() -> Bukkit.getOnlinePlayers().size())
    .build();

stats.addCustomMetric("storage", () -> "mysql");
stats.addCustomMetric("folia", () -> false);
stats.start();
```

See [`docs/sdk-java.md`](docs/sdk-java.md) for the full API.

## REST API Example

Submit a metrics payload as your SDK would:

```bash
curl -X POST http://localhost:4000/api/v1/metrics/submit \
  -H "Authorization: Bearer cs_live_xxx" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "playerdatasync",
    "serverIdHash": "5f3c…",
    "pluginVersion": "26.5.5.1-ALPHA",
    "minecraftVersion": "1.21.1",
    "serverSoftware": "Paper",
    "javaVersion": "21",
    "osName": "Linux",
    "playersOnline": 12,
    "customMetrics": { "storage": "mysql", "folia": true }
  }'
```

Read public stats:

```bash
curl http://localhost:4000/api/v1/public/projects/playerdatasync/stats
```

Full reference: [`docs/api.md`](docs/api.md).

## Privacy

CraftingStats deliberately collects **as little as possible**:

- No IP addresses are stored.
- No player names or UUIDs are ever transmitted by the SDK.
- Server identity is a SHA-256 hash generated locally by the SDK.
- Operators control retention by self-hosting.

Read [`docs/privacy.md`](docs/privacy.md) for the full breakdown.

## Roadmap

**v0.1 (current)**
- Backend API, Prisma schema, JWT auth
- Dashboard scaffolding with charts
- Java SDK (Paper/Spigot/Bukkit)
- Public stats API + SVG badges
- Docker Compose deployment

**v0.2**
- Velocity / BungeeCord SDK targets
- Custom chart builder
- Discord webhooks
- Team members per project
- CSV / JSON export

**v0.3**
- Error tracking
- Modrinth & GitHub release sync
- Improved public project pages
- Hosted mode preparation

## Contributing

Issues, ideas and pull requests are very welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a PR.

## License

[MIT](LICENSE) © CraftingStats contributors.

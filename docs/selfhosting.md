# Self-hosting CraftingStats

This page covers a production-ish deployment. For local hacking, see the [README](../README.md).

## Requirements

- A Linux host with Docker 24+ and Docker Compose v2
- PostgreSQL 13+ (the bundled service is fine, but you can point at an external one)
- A reverse proxy in front (nginx, Caddy, Traefik) for TLS termination
- ~512MB RAM minimum, ~1 vCPU for small (<5k servers) deployments

## Step-by-step

1. Clone the repo and copy `.env.example` to `.env`. Generate a strong `JWT_SECRET` (e.g. `openssl rand -hex 48`).
2. Decide your URLs. If your dashboard will live at `https://stats.example.com`, set:
   ```env
   API_BASE_URL=https://api.stats.example.com
   DASHBOARD_URL=https://stats.example.com
   CORS_ORIGIN=https://stats.example.com
   NEXT_PUBLIC_API_URL=https://api.stats.example.com
   ```
3. Bring up the stack:
   ```bash
   docker compose up -d --build
   ```
4. Migrations run automatically on container start (`prisma migrate deploy`).
5. Front them with your reverse proxy. Example Caddy snippet:
   ```caddy
   stats.example.com {
       reverse_proxy localhost:3000
   }
   api.stats.example.com {
       reverse_proxy localhost:4000
   }
   ```
6. Open the dashboard, register the first account (it becomes a normal user; there's no admin role yet — that lands in v0.2).

## Backup

The state lives entirely in Postgres. A daily `pg_dump` is enough:

```bash
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" \
  | gzip > "craftingstats-$(date +%F).sql.gz"
```

## Upgrades

```bash
git pull
docker compose build
docker compose up -d
```

`prisma migrate deploy` runs on container start, so schema changes apply without manual steps.

## Hardening checklist

- [ ] Strong `JWT_SECRET` (>= 48 random bytes).
- [ ] Postgres not exposed publicly (remove its port mapping in `docker-compose.yml`).
- [ ] Reverse proxy enforces HTTPS and HSTS.
- [ ] `CORS_ORIGIN` set to the exact dashboard origin, not `*`.
- [ ] Regular `pg_dump` backups.
- [ ] Restrict who can register if you're running a private instance (TODO: invite-only flag is on the v0.2 roadmap).

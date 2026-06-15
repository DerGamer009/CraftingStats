# Contributing to CraftingStats

Thanks for your interest in CraftingStats! This document explains how to get a local dev setup running, the conventions we follow, and how to propose changes.

## Ground rules

- Be respectful — see `CODE_OF_CONDUCT.md` (TODO).
- Keep PRs focused. One feature or fix per PR.
- Open a discussion or issue for bigger changes before sending a PR.
- All code goes in under the MIT license.

## Project layout

```
apps/api          Backend (Fastify + Prisma + TypeScript)
apps/dashboard    Frontend (Next.js + Tailwind)
packages/shared   Shared types + Zod schemas
sdk/java          Java SDK (Gradle, Java 8 compatible)
docs              Public documentation
docker            Dockerfiles
```

## Setup

You'll need:

- Node.js 20+
- Docker (for Postgres / Redis)
- JDK 17+ to build the Java SDK (it targets Java 8 bytecode)

```bash
npm install
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env
cd apps/api && npm run prisma:migrate:dev && npm run dev
```

In another terminal:

```bash
cd apps/dashboard
cp .env.example .env.local
npm run dev
```

## Coding style

- TypeScript across the JS codebases. Avoid `any`.
- Validate every external input with Zod.
- Never log or persist API keys, JWTs, passwords or IPs.
- Backend endpoints live under `src/routes/<area>.ts` and use Fastify's typed plugin pattern.
- Database changes go through Prisma migrations (`npm run prisma:migrate:dev --name short-description`).

## Pull requests

1. Fork & branch off `main`.
2. Add tests where they meaningfully cover behavior (TODO: test infra to be added).
3. Make sure `npm run lint` and `npm run typecheck` pass at the repo root.
4. Open a PR describing **what** changed and **why**.

## Reporting bugs / requesting features

Use GitHub Issues. Include reproduction steps and version info for bugs; describe the use case for feature requests.

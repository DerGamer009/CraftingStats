# Privacy

CraftingStats is designed with the principle that **the best data is data we never collect**. This document explains what we collect, what we don't, and why.

> CraftingStats is open-source software. When you self-host it, *you* are the data controller — not the CraftingStats project. This document describes what the software itself does. Consult a lawyer about your obligations under GDPR, CCPA or local equivalents.

## What is collected

When a server runs the Java SDK, every ~30 minutes it sends one HTTP POST containing:

| Field | Example | Purpose |
|---|---|---|
| `projectId` | `playerdatasync` | Routes the metric to the right project |
| `serverIdHash` | `5f3c…` (hex SHA-256) | Distinguishes one server from another |
| `pluginVersion` | `26.5.5.1-ALPHA` | Plugin version chart |
| `minecraftVersion` | `1.21.1` | Minecraft version chart |
| `serverSoftware` | `Paper` | Server software chart |
| `javaVersion` | `21` | Aggregate Java version reporting |
| `osName` | `Linux` | Aggregate OS reporting |
| `playersOnline` | `12` | Aggregate concurrent players |
| `customMetrics` | `{ "storage": "mysql" }` | Whatever the plugin author opts into |

## What is **not** collected

The SDK never reads, sends, or stores any of the following:

- IP addresses (the API does not log them either)
- Player names
- Player UUIDs
- World, region or block data
- File system contents outside of the single `server-id.txt` it writes
- Any data the plugin author hasn't explicitly registered as a custom metric

The backend rejects payloads that don't match the strict Zod schema in `packages/shared`.

## How servers are anonymized

The SDK generates a random UUID once per server and writes it to:

```
plugins/CraftingStats/server-id.txt
```

Only the **SHA-256 hash** of that UUID ever leaves the machine. Removing the file rotates the identity — the server will be counted as new.

## Opting out

End users (server operators) can opt out by:

- Disabling the metric in their plugin's own config (plugin authors must thread `enabled(false)` through), **or**
- Deleting `plugins/CraftingStats/server-id.txt` and blocking outbound connections to the CraftingStats host.

Plugin authors should expose a clear opt-out in their configuration. The SDK builder offers `.enabled(false)` for exactly this purpose.

## Self-hosting

When you self-host CraftingStats:

- You control retention. Snapshots live in your Postgres database; delete or vacuum them on your own schedule.
- You control public access. Projects can be marked private, which excludes them from `/api/v1/public/*` and badges.
- You decide what `customMetrics` your community can submit; the schema accepts only strings, numbers and booleans, never raw JSON blobs.

## Data subject requests

Because no personal data is collected by default, there is nothing to delete on request. If you build custom features that *do* collect personal data on top of CraftingStats (e.g. linking server admins to accounts), the responsibility for honoring data subject requests is yours.

## Reporting issues

Found a leak, a vector, or a bug that lets data slip through? Please open a private security issue at [security@craftingstats.dev](mailto:security@craftingstats.dev) (TODO: set up address) or use GitHub's private vulnerability reporting on the repository.

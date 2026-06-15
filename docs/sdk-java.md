# Java SDK reference

Java 8+ compatible. No runtime dependencies.

## Install

```gradle
repositories { mavenCentral() }
dependencies {
    implementation 'dev.craftingstats:craftingstats-java:0.1.0'
}
```

## Lifecycle

```java
public class MyPlugin extends JavaPlugin {
    private CraftingStats stats;

    @Override
    public void onEnable() {
        stats = CraftingStats.builder()
            .projectId("playerdatasync")
            .apiKey(getConfig().getString("craftingstats.api-key"))
            .apiUrl(getConfig().getString("craftingstats.url",
                "https://stats.example.com/api/v1/metrics/submit"))
            .pluginVersion(getDescription().getVersion())
            .serverSoftware(getServer().getName())
            .minecraftVersion(getServer().getBukkitVersion())
            .playersOnlineProvider(() -> Bukkit.getOnlinePlayers().size())
            .serverIdDirectory(getDataFolder().getParentFile().getParentFile())
            .enabled(getConfig().getBoolean("craftingstats.enabled", true))
            .build();

        stats.addCustomMetric("storage", () -> getConfig().getString("storage", "yaml"));
        stats.addCustomMetric("folia", () -> isFolia());
        stats.start();
    }

    @Override
    public void onDisable() {
        if (stats != null) stats.stop();
    }
}
```

`serverIdDirectory` should point at the **server root** (the directory that contains `plugins/`). The SDK will create or reuse `plugins/CraftingStats/server-id.txt` under it.

## Builder reference

See [`sdk/java/README.md`](../sdk/java/README.md) for the full builder table.

## Custom metrics

```java
stats.addCustomMetric("storage", () -> "mysql");
stats.addCustomMetric("playerCap", () -> Bukkit.getMaxPlayers());
stats.addCustomMetric("hasEssentials", () ->
    Bukkit.getPluginManager().isPluginEnabled("Essentials"));
```

Custom metric suppliers are invoked on the SDK's background thread immediately before the HTTP request. **Do not** call Bukkit APIs that require the main thread from inside a supplier — use a snapshot field updated from the main thread instead.

Accepted return types: `String`, `Boolean`, any `Number`. `null` values are silently dropped. Anything else is coerced via `toString()`.

## Threading

The SDK uses one daemon thread and one HTTP request every ~30 minutes. It will never block the main server thread. If the HTTP server is unreachable, the failure is logged at `FINE` and the next interval is awaited normally.

## Opt-out

Either:

- Pass `enabled(false)` in the builder, **or**
- Honor an `metricsEnabled: false` setting from your own config and don't call `start()`.

Plugins published to public marketplaces should default to opt-in and document the behavior.

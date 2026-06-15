# CraftingStats Java SDK

Java 8+ compatible SDK for the CraftingStats analytics platform. Targets Paper, Spigot and Bukkit out of the box; usable on Velocity and BungeeCord with minor wiring.

## Install (Gradle)

```gradle
repositories {
    mavenCentral()
}

dependencies {
    implementation 'dev.craftingstats:craftingstats-java:0.1.0'
}
```

## Quick start

```java
CraftingStats stats = CraftingStats.builder()
    .projectId("playerdatasync")
    .apiKey("YOUR_API_KEY")
    .apiUrl("https://stats.example.com/api/v1/metrics/submit")
    .pluginVersion(getDescription().getVersion())
    .serverSoftware(getServer().getName())
    .minecraftVersion(getServer().getBukkitVersion())
    .playersOnlineProvider(() -> Bukkit.getOnlinePlayers().size())
    .serverIdDirectory(new File(getDataFolder(), ".."))
    .build();

stats.addCustomMetric("storage", () -> "mysql");
stats.addCustomMetric("folia", () -> false);
stats.start();
```

Stop it in `onDisable`:

```java
stats.stop();
```

## Configuration

| Builder method | Required | Default |
|---|---|---|
| `projectId(String)` | yes | — |
| `apiKey(String)` | yes | — |
| `apiUrl(String)` | yes | — |
| `pluginVersion(String)` | yes | — |
| `serverSoftware(String)` | no | `"Unknown"` |
| `minecraftVersion(String)` | no | `"Unknown"` |
| `javaVersion(String)` | no | `System.getProperty("java.version")` |
| `osName(String)` | no | `System.getProperty("os.name")` |
| `playersOnlineProvider(IntSupplier)` | no | always 0 |
| `serverIdDirectory(File)` | no | working directory |
| `enabled(boolean)` | no | `true` |
| `firstSubmitDelay(Duration)` | no | 5 minutes |
| `submitInterval(Duration)` | no | 30 minutes |

## Privacy

The SDK transmits **only** what the server explicitly opts into:

- Plugin / Minecraft / server software versions
- Java / OS name
- Player count
- A SHA-256 hash of a randomly generated, locally stored server identifier
- Custom metrics you register

It never reads, transmits or even touches IPs, player names, player UUIDs or world data.

Disable everything by passing `enabled(false)` in the builder or setting `metricsEnabled: false` in your plugin's own config and threading it through.

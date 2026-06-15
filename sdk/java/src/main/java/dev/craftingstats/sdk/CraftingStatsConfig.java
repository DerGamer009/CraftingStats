package dev.craftingstats.sdk;

import java.io.File;
import java.util.concurrent.TimeUnit;

public final class CraftingStatsConfig {

    private final String projectId;
    private final String apiKey;
    private final String apiUrl;
    private final String pluginVersion;
    private final String serverSoftware;
    private final String minecraftVersion;
    private final String javaVersion;
    private final String osName;
    private final PlayerCountProvider playersOnlineProvider;
    private final File serverIdDirectory;
    private final boolean enabled;
    private final long firstSubmitDelayMillis;
    private final long submitIntervalMillis;

    private CraftingStatsConfig(Builder b) {
        this.projectId = require("projectId", b.projectId);
        this.apiKey = require("apiKey", b.apiKey);
        this.apiUrl = require("apiUrl", b.apiUrl);
        this.pluginVersion = require("pluginVersion", b.pluginVersion);
        this.serverSoftware = b.serverSoftware != null ? b.serverSoftware : "Unknown";
        this.minecraftVersion = b.minecraftVersion != null ? b.minecraftVersion : "Unknown";
        this.javaVersion = b.javaVersion != null ? b.javaVersion : System.getProperty("java.version", "Unknown");
        this.osName = b.osName != null ? b.osName : System.getProperty("os.name", "Unknown");
        this.playersOnlineProvider = b.playersOnlineProvider != null
                ? b.playersOnlineProvider
                : new PlayerCountProvider() {
                    @Override public int getAsInt() { return 0; }
                };
        this.serverIdDirectory = b.serverIdDirectory != null ? b.serverIdDirectory : new File(".");
        this.enabled = b.enabled;
        this.firstSubmitDelayMillis = b.firstSubmitDelayMillis;
        this.submitIntervalMillis = b.submitIntervalMillis;
    }

    private static String require(String name, String value) {
        if (value == null || value.length() == 0) {
            throw new IllegalArgumentException("CraftingStats: " + name + " is required");
        }
        return value;
    }

    public String projectId() { return projectId; }
    public String apiKey() { return apiKey; }
    public String apiUrl() { return apiUrl; }
    public String pluginVersion() { return pluginVersion; }
    public String serverSoftware() { return serverSoftware; }
    public String minecraftVersion() { return minecraftVersion; }
    public String javaVersion() { return javaVersion; }
    public String osName() { return osName; }
    public PlayerCountProvider playersOnlineProvider() { return playersOnlineProvider; }
    public File serverIdDirectory() { return serverIdDirectory; }
    public boolean enabled() { return enabled; }
    public long firstSubmitDelayMillis() { return firstSubmitDelayMillis; }
    public long submitIntervalMillis() { return submitIntervalMillis; }

    /** Java 8 compatible primitive-int supplier (avoids requiring java.util.function.IntSupplier on older targets). */
    public interface PlayerCountProvider {
        int getAsInt();
    }

    public static final class Builder {
        private String projectId;
        private String apiKey;
        private String apiUrl;
        private String pluginVersion;
        private String serverSoftware;
        private String minecraftVersion;
        private String javaVersion;
        private String osName;
        private PlayerCountProvider playersOnlineProvider;
        private File serverIdDirectory;
        private boolean enabled = true;
        private long firstSubmitDelayMillis = TimeUnit.MINUTES.toMillis(5);
        private long submitIntervalMillis = TimeUnit.MINUTES.toMillis(30);

        public Builder projectId(String v) { this.projectId = v; return this; }
        public Builder apiKey(String v) { this.apiKey = v; return this; }
        public Builder apiUrl(String v) { this.apiUrl = v; return this; }
        public Builder pluginVersion(String v) { this.pluginVersion = v; return this; }
        public Builder serverSoftware(String v) { this.serverSoftware = v; return this; }
        public Builder minecraftVersion(String v) { this.minecraftVersion = v; return this; }
        public Builder javaVersion(String v) { this.javaVersion = v; return this; }
        public Builder osName(String v) { this.osName = v; return this; }
        public Builder playersOnlineProvider(PlayerCountProvider v) {
            this.playersOnlineProvider = v;
            return this;
        }
        public Builder serverIdDirectory(File v) { this.serverIdDirectory = v; return this; }
        public Builder enabled(boolean v) { this.enabled = v; return this; }
        public Builder firstSubmitDelay(long amount, TimeUnit unit) {
            this.firstSubmitDelayMillis = unit.toMillis(amount);
            return this;
        }
        public Builder submitInterval(long amount, TimeUnit unit) {
            this.submitIntervalMillis = unit.toMillis(amount);
            return this;
        }

        public CraftingStats build() {
            return new CraftingStats(new CraftingStatsConfig(this));
        }
    }
}

package dev.craftingstats.sdk;

import java.util.Collections;
import java.util.Map;

public final class MetricsPayload {
    public final String projectId;
    public final String serverIdHash;
    public final String pluginVersion;
    public final String minecraftVersion;
    public final String serverSoftware;
    public final String javaVersion;
    public final String osName;
    public final int playersOnline;
    public final Map<String, Object> customMetrics;

    public MetricsPayload(
            String projectId,
            String serverIdHash,
            String pluginVersion,
            String minecraftVersion,
            String serverSoftware,
            String javaVersion,
            String osName,
            int playersOnline,
            Map<String, Object> customMetrics) {
        this.projectId = projectId;
        this.serverIdHash = serverIdHash;
        this.pluginVersion = pluginVersion;
        this.minecraftVersion = minecraftVersion;
        this.serverSoftware = serverSoftware;
        this.javaVersion = javaVersion;
        this.osName = osName;
        this.playersOnline = playersOnline;
        this.customMetrics = customMetrics == null
                ? Collections.<String, Object>emptyMap()
                : Collections.unmodifiableMap(customMetrics);
    }
}

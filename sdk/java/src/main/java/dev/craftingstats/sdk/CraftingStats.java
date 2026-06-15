package dev.craftingstats.sdk;

import dev.craftingstats.sdk.internal.HttpClientWrapper;
import dev.craftingstats.sdk.internal.JsonWriter;
import dev.craftingstats.sdk.internal.MetricsScheduler;
import dev.craftingstats.sdk.internal.ServerIdProvider;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Main entry point for the CraftingStats Java SDK.
 *
 * <p>Construct via {@link #builder()}, register optional custom metrics, then
 * call {@link #start()}. Stop on shutdown with {@link #stop()}.</p>
 */
public final class CraftingStats {

    private static final Logger LOG = Logger.getLogger(CraftingStats.class.getName());

    private final CraftingStatsConfig config;
    private final Map<String, CustomMetric<?>> customMetrics = new ConcurrentHashMap<String, CustomMetric<?>>();
    private final HttpClientWrapper http;
    private final ServerIdProvider serverIdProvider;
    private MetricsScheduler scheduler;
    private volatile boolean started;

    CraftingStats(CraftingStatsConfig config) {
        this.config = config;
        this.http = new HttpClientWrapper();
        this.serverIdProvider = new ServerIdProvider(config.serverIdDirectory());
    }

    public static CraftingStatsConfig.Builder builder() {
        return new CraftingStatsConfig.Builder();
    }

    public synchronized void start() {
        if (started) return;
        if (!config.enabled()) {
            LOG.info("CraftingStats: metrics disabled by configuration.");
            return;
        }
        started = true;
        scheduler = new MetricsScheduler(
                config.firstSubmitDelayMillis(),
                config.submitIntervalMillis(),
                new Runnable() {
                    @Override
                    public void run() {
                        try {
                            submit();
                        } catch (Throwable t) {
                            LOG.log(Level.WARNING, "CraftingStats: submission failed", t);
                        }
                    }
                });
        scheduler.start();
    }

    public synchronized void stop() {
        if (!started) return;
        started = false;
        if (scheduler != null) scheduler.shutdown();
    }

    public <T> void addCustomMetric(String key, CustomMetric<T> supplier) {
        if (key == null || supplier == null) throw new IllegalArgumentException("key/supplier required");
        customMetrics.put(key, supplier);
    }

    public boolean removeCustomMetric(String key) {
        return customMetrics.remove(key) != null;
    }

    void submit() {
        MetricsPayload payload = buildPayload();
        String body = encode(payload);
        http.postJson(config.apiUrl(), config.apiKey(), body);
    }

    MetricsPayload buildPayload() {
        Map<String, Object> custom = new LinkedHashMap<String, Object>();
        for (Map.Entry<String, CustomMetric<?>> e : customMetrics.entrySet()) {
            try {
                Object value = e.getValue().get();
                if (value != null) custom.put(e.getKey(), value);
            } catch (Throwable t) {
                LOG.log(Level.FINE, "CraftingStats: custom metric '" + e.getKey() + "' threw", t);
            }
        }
        int players;
        try {
            players = config.playersOnlineProvider().getAsInt();
        } catch (Throwable t) {
            players = 0;
        }
        return new MetricsPayload(
                config.projectId(),
                serverIdProvider.hashedServerId(),
                config.pluginVersion(),
                config.minecraftVersion(),
                config.serverSoftware(),
                config.javaVersion(),
                config.osName(),
                Math.max(0, players),
                custom
        );
    }

    private static String encode(MetricsPayload p) {
        Map<String, Object> root = new LinkedHashMap<String, Object>();
        root.put("projectId", p.projectId);
        root.put("serverIdHash", p.serverIdHash);
        root.put("pluginVersion", p.pluginVersion);
        root.put("minecraftVersion", p.minecraftVersion);
        root.put("serverSoftware", p.serverSoftware);
        root.put("javaVersion", p.javaVersion);
        root.put("osName", p.osName);
        root.put("playersOnline", p.playersOnline);
        root.put("customMetrics", p.customMetrics);
        return JsonWriter.write(root);
    }
}

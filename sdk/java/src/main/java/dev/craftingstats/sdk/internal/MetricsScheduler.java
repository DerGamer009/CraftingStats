package dev.craftingstats.sdk.internal;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Drives periodic metric submissions on a single daemon thread. */
public final class MetricsScheduler {

    private final long firstDelayMs;
    private final long intervalMs;
    private final Runnable task;
    private ScheduledExecutorService executor;

    public MetricsScheduler(long firstDelayMs, long intervalMs, Runnable task) {
        this.firstDelayMs = firstDelayMs;
        this.intervalMs = intervalMs;
        this.task = task;
    }

    public synchronized void start() {
        if (executor != null) return;
        executor = Executors.newSingleThreadScheduledExecutor(new ThreadFactory() {
            private final AtomicInteger n = new AtomicInteger();
            @Override
            public Thread newThread(Runnable r) {
                Thread t = new Thread(r, "CraftingStats-Scheduler-" + n.incrementAndGet());
                t.setDaemon(true);
                return t;
            }
        });
        executor.scheduleAtFixedRate(task, firstDelayMs, intervalMs, TimeUnit.MILLISECONDS);
    }

    public synchronized void shutdown() {
        if (executor == null) return;
        executor.shutdownNow();
        executor = null;
    }
}

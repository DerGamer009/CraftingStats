package dev.craftingstats.sdk;

/**
 * A user-supplied metric value. Implementations are called on the SDK's
 * background thread, so they must be safe to invoke off the server thread.
 *
 * <p>Allowed return types are {@code String}, {@code Boolean}, and any
 * {@code Number}. {@code null} values are dropped.</p>
 */
public interface CustomMetric<T> {
    T get();
}

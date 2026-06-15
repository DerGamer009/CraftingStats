package dev.craftingstats.sdk.internal;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Minimal HTTPS POST client built on {@link HttpURLConnection}.
 *
 * <p>Dependency-free so the SDK can be dropped into legacy plugins without
 * shading anything. Uses short timeouts to avoid stalling shutdown.</p>
 */
public final class HttpClientWrapper {

    private static final Logger LOG = Logger.getLogger(HttpClientWrapper.class.getName());
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 15_000;

    public void postJson(String url, String apiKey, String body) {
        HttpURLConnection conn = null;
        try {
            URL u = new URL(url);
            conn = (HttpURLConnection) u.openConnection();
            conn.setRequestMethod("POST");
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            conn.setRequestProperty("Accept", "application/json");
            conn.setRequestProperty("Authorization", "Bearer " + apiKey);
            conn.setRequestProperty("User-Agent", "CraftingStats-Java/0.1.0");
            conn.setDoOutput(true);

            byte[] payload = body.getBytes(UTF8);
            conn.setFixedLengthStreamingMode(payload.length);
            OutputStream out = conn.getOutputStream();
            try {
                out.write(payload);
                out.flush();
            } finally {
                try { out.close(); } catch (IOException ignored) {}
            }

            int code = conn.getResponseCode();
            if (code >= 200 && code < 300) {
                drain(conn.getInputStream());
            } else {
                String err = readAll(conn.getErrorStream());
                LOG.log(Level.FINE, "CraftingStats: server returned HTTP " + code + ": " + err);
            }
        } catch (Throwable t) {
            LOG.log(Level.FINE, "CraftingStats: HTTP submission failed", t);
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static void drain(InputStream in) throws IOException {
        if (in == null) return;
        try {
            byte[] buf = new byte[1024];
            while (in.read(buf) > 0) { /* discard */ }
        } finally {
            in.close();
        }
    }

    private static String readAll(InputStream in) {
        if (in == null) return "";
        try {
            byte[] buf = new byte[4096];
            int read;
            StringBuilder sb = new StringBuilder();
            while ((read = in.read(buf)) > 0) {
                sb.append(new String(buf, 0, read, UTF8));
            }
            return sb.toString();
        } catch (IOException ignored) {
            return "";
        } finally {
            try { in.close(); } catch (IOException ignored) {}
        }
    }
}

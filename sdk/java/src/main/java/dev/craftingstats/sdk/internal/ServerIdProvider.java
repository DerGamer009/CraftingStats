package dev.craftingstats.sdk.internal;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.UUID;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Produces a stable, hashed identifier for this server.
 *
 * <p>The raw identifier is a UUID generated once and persisted to
 * {@code <serverIdDirectory>/plugins/CraftingStats/server-id.txt}. Only its
 * SHA-256 hash leaves the machine.</p>
 */
public final class ServerIdProvider {

    private static final Logger LOG = Logger.getLogger(ServerIdProvider.class.getName());

    private final File directory;
    private volatile String cachedHash;

    public ServerIdProvider(File directory) {
        this.directory = directory != null ? directory : new File(".");
    }

    public String hashedServerId() {
        if (cachedHash != null) return cachedHash;
        synchronized (this) {
            if (cachedHash != null) return cachedHash;
            String raw = loadOrCreate();
            cachedHash = sha256Hex(raw);
            return cachedHash;
        }
    }

    private String loadOrCreate() {
        File pluginDir = new File(directory, "plugins" + File.separator + "CraftingStats");
        File file = new File(pluginDir, "server-id.txt");
        if (file.exists()) {
            try {
                BufferedReader r = new BufferedReader(new FileReader(file));
                try {
                    String line = r.readLine();
                    if (line != null) {
                        line = line.trim();
                        if (line.length() > 0) return line;
                    }
                } finally {
                    r.close();
                }
            } catch (IOException e) {
                LOG.log(Level.FINE, "CraftingStats: failed to read server-id.txt, regenerating", e);
            }
        }
        String id = UUID.randomUUID().toString();
        try {
            if (!pluginDir.isDirectory() && !pluginDir.mkdirs()) {
                LOG.log(Level.FINE, "CraftingStats: could not create plugin directory");
                return id;
            }
            FileWriter w = new FileWriter(file);
            try {
                w.write(id);
            } finally {
                w.close();
            }
        } catch (IOException e) {
            LOG.log(Level.FINE, "CraftingStats: could not persist server id", e);
        }
        return id;
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(Charset.forName("UTF-8")));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(Character.forDigit((b >> 4) & 0xF, 16));
                sb.append(Character.forDigit(b & 0xF, 16));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            // Realistically impossible on any sane JVM. Fall back to a deterministic
            // identity so we don't crash the host plugin.
            return Integer.toHexString(input.hashCode());
        }
    }
}

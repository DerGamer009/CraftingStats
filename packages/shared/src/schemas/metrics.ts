import { z } from "zod";

const customMetricValueSchema = z.union([
  z.string().max(128),
  z.number().finite(),
  z.boolean(),
]);

export const metricsSubmitSchema = z.object({
  projectId: z.string().min(1).max(64),
  serverIdHash: z
    .string()
    .regex(/^[a-f0-9]{32,128}$/i, "serverIdHash must be a hex digest"),
  pluginVersion: z.string().min(1).max(64),
  minecraftVersion: z.string().min(1).max(32),
  serverSoftware: z.string().min(1).max(64),
  javaVersion: z.string().min(1).max(32),
  osName: z.string().min(1).max(64),
  playersOnline: z.number().int().min(0).max(100_000),
  customMetrics: z
    .record(z.string().min(1).max(64), customMetricValueSchema)
    .optional()
    .default({}),
});

export type MetricsSubmitPayload = z.infer<typeof metricsSubmitSchema>;

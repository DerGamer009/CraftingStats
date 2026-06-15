import { z } from "zod";

export const projectPlatformSchema = z.enum([
  "PAPER",
  "VELOCITY",
  "BUNGEECORD",
  "FABRIC",
  "FORGE",
  "NEOFORGE",
  "DISCORD_BOT",
  "WEBSITE",
]);

export const projectVisibilitySchema = z.enum(["PUBLIC", "PRIVATE"]);

export const slugSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "slug must be lowercase, alphanumeric and hyphen-separated",
  );

export const createProjectSchema = z.object({
  name: z.string().min(2).max(64),
  slug: slugSchema,
  description: z.string().max(500).optional().default(""),
  platform: projectPlatformSchema,
  visibility: projectVisibilitySchema.default("PUBLIC"),
});

export const updateProjectSchema = createProjectSchema.partial().omit({
  slug: true,
});

export const createApiKeySchema = z.object({
  label: z.string().min(1).max(64),
});

export type ProjectPlatform = z.infer<typeof projectPlatformSchema>;
export type ProjectVisibility = z.infer<typeof projectVisibilitySchema>;
export type CreateProjectPayload = z.infer<typeof createProjectSchema>;
export type UpdateProjectPayload = z.infer<typeof updateProjectSchema>;
export type CreateApiKeyPayload = z.infer<typeof createApiKeySchema>;

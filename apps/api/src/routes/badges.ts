import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { notFound } from "../lib/errors.js";
import { ACTIVE_WINDOW_MS } from "./metrics.js";

const params = z.object({ slug: z.string().min(1) });

function formatNumber(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}k`;
  return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0)}M`;
}

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
  });
}

/**
 * Shields.io-style flat SVG badge. No external dependencies; rendered on the
 * fly. Width calculation is a coarse approximation since we cannot measure
 * the user agent's font.
 */
function renderBadge(label: string, value: string, color = "#3f8efc"): string {
  const labelText = escapeXml(label);
  const valueText = escapeXml(value);
  const labelWidth = Math.max(40, labelText.length * 7 + 10);
  const valueWidth = Math.max(40, valueText.length * 7 + 10);
  const totalWidth = labelWidth + valueWidth;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${labelText}: ${valueText}">
  <linearGradient id="g" x2="0" y2="100%">
    <stop offset="0" stop-color="#fff" stop-opacity=".15"/>
    <stop offset="1" stop-opacity=".15"/>
  </linearGradient>
  <mask id="m"><rect width="${totalWidth}" height="20" rx="3" fill="#fff"/></mask>
  <g mask="url(#m)">
    <rect width="${labelWidth}" height="20" fill="#444"/>
    <rect x="${labelWidth}" width="${valueWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#g)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="14">${labelText}</text>
    <text x="${labelWidth + valueWidth / 2}" y="14">${valueText}</text>
  </g>
</svg>`;
}

async function loadProject(slug: string) {
  const project = await prisma.project.findUnique({
    where: { slug },
    select: { id: true, visibility: true },
  });
  if (!project || project.visibility !== "PUBLIC") {
    throw notFound("project not found");
  }
  return project;
}

export async function badgeRoutes(app: FastifyInstance) {
  app.get("/:slug/servers", async (req, reply) => {
    const { slug } = params.parse(req.params);
    const project = await loadProject(slug);
    const count = await prisma.serverMetric.count({
      where: {
        projectId: project.id,
        lastSeenAt: { gte: new Date(Date.now() - ACTIVE_WINDOW_MS) },
      },
    });
    reply
      .header("Content-Type", "image/svg+xml; charset=utf-8")
      .header("Cache-Control", "public, max-age=300");
    return renderBadge("servers", formatNumber(count));
  });

  app.get("/:slug/players", async (req, reply) => {
    const { slug } = params.parse(req.params);
    const project = await loadProject(slug);
    const agg = await prisma.serverMetric.aggregate({
      where: {
        projectId: project.id,
        lastSeenAt: { gte: new Date(Date.now() - ACTIVE_WINDOW_MS) },
      },
      _sum: { playersOnline: true },
    });
    reply
      .header("Content-Type", "image/svg+xml; charset=utf-8")
      .header("Cache-Control", "public, max-age=300");
    return renderBadge("players", formatNumber(agg._sum.playersOnline ?? 0));
  });
}

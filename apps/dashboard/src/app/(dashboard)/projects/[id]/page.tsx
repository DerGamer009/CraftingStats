"use client";

import Link from "next/link";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { API_URL, swrFetcher } from "@/lib/api";
import BucketChart from "@/components/BucketChart";

interface Project {
  id: string;
  slug: string;
  name: string;
  description: string;
  platform: string;
  visibility: string;
}

interface PublicStats {
  totalServers: number;
  totalPlayers: number;
}

interface ChartResponse {
  title: string;
  buckets: { label: string; value: number }[];
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: project, error: projectError } = useSWR<Project>(
    `/api/v1/projects/${id}`,
    swrFetcher,
  );

  const slug = project?.slug;

  const { data: stats } = useSWR<PublicStats>(
    slug ? `/api/v1/public/projects/${slug}/stats` : null,
    swrFetcher,
  );
  const { data: plugins } = useSWR<ChartResponse>(
    slug ? `/api/v1/public/projects/${slug}/charts/plugin-versions` : null,
    swrFetcher,
  );
  const { data: minecraft } = useSWR<ChartResponse>(
    slug ? `/api/v1/public/projects/${slug}/charts/minecraft-versions` : null,
    swrFetcher,
  );
  const { data: software } = useSWR<ChartResponse>(
    slug ? `/api/v1/public/projects/${slug}/charts/server-software` : null,
    swrFetcher,
  );

  if (projectError) {
    return (
      <div className="p-8 text-sm text-red-400">
        Could not load project: {(projectError as Error).message}
      </div>
    );
  }
  if (!project) {
    return <div className="p-8 text-sm text-text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <p className="text-sm text-text-muted">
            <code className="font-mono">{project.slug}</code> ·{" "}
            <span className="badge">{project.platform}</span>{" "}
            <span className="badge">{project.visibility}</span>
          </p>
          {project.description ? (
            <p className="mt-2 max-w-2xl text-sm text-text-muted">
              {project.description}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link href={`/projects/${project.id}/keys`} className="btn btn-ghost">
            API keys
          </Link>
          <Link
            href={`/projects/${project.id}/settings`}
            className="btn btn-ghost"
          >
            Settings
          </Link>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="card-header">Active servers</div>
          <div className="text-3xl font-semibold">
            {stats ? stats.totalServers : "—"}
          </div>
        </div>
        <div className="card">
          <div className="card-header">Active players</div>
          <div className="text-3xl font-semibold">
            {stats ? stats.totalPlayers : "—"}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <BucketChart
          title={plugins?.title ?? "Plugin versions"}
          buckets={plugins?.buckets ?? []}
        />
        <BucketChart
          title={minecraft?.title ?? "Minecraft versions"}
          buckets={minecraft?.buckets ?? []}
        />
        <BucketChart
          title={software?.title ?? "Server software"}
          buckets={software?.buckets ?? []}
        />
        <div className="card">
          <div className="card-header">Sharing</div>
          <p className="text-sm text-text-muted">Public page:</p>
          <p className="mt-1 break-all font-mono text-xs">
            {`${API_URL}/api/v1/public/projects/${project.slug}`}
          </p>
          <p className="mt-4 text-sm text-text-muted">Badges:</p>
          <ul className="mt-1 space-y-1 break-all font-mono text-xs">
            <li>{`${API_URL}/api/v1/badges/${project.slug}/servers`}</li>
            <li>{`${API_URL}/api/v1/badges/${project.slug}/players`}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

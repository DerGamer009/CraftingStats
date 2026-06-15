"use client";

import Link from "next/link";
import useSWR from "swr";
import { swrFetcher } from "@/lib/api";

interface ProjectListItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  platform: string;
  visibility: string;
  createdAt: string;
  serverCount: number;
}

export default function ProjectsPage() {
  const { data, error, isLoading } = useSWR<ProjectListItem[]>(
    "/api/v1/projects",
    swrFetcher,
  );

  const totalServers = data?.reduce((sum, p) => sum + p.serverCount, 0) ?? 0;

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="text-sm text-text-muted">
            All projects you own or are a member of.
          </p>
        </div>
        <Link href="/projects/new" className="btn btn-primary">
          New project
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <div className="card-header">Projects</div>
          <div className="text-2xl font-semibold">{data?.length ?? "—"}</div>
        </div>
        <div className="card">
          <div className="card-header">Active servers</div>
          <div className="text-2xl font-semibold">{totalServers}</div>
        </div>
        <div className="card">
          <div className="card-header">Status</div>
          <div className="text-2xl font-semibold text-emerald-400">
            {error ? "Error" : "Online"}
          </div>
        </div>
      </div>

      {error ? (
        <div className="card text-sm text-red-400">
          Could not load projects: {String((error as Error).message)}
        </div>
      ) : isLoading ? (
        <div className="card text-sm text-text-muted">Loading…</div>
      ) : data && data.length === 0 ? (
        <div className="card text-sm text-text-muted">
          You don&apos;t have any projects yet.{" "}
          <Link href="/projects/new" className="text-accent hover:underline">
            Create your first one.
          </Link>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Platform</th>
                <th>Visibility</th>
                <th>Servers</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data!.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium">{p.name}</td>
                  <td className="font-mono text-xs text-text-muted">{p.slug}</td>
                  <td>
                    <span className="badge">{p.platform}</span>
                  </td>
                  <td className="text-text-muted">{p.visibility}</td>
                  <td>{p.serverCount}</td>
                  <td className="text-right">
                    <Link
                      href={`/projects/${p.id}`}
                      className="text-accent hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

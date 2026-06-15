"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { apiFetch, ApiError, swrFetcher } from "@/lib/api";

interface Project {
  id: string;
  slug: string;
  name: string;
  description: string;
  platform: string;
  visibility: "PUBLIC" | "PRIVATE";
}

export default function ProjectSettingsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = params.id;

  const { data } = useSWR<Project>(
    `/api/v1/projects/${projectId}`,
    swrFetcher,
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setName(data.name);
      setDescription(data.description);
      setVisibility(data.visibility);
    }
  }, [data]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await apiFetch(`/api/v1/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ name, description, visibility }),
      });
      setMessage("Saved.");
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Could not save");
    } finally {
      setSaving(false);
    }
  }

  async function destroy() {
    if (!confirm("Delete this project and all of its metrics? This cannot be undone.")) {
      return;
    }
    try {
      await apiFetch(`/api/v1/projects/${projectId}`, { method: "DELETE" });
      router.push("/projects");
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Could not delete");
    }
  }

  if (!data) {
    return <div className="p-8 text-sm text-text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Project settings</h1>

      <form onSubmit={save} className="card mt-6 space-y-4">
        <div>
          <label className="label">Name</label>
          <input
            className="input"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Slug (read-only)</label>
          <input className="input font-mono" value={data.slug} disabled />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="input min-h-[80px]"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Visibility</label>
          <select
            className="input"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as "PUBLIC" | "PRIVATE")}
          >
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private</option>
          </select>
        </div>

        {message ? <p className="text-sm text-emerald-400">{message}</p> : null}
        {error ? <p className="text-sm text-red-400">{error}</p> : null}

        <div className="flex gap-2">
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>

      <div className="card mt-6 border-red-900/50">
        <div className="card-header text-red-400">Danger zone</div>
        <p className="text-sm text-text-muted">
          Deleting a project removes all its servers, snapshots and API keys.
        </p>
        <button onClick={destroy} className="btn btn-danger mt-3">
          Delete project
        </button>
      </div>
    </div>
  );
}

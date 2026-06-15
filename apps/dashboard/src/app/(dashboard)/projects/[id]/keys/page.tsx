"use client";

import { FormEvent, useState } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { apiFetch, ApiError, swrFetcher } from "@/lib/api";

interface ApiKey {
  id: string;
  label: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  disabledAt: string | null;
  plaintext?: string;
}

export default function ApiKeysPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const { data, mutate, isLoading } = useSWR<ApiKey[]>(
    `/api/v1/projects/${projectId}/keys`,
    swrFetcher,
  );

  const [label, setLabel] = useState("");
  const [created, setCreated] = useState<ApiKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const key = await apiFetch<ApiKey>(
        `/api/v1/projects/${projectId}/keys`,
        {
          method: "POST",
          body: JSON.stringify({ label }),
        },
      );
      setCreated(key);
      setLabel("");
      await mutate();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Could not create API key");
    } finally {
      setBusy(false);
    }
  }

  async function disable(keyId: string) {
    if (!confirm("Disable this API key? Servers using it will stop submitting metrics.")) return;
    await apiFetch(`/api/v1/projects/${projectId}/keys/${keyId}/disable`, {
      method: "POST",
    });
    await mutate();
  }

  async function remove(keyId: string) {
    if (!confirm("Permanently delete this API key? This cannot be undone.")) return;
    await apiFetch(`/api/v1/projects/${projectId}/keys/${keyId}`, {
      method: "DELETE",
    });
    await mutate();
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold">API keys</h1>
      <p className="mt-1 text-sm text-text-muted">
        API keys authenticate metrics submissions. Keys are shown in plaintext
        only once — copy them somewhere safe.
      </p>

      <form onSubmit={create} className="card mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label">Label</label>
          <input
            className="input"
            required
            placeholder="Production server"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Creating…" : "Create key"}
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-red-400">{error}</p> : null}

      {created?.plaintext ? (
        <div className="card mt-4 border-accent">
          <div className="card-header text-accent">Save this key now</div>
          <p className="text-sm text-text-muted">
            This is the only time the full key will be shown.
          </p>
          <pre className="mt-2 overflow-x-auto rounded-md bg-bg-subtle p-3 font-mono text-sm">
            {created.plaintext}
          </pre>
          <button
            className="btn btn-ghost mt-3"
            onClick={() => setCreated(null)}
          >
            I&apos;ve saved it
          </button>
        </div>
      ) : null}

      <div className="card mt-6 overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Label</th>
              <th>Prefix</th>
              <th>Created</th>
              <th>Last used</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-text-muted">
                  Loading…
                </td>
              </tr>
            ) : !data || data.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-text-muted">
                  No keys yet.
                </td>
              </tr>
            ) : (
              data.map((k) => (
                <tr key={k.id}>
                  <td className="font-medium">{k.label}</td>
                  <td className="font-mono text-xs">cs_live_{k.prefix}…</td>
                  <td className="text-text-muted">
                    {new Date(k.createdAt).toLocaleString()}
                  </td>
                  <td className="text-text-muted">
                    {k.lastUsedAt
                      ? new Date(k.lastUsedAt).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    {k.disabledAt ? (
                      <span className="badge text-red-300">Disabled</span>
                    ) : (
                      <span className="badge text-emerald-300">Active</span>
                    )}
                  </td>
                  <td className="text-right">
                    {!k.disabledAt ? (
                      <button
                        className="text-xs text-text-muted hover:text-text"
                        onClick={() => disable(k.id)}
                      >
                        Disable
                      </button>
                    ) : null}
                    <button
                      className="ml-3 text-xs text-red-400 hover:text-red-300"
                      onClick={() => remove(k.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

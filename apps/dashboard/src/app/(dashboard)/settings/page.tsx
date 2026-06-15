"use client";

import useSWR from "swr";
import { swrFetcher } from "@/lib/api";

interface UserMe {
  id: string;
  email: string;
  displayName: string | null;
}

export default function SettingsPage() {
  const { data, error } = useSWR<UserMe>("/api/v1/auth/me", swrFetcher);

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Account</h1>
      <p className="mt-1 text-sm text-text-muted">
        Read-only account details for now. Profile editing is on the roadmap.
      </p>

      <div className="card mt-6 space-y-3">
        {error ? (
          <p className="text-sm text-red-400">
            Could not load account: {(error as Error).message}
          </p>
        ) : !data ? (
          <p className="text-sm text-text-muted">Loading…</p>
        ) : (
          <>
            <Row label="Email" value={data.email} />
            <Row label="Display name" value={data.displayName ?? "—"} />
            <Row label="User ID" value={data.id} mono />
          </>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs uppercase tracking-wide text-text-muted">
        {label}
      </span>
      <span className={mono ? "font-mono text-sm" : "text-sm"}>{value}</span>
    </div>
  );
}

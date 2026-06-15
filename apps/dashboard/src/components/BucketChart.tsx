"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Bucket {
  label: string;
  value: number;
}

export default function BucketChart({
  title,
  buckets,
}: {
  title: string;
  buckets: Bucket[];
}) {
  return (
    <div className="card">
      <div className="card-header">{title}</div>
      {buckets.length === 0 ? (
        <p className="text-sm text-text-muted">No data yet.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets}>
              <CartesianGrid stroke="#1f2a3a" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                stroke="#8b96aa"
                fontSize={12}
                tickLine={false}
              />
              <YAxis stroke="#8b96aa" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#161e2c",
                  border: "1px solid #2a3851",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="value" fill="#3f8efc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

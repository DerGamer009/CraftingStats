"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { setToken } from "@/lib/api";

const items = [
  { href: "/projects", label: "Projects" },
  { href: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    setToken(null);
    router.push("/login");
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-bg-subtle p-4">
      <Link
        href="/projects"
        className="mb-6 flex items-center gap-2 text-sm font-semibold"
      >
        <span className="inline-block h-5 w-5 rounded-md bg-accent" />
        CraftingStats
      </Link>
      <nav className="flex-1 space-y-1 text-sm">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 transition-colors ${
                active
                  ? "bg-bg-elevated text-text"
                  : "text-text-muted hover:bg-bg-elevated hover:text-text"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={logout}
        className="mt-4 rounded-md px-3 py-2 text-left text-sm text-text-muted hover:bg-bg-elevated hover:text-text"
      >
        Sign out
      </button>
    </aside>
  );
}

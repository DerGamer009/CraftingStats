import Link from "next/link";

const features = [
  {
    title: "Open Source",
    body: "MIT-licensed. Inspect every line, fork what you like, send PRs.",
  },
  {
    title: "Self-hostable",
    body: "One `docker compose up` and you have your own analytics stack.",
  },
  {
    title: "Privacy first",
    body: "No IPs, no player names, no UUIDs. Server identity is hashed locally.",
  },
  {
    title: "Minecraft focused",
    body: "Paper, Spigot, Bukkit today. Velocity, Bungee, Fabric, NeoForge next.",
  },
  {
    title: "Public API",
    body: "Build tooling on top — public stats, charts and projects are queryable over HTTP.",
  },
  {
    title: "Badges",
    body: "Drop SVG badges on your README, Modrinth or Hangar page in seconds.",
  },
];

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <span className="inline-block h-6 w-6 rounded-md bg-accent" />
          CraftingStats
        </div>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link href="/register" className="btn btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <section className="py-16 sm:py-24">
        <p className="badge mb-4">v0.1 — public alpha</p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
          Modern, privacy-first analytics for{" "}
          <span className="text-accent">Minecraft plugins</span>, mods and server
          software.
        </h1>
        <p className="mt-4 max-w-2xl text-text-muted">
          CraftingStats is an open-source, self-hostable alternative to bStats —
          with a real dashboard, a public API, SDKs you can actually read, and a
          dead-serious commitment to not collecting things it doesn&apos;t need.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className="btn btn-primary">
            Create an account
          </Link>
          <a
            href="https://github.com/your-org/craftingstats"
            className="btn btn-ghost"
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <article key={f.title} className="card">
            <h2 className="text-base font-medium">{f.title}</h2>
            <p className="mt-1 text-sm text-text-muted">{f.body}</p>
          </article>
        ))}
      </section>

      <footer className="mt-auto border-t border-border py-6 text-sm text-text-muted">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>© CraftingStats contributors</span>
          <div className="flex gap-4">
            <Link href="/privacy">Privacy</Link>
            <a
              href="https://github.com/your-org/craftingstats"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

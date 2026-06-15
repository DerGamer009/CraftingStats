import Link from "next/link";

export default function AuthCard({
  title,
  subtitle,
  altHref,
  altText,
  children,
}: {
  title: string;
  subtitle?: string;
  altHref: string;
  altText: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-text-muted hover:text-text"
        >
          <span className="inline-block h-5 w-5 rounded-md bg-accent" />
          CraftingStats
        </Link>
        <div className="card">
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
          ) : null}
          <div className="mt-6">{children}</div>
          <p className="mt-6 text-sm text-text-muted">
            <Link className="text-accent hover:underline" href={altHref}>
              {altText}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

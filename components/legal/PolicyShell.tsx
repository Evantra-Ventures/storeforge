import Link from "next/link";

type PolicyShellProps = {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  version: string;
  children: React.ReactNode;
  toc?: { href: string; label: string }[];
};


export default function PolicyShell({
  eyebrow,
  title,
  summary,
  updated,
  version,
  children,
  toc,
}: PolicyShellProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <span aria-hidden="true">←</span> {`Back to StoreForge`}
          </Link>
        </div>

        <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 sm:pb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
            {summary}
          </p>
          <p className="mt-4 text-xs text-slate-400">
            Last updated {updated} · Version {version}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {toc && toc.length > 0 && (
          <nav
            aria-label="On this page"
            className="mb-10 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              On this page
            </p>
            <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {toc.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 underline-offset-2 hover:text-slate-950 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <article className="legal-prose">{children}</article>
      </main>
    </div>
  );
}

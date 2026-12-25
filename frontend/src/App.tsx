export default function App() {
  return (
    <main className="min-h-screen bg-bg px-gutter py-page-y text-fg sm:px-content">
      <div className="mx-auto flex max-w-2xl flex-col gap-stack">
        <header className="flex flex-col gap-2 border-b border-border pb-stack">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
            Builder Network
          </p>
          <h1 className="text-2xl font-medium tracking-tight text-fg">
            Frontend scaffold ready
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-fg-muted">
            Vite, React, TypeScript, Tailwind v4 and local fonts are wired up with the dark
            minimal theme tokens.
          </p>
        </header>

        <section className="rounded-ui border border-border bg-surface p-card">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-ui bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg">
              Primary
            </span>
            <span className="rounded-ui border border-border px-2.5 py-1 font-mono text-[11px] text-fg-muted">
              font-mono token
            </span>
            <span className="rounded-ui border border-border-strong px-2.5 py-1 text-xs text-fg-muted">
              1px borders
            </span>
          </div>
        </section>
      </div>
    </main>
  )
}

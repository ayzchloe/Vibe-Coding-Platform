import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="flex flex-col gap-3">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">404</p>
      <h1 className="text-2xl font-medium tracking-tight text-fg">Page not found</h1>
      <p className="max-w-prose text-sm leading-relaxed text-fg-muted">
        That page does not exist. Head back to the board or open a builder profile.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link
          to="/board"
          className="focus-ring rounded-ui text-fg underline decoration-border underline-offset-4 transition-colors hover:decoration-fg"
        >
          Go to Board
        </Link>
        <Link
          to="/u/maya"
          className="focus-ring rounded-ui text-fg-muted transition-colors hover:text-fg"
        >
          Open @maya
        </Link>
      </div>
    </section>
  )
}

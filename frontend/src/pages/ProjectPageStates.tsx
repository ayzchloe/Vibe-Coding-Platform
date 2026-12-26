import { Link } from 'react-router-dom'

export function ProjectSkeleton() {
  return (
    <div role="status" aria-label="Loading project" className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 border-b border-border pb-section">
        <div className="h-3 w-44 rounded-ui bg-surface" />
        <div className="h-8 w-64 max-w-full rounded-ui bg-surface" />
        <div className="h-3 w-full max-w-lg rounded-ui bg-surface" />
        <div className="h-3 w-2/3 max-w-md rounded-ui bg-surface" />
        <div className="mt-1 flex gap-2">
          <div className="h-8 w-24 rounded-ui bg-surface" />
          <div className="h-8 w-16 rounded-ui bg-surface" />
        </div>
      </div>
      <div className="flex flex-col gap-stack">
        <div className="h-4 w-48 rounded-ui bg-surface" />
        <div className="aspect-video w-full rounded-ui border border-border bg-surface" />
        <div className="h-28 w-full rounded-ui border border-border bg-surface" />
      </div>
      <span className="sr-only">Loading project</span>
    </div>
  )
}

interface ProjectErrorViewProps {
  notFound: boolean
  message: string
  onRetry: () => void
}

export function ProjectErrorView({ notFound, message, onRetry }: ProjectErrorViewProps) {
  return (
    <section className="flex max-w-xl flex-col gap-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
        {notFound ? '404' : 'Error'}
      </p>
      <h1 className="text-2xl font-medium tracking-tight text-fg">
        {notFound ? 'Project not found' : 'Could not load project'}
      </h1>
      <p className="text-sm leading-relaxed text-fg-muted">{message}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {!notFound && (
          <button
            type="button"
            onClick={onRetry}
            className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Try again
          </button>
        )}
        <Link
          to="/board"
          className="focus-ring rounded-ui text-sm text-fg-muted transition-colors hover:text-fg"
        >
          Back to Board
        </Link>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import type { Project } from '../api/types'
import Avatar from './Avatar'

function formatDate(value?: string): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

interface ProjectHeaderProps {
  project: Project
  isOwner: boolean
  onFork: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function ProjectHeader({
  project,
  isOwner,
  onFork,
  onEdit,
  onDelete,
}: ProjectHeaderProps) {
  const tools = project.ai_tools ?? []
  const updatedLabel = formatDate(project.updated_at)
  const createdLabel = formatDate(project.created_at)
  const dateLabel = updatedLabel
    ? `Updated ${updatedLabel}`
    : createdLabel
      ? `Created ${createdLabel}`
      : null

  const creditChain: Project[] = []
  const seen = new Set<string>([project.id])
  let parent = project.parent_project ?? null
  while (parent && !seen.has(parent.id)) {
    creditChain.push(parent)
    seen.add(parent.id)
    parent = parent.parent_project ?? null
  }

  return (
    <header className="flex flex-col gap-5 border-b border-border pb-section">
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[11px] text-fg-subtle"
      >
        <Link to="/board" className="focus-ring rounded-ui transition-colors hover:text-fg">
          Board
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/u/${encodeURIComponent(project.owner.username)}`}
          className="focus-ring rounded-ui transition-colors hover:text-fg"
        >
          @{project.owner.username}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="min-w-0 max-w-full truncate text-fg-muted">
          {project.name}
        </span>
      </nav>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-medium tracking-tight text-fg sm:text-3xl">
            {project.name}
          </h1>
          <p className="mt-2 max-w-2xl whitespace-pre-line break-words text-sm leading-relaxed text-fg-muted">
            {project.description?.trim() || 'No description yet.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-fg-subtle">
            <Link
              to={`/u/${encodeURIComponent(project.owner.username)}`}
              className="focus-ring inline-flex items-center gap-2 rounded-ui font-mono text-xs text-fg-muted transition-colors hover:text-fg"
            >
              <Avatar user={project.owner} size="sm" />
              @{project.owner.username}
            </Link>
            {dateLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateLabel}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {project.demo_url ? (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center gap-1.5 rounded-ui bg-accent px-3 py-2 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              Live demo <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-1.5 rounded-ui border border-border px-3 py-2 text-xs text-fg-subtle"
            >
              Live demo
            </span>
          )}

          <button
            type="button"
            onClick={onFork}
            className="focus-ring rounded-ui border border-border px-3 py-2 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            Fork
          </button>

          {isOwner && (
            <>
              <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:inline-block" />
              <button
                type="button"
                onClick={onEdit}
                className="focus-ring rounded-ui border border-border px-3 py-2 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="focus-ring rounded-ui border border-border px-3 py-2 text-xs text-fg-muted transition-colors hover:border-danger hover:text-danger"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {creditChain.length > 0 && (
        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 rounded-ui border border-border bg-surface px-3 py-2 font-mono text-[11px] leading-relaxed text-fg-subtle">
          <span>Forked from</span>
          {creditChain.map((ancestor, index) => (
            <span key={ancestor.id} className="inline-flex flex-wrap items-baseline gap-x-1.5">
              {index > 0 && <span aria-hidden="true">←</span>}
              <Link
                to={`/projects/${encodeURIComponent(ancestor.id)}`}
                className="focus-ring break-words rounded-ui text-fg-muted underline decoration-border underline-offset-2 transition-colors hover:text-fg hover:decoration-border-strong"
              >
                {ancestor.name}
              </Link>
              <span>by</span>
              <Link
                to={`/u/${encodeURIComponent(ancestor.owner.username)}`}
                className="focus-ring rounded-ui text-fg-muted underline decoration-border underline-offset-2 transition-colors hover:text-fg hover:decoration-border-strong"
              >
                @{ancestor.owner.username}
              </Link>
            </span>
          ))}
        </p>
      )}

      {(tools.length > 0 || project.repo_url) && (
        <div className="flex flex-wrap items-center gap-2">
          {tools.map((tool, index) => (
            <span
              key={`${tool}-${index}`}
              className="rounded-ui border border-border px-1.5 py-0.5 font-mono text-[10px] leading-4 text-fg-muted"
            >
              {tool}
            </span>
          ))}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center gap-1 rounded-ui font-mono text-[11px] text-fg-subtle transition-colors hover:text-fg"
            >
              Repo <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
    </header>
  )
}

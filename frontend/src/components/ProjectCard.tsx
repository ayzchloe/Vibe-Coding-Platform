import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project, User } from '../api/types'

interface ProjectCardProps {
  project: Project
  currentUser: User | null
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
  onFork: (project: Project) => void
}

export default function ProjectCard({
  project,
  currentUser,
  onEdit,
  onDelete,
  onFork,
}: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const screenshot = imageFailed ? undefined : project.screenshots?.[0]
  const tools = project.ai_tools ?? []
  const prompts = project.key_prompts ?? []
  const isOwner = currentUser?.id === project.owner.id
  const projectPath = `/projects/${encodeURIComponent(project.id)}`

  const creditChain: Project[] = []
  const seen = new Set<string>([project.id])
  let parent = project.parent_project ?? null
  while (parent && !seen.has(parent.id)) {
    creditChain.push(parent)
    seen.add(parent.id)
    parent = parent.parent_project ?? null
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-ui border border-border bg-surface transition-colors duration-150 hover:border-border-strong">
      <Link
        to={projectPath}
        aria-label={`Open ${project.name}`}
        className="focus-ring block border-b border-border bg-bg"
      >
        {screenshot ? (
          <img
            src={screenshot.image_url}
            alt={`${project.name} screenshot`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center font-mono text-[11px] text-fg-subtle">
            No screenshot
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-card">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-medium leading-snug tracking-tight text-fg">
            <Link to={projectPath} className="focus-ring rounded-ui">
              {project.name}
            </Link>
          </h3>
          <p
            className="mt-1 truncate text-sm text-fg-muted"
            title={project.description ?? undefined}
          >
            {project.description?.trim() || 'No description yet.'}
          </p>
        </div>

        {creditChain.length > 0 && (
          <p className="flex flex-wrap items-baseline gap-x-1 font-mono text-[11px] leading-relaxed text-fg-subtle">
            <span>Forked from</span>
            {creditChain.map((ancestor, index) => (
              <span key={ancestor.id} className="inline-flex flex-wrap items-baseline gap-x-1">
                {index > 0 && <span aria-hidden="true">←</span>}
                <Link
                  to={`/projects/${encodeURIComponent(ancestor.id)}`}
                  className="focus-ring break-words rounded-ui text-fg-muted underline decoration-border underline-offset-2 transition-colors hover:text-fg hover:decoration-border-strong"
                >
                  {ancestor.name}
                </Link>
                <span>by @{ancestor.owner.username}</span>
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
                className="focus-ring ml-auto rounded-ui font-mono text-[11px] text-fg-subtle transition-colors hover:text-fg"
              >
                repo ↗
              </a>
            )}
          </div>
        )}

        {prompts.length > 0 && (
          <details className="group">
            <summary className="focus-ring inline-flex cursor-pointer list-none items-center gap-1.5 rounded-ui font-mono text-[11px] text-fg-muted transition-colors hover:text-fg [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-150 group-open:rotate-90"
              >
                ›
              </span>
              Prompts ({prompts.length})
            </summary>
            <ul className="mt-2 flex flex-col gap-1.5 border-l border-border pl-3 font-mono text-[11px] leading-relaxed text-fg-muted">
              {prompts.map((prompt, index) => (
                <li key={`${index}-${prompt}`}>{prompt}</li>
              ))}
            </ul>
          </details>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {project.demo_url ? (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center gap-1.5 rounded-ui bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              Live demo <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-1.5 rounded-ui border border-border px-2.5 py-1.5 text-xs text-fg-subtle"
            >
              Live demo
            </span>
          )}

          <button
            type="button"
            onClick={() => onFork(project)}
            className="focus-ring rounded-ui border border-border px-2.5 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            Fork
          </button>

          {isOwner && (
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="focus-ring rounded-ui px-2 py-1.5 text-xs text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                className="focus-ring rounded-ui px-2 py-1.5 text-xs text-fg-muted transition-colors hover:bg-surface-hover hover:text-danger"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

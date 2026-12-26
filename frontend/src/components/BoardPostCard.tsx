import { Link } from 'react-router-dom'
import type { BoardPost } from '../api/types'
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

interface BoardPostCardProps {
  post: BoardPost
  projectName?: string
}

export default function BoardPostCard({ post, projectName }: BoardPostCardProps) {
  const date = formatDate(post.created_at)
  const open = post.status === 'open'
  const projectPath = post.project_id
    ? `/projects/${encodeURIComponent(post.project_id)}`
    : null

  return (
    <li>
      <article className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card transition-colors hover:border-border-strong">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 break-words text-base font-medium leading-snug tracking-tight text-fg">
            <Link
              to={`/board/${encodeURIComponent(post.id)}`}
              className="focus-ring rounded-ui underline-offset-4 transition-colors hover:underline"
            >
              {post.title}
            </Link>
          </h3>
          <span
            className={`shrink-0 rounded-ui border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
              open ? 'border-accent text-accent' : 'border-border text-fg-subtle'
            }`}
          >
            {open ? 'Open' : 'Closed'}
          </span>
        </div>

        {post.description?.trim() && (
          <p className="line-clamp-2 break-words text-sm leading-relaxed text-fg-muted">
            {post.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-3 text-xs text-fg-subtle">
          <Link
            to={`/u/${encodeURIComponent(post.author.username)}`}
            className="focus-ring inline-flex items-center gap-2 rounded-ui font-mono text-[11px] text-fg-muted transition-colors hover:text-fg"
          >
            <Avatar user={post.author} size="sm" />
            @{post.author.username}
          </Link>
          {date && (
            <>
              <span aria-hidden="true">·</span>
              <span>{date}</span>
            </>
          )}
          {projectPath && (
            <Link
              to={projectPath}
              className="focus-ring ml-auto inline-flex min-w-0 items-center gap-1 rounded-ui font-mono text-[11px] text-fg-muted transition-colors hover:text-fg"
            >
              <span className="truncate">{projectName ?? 'Linked project'}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </article>
    </li>
  )
}

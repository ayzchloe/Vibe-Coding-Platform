import { Link } from 'react-router-dom'
import type { BoardPostStatus, JoinRequest } from '../api/types'
import Avatar from './Avatar'

export type RequestAction = 'accept' | 'reject'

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

interface JoinRequestsPanelProps {
  postStatus: BoardPostStatus
  requests: JoinRequest[]
  loading: boolean
  loadError: string | null
  actionError: string | null
  busyRequest: { id: string; action: RequestAction } | null
  onRetry: () => void
  onAction: (request: JoinRequest, action: RequestAction) => void
}

function RequestsSkeleton() {
  return (
    <div role="status" aria-label="Loading join requests" className="flex flex-col gap-3">
      {[0, 1].map(item => (
        <div key={item} className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card">
          <div className="flex items-center gap-2.5">
            <div className="size-6 rounded-ui border border-border bg-bg" />
            <div className="h-3 w-24 rounded-ui bg-bg" />
          </div>
          <div className="h-3 w-3/4 rounded-ui bg-bg" />
          <div className="h-3 w-1/2 rounded-ui bg-bg" />
        </div>
      ))}
      <span className="sr-only">Loading join requests</span>
    </div>
  )
}

export default function JoinRequestsPanel({
  postStatus,
  requests,
  loading,
  loadError,
  actionError,
  busyRequest,
  onRetry,
  onAction,
}: JoinRequestsPanelProps) {
  return (
    <section aria-labelledby="join-requests-heading" className="flex flex-col gap-stack">
      <div className="flex items-center gap-3">
        <h2 id="join-requests-heading" className="text-sm font-medium text-fg">
          Join requests
        </h2>
        {!loading && !loadError && (
          <span className="rounded-ui border border-border px-1.5 py-0.5 font-mono text-[10px] leading-none text-fg-subtle">
            {requests.length}
          </span>
        )}
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-ui border border-border bg-surface px-3 py-2 text-xs text-danger"
        >
          {actionError}
        </p>
      )}

      {loading ? (
        <RequestsSkeleton />
      ) : loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-ui border border-border bg-surface p-card"
        >
          <div>
            <p className="text-sm font-medium text-fg">Could not load join requests</p>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Try again
          </button>
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-ui border border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm font-medium text-fg">No join requests yet</p>
          <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
            Requests will show up here when other builders ask to join this post.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map(request => {
            const busy = busyRequest?.id === request.id
            const busyAction = busy ? busyRequest?.action : null
            const actionsDisabled = busyRequest !== null || loading
            const canAct = request.status === 'pending' && postStatus === 'open'
            const requestDate = formatDate(request.created_at)
            const statusClass =
              request.status === 'accepted'
                ? 'border-accent text-accent'
                : request.status === 'pending'
                  ? 'border-border-strong text-fg-muted'
                  : 'border-border text-fg-subtle'

            return (
              <li key={request.id}>
                <article className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar user={request.requester} size="sm" />
                      <div className="min-w-0">
                        <Link
                          to={`/u/${encodeURIComponent(request.requester.username)}`}
                          className="focus-ring inline-block max-w-full truncate rounded-ui font-mono text-xs text-fg-muted transition-colors hover:text-fg"
                        >
                          @{request.requester.username}
                        </Link>
                        {requestDate && (
                          <time
                            dateTime={request.created_at}
                            className="block text-[11px] text-fg-subtle"
                          >
                            {requestDate}
                          </time>
                        )}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-ui border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${statusClass}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  {request.message?.trim() ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-fg-muted">
                      {request.message}
                    </p>
                  ) : (
                    <p className="text-sm text-fg-subtle">No message included.</p>
                  )}

                  {canAct && (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => onAction(request, 'reject')}
                        disabled={actionsDisabled}
                        className="focus-ring rounded-ui border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-danger hover:text-danger disabled:opacity-60"
                      >
                        {busyAction === 'reject' ? 'Rejecting…' : 'Reject'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAction(request, 'accept')}
                        disabled={actionsDisabled}
                        className="focus-ring rounded-ui bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
                      >
                        {busyAction === 'accept' ? 'Accepting…' : 'Accept'}
                      </button>
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { boardApi, projectsApi } from '../api/endpoints'
import type { BoardPost, JoinRequest, Project } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import ConfirmModal from '../components/ConfirmModal'
import JoinPostPanel from '../components/JoinPostPanel'
import JoinRequestsPanel, { type RequestAction } from '../components/JoinRequestsPanel'
import { BoardPostErrorView, BoardPostSkeleton } from './BoardPostStates'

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

export default function BoardPostPage() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()

  const [post, setPost] = useState<BoardPost | null>(null)
  const [linkedProject, setLinkedProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<{ notFound: boolean; message: string } | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([])
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [requestsError, setRequestsError] = useState<string | null>(null)
  const [requestsReloadToken, setRequestsReloadToken] = useState(0)
  const [busyRequest, setBusyRequest] = useState<{ id: string; action: RequestAction } | null>(
    null,
  )
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const visiblePost = post && post.id === postId ? post : null
  const visiblePostId = visiblePost?.id ?? null
  const isOwner = !authLoading && Boolean(user && visiblePost && user.id === visiblePost.author.id)

  useEffect(() => {
    if (!postId) {
      setPost(null)
      setLoading(false)
      setError({ notFound: true, message: 'No board post was specified.' })
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    boardApi
      .getPost(postId, { signal: controller.signal })
      .then(data => {
        setPost(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setPost(null)
        if (err instanceof ApiError && err.status === 404) {
          setError({
            notFound: true,
            message: 'This post may have been deleted or the link is wrong.',
          })
        } else {
          setError({
            notFound: false,
            message: err instanceof ApiError ? err.detail : 'Could not load this board post.',
          })
        }
        setLoading(false)
      })

    return () => controller.abort()
  }, [postId, reloadToken])

  useEffect(() => {
    const linkedProjectId = visiblePost?.project_id
    if (!linkedProjectId) {
      setLinkedProject(null)
      return
    }

    const controller = new AbortController()
    projectsApi
      .get(linkedProjectId, { signal: controller.signal })
      .then(data => setLinkedProject(data))
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setLinkedProject(null)
      })

    return () => controller.abort()
  }, [visiblePost?.project_id])

  useEffect(() => {
    setJoinRequests([])
    setRequestsError(null)
    setRequestsLoading(false)
    setBusyRequest(null)
    setActionError(null)
    setDeleteOpen(false)
  }, [postId, user?.id])

  useEffect(() => {
    if (!isOwner || !visiblePostId) {
      setJoinRequests([])
      setRequestsLoading(false)
      setRequestsError(null)
      return
    }

    const controller = new AbortController()
    setRequestsLoading(true)
    setRequestsError(null)

    boardApi
      .listJoinRequests(visiblePostId, { signal: controller.signal })
      .then(data => {
        setJoinRequests(data)
        setRequestsLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setRequestsError(
          err instanceof ApiError ? err.detail : 'Could not load join requests.',
        )
        setRequestsLoading(false)
      })

    return () => controller.abort()
  }, [isOwner, visiblePostId, requestsReloadToken])

  if (!visiblePost) {
    if (error) {
      return (
        <BoardPostErrorView
          notFound={error.notFound}
          message={error.message}
          onRetry={() => setReloadToken(token => token + 1)}
        />
      )
    }
    return <BoardPostSkeleton />
  }

  const postDate = formatDate(visiblePost.created_at)
  const open = visiblePost.status === 'open'
  const acceptedRequest = isOwner
    ? joinRequests.find(request => request.status === 'accepted')
    : undefined

  const handleRequestAction = async (request: JoinRequest, action: RequestAction) => {
    if (busyRequest) return
    setBusyRequest({ id: request.id, action })
    setActionError(null)
    try {
      if (action === 'accept') {
        await boardApi.acceptJoinRequest(request.id)
        setReloadToken(token => token + 1)
      } else {
        await boardApi.rejectJoinRequest(request.id)
      }
      setRequestsReloadToken(token => token + 1)
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.detail : `Could not ${action} this request. Try again.`,
      )
    } finally {
      setBusyRequest(null)
    }
  }

  const handleDeletePost = async () => {
    await boardApi.removePost(visiblePost.id)
    navigate('/board')
  }

  return (
    <article aria-busy={loading || undefined} className="flex flex-col gap-section">
      <header className="flex flex-col gap-4 border-b border-border pb-section">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[11px] text-fg-subtle"
        >
          <Link to="/board" className="focus-ring rounded-ui transition-colors hover:text-fg">
            Board
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="min-w-0 max-w-full truncate text-fg-muted">
            {visiblePost.title}
          </span>
        </nav>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-ui border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                  open ? 'border-accent text-accent' : 'border-border text-fg-subtle'
                }`}
              >
                {open ? 'Open' : 'Closed'}
              </span>
              {acceptedRequest && (
                <span className="rounded-ui border border-border px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
                  Accepted @{acceptedRequest.requester.username}
                </span>
              )}
            </div>

            <h1 className="mt-3 break-words text-2xl font-medium tracking-tight text-fg sm:text-3xl">
              {visiblePost.title}
            </h1>
            <p className="mt-2 max-w-2xl whitespace-pre-line break-words text-sm leading-relaxed text-fg-muted">
              {visiblePost.description?.trim() || 'No description was added to this post.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-fg-subtle">
              <Link
                to={`/u/${encodeURIComponent(visiblePost.author.username)}`}
                className="focus-ring inline-flex items-center gap-2 rounded-ui font-mono text-xs text-fg-muted transition-colors hover:text-fg"
              >
                <Avatar user={visiblePost.author} size="sm" />
                @{visiblePost.author.username}
              </Link>
              {postDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{postDate}</span>
                </>
              )}
            </div>
          </div>

          {isOwner && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="focus-ring rounded-ui border border-border px-3 py-2 text-xs text-fg-muted transition-colors hover:border-danger hover:text-danger"
              >
                Delete post
              </button>
            </div>
          )}
        </div>

        {visiblePost.project_id && (
          <Link
            to={`/projects/${encodeURIComponent(visiblePost.project_id)}`}
            className="focus-ring flex flex-wrap items-center gap-x-2 gap-y-1 rounded-ui border border-border bg-surface px-3 py-2 text-xs transition-colors hover:border-border-strong"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-subtle">
              Linked project
            </span>
            <span className="min-w-0 break-words text-sm font-medium text-fg">
              {linkedProject?.name ?? 'View project'}
            </span>
            {linkedProject && (
              <span className="font-mono text-[11px] text-fg-subtle">
                by @{linkedProject.owner.username}
              </span>
            )}
            <span aria-hidden="true" className="ml-auto text-fg-subtle">
              ↗
            </span>
          </Link>
        )}
      </header>

      {authLoading ? (
        <div
          role="status"
          aria-label="Loading join options"
          className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card"
        >
          <div className="h-4 w-36 rounded-ui bg-bg" />
          <div className="h-3 w-full max-w-md rounded-ui bg-bg" />
          <div className="h-8 w-28 rounded-ui bg-bg" />
          <span className="sr-only">Loading join options</span>
        </div>
      ) : isOwner ? (
        <JoinRequestsPanel
          postStatus={visiblePost.status}
          requests={joinRequests}
          loading={requestsLoading}
          loadError={requestsError}
          actionError={actionError}
          busyRequest={busyRequest}
          onRetry={() => setRequestsReloadToken(token => token + 1)}
          onAction={handleRequestAction}
        />
      ) : (
        <JoinPostPanel
          postId={visiblePost.id}
          postStatus={visiblePost.status}
          authorUsername={visiblePost.author.username}
        />
      )}

      {deleteOpen && (
        <ConfirmModal
          title="Delete board post"
          message={
            <>
              Delete <span className="font-mono text-fg">{visiblePost.title}</span>? Its join
              requests will also be removed and this cannot be undone.
            </>
          }
          confirmLabel="Delete post"
          busyLabel="Deleting…"
          onConfirm={handleDeletePost}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </article>
  )
}

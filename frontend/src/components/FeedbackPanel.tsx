import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { commentsApi } from '../api/endpoints'
import type { FeedbackComment } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import ConfirmModal from './ConfirmModal'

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

interface FeedbackPanelProps {
  ownerId: string
  screenshotId: string
  screenshotNumber: number
  totalScreenshots: number
  comments: FeedbackComment[]
  draftPin: { x: number; y: number } | null
  activeCommentId: string | null
  signInRef: RefObject<HTMLButtonElement | null>
  onCancelDraft: () => void
  onFocusComment: (commentId: string) => void
  onActiveCommentChange: (commentId: string | null) => void
  onCommentCreated: (comment: FeedbackComment) => void
  onCommentDeleted: (commentId: string) => void
}

export default function FeedbackPanel({
  ownerId,
  screenshotId,
  screenshotNumber,
  totalScreenshots,
  comments,
  draftPin,
  activeCommentId,
  signInRef,
  onCancelDraft,
  onFocusComment,
  onActiveCommentChange,
  onCommentCreated,
  onCommentDeleted,
}: FeedbackPanelProps) {
  const { user, login } = useAuth()
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [posting, setPosting] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<FeedbackComment | null>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setBody('')
    setError(null)
  }, [screenshotId, user?.id])

  useEffect(() => {
    if (draftPin) composerRef.current?.focus()
  }, [draftPin])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draftPin || !user || posting) return
    const text = body.trim()
    if (!text) {
      setError('Write a short comment first.')
      composerRef.current?.focus()
      return
    }

    const pin = draftPin
    setPosting(true)
    setError(null)
    try {
      const created = await commentsApi.create(screenshotId, {
        x: pin.x,
        y: pin.y,
        body: text,
      })
      onCommentCreated(created)
      onActiveCommentChange(created.id)
      setBody('')
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Could not post this comment. Try again.')
    } finally {
      setPosting(false)
    }
  }

  const handleDelete = async (comment: FeedbackComment) => {
    await commentsApi.remove(comment.id)
    onCommentDeleted(comment.id)
  }

  const handleCancelDraft = () => {
    setBody('')
    setError(null)
    onCancelDraft()
  }

  return (
    <>
      <section aria-label="Pinned feedback" className="rounded-ui border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-fg">Pinned feedback</h3>
            <span className="rounded-ui border border-border px-1.5 py-0.5 font-mono text-[10px] leading-none text-fg-subtle">
              {comments.length}
            </span>
          </div>
          <span className="whitespace-nowrap font-mono text-[10px] text-fg-subtle">
            Screenshot {screenshotNumber} of {totalScreenshots}
          </span>
        </div>

        {draftPin && user && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-2.5 border-b border-border px-4 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="feedback-body"
                className="flex items-center gap-2 text-xs font-medium text-fg"
              >
                <span
                  aria-hidden="true"
                  className="grid size-5 place-items-center rounded-full border border-accent bg-accent font-mono text-[9px] leading-none text-accent-fg"
                >
                  +
                </span>
                New pin
              </label>
              <button
                type="button"
                onClick={handleCancelDraft}
                disabled={posting}
                className="focus-ring rounded-ui text-[11px] text-fg-subtle transition-colors hover:text-fg disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
            <textarea
              id="feedback-body"
              ref={composerRef}
              rows={3}
              maxLength={600}
              value={body}
              onChange={event => {
                setBody(event.target.value)
                setError(null)
              }}
              disabled={posting}
              aria-invalid={Boolean(error)}
              placeholder="What should change here?"
              className={`focus-ring w-full resize-y rounded-ui border bg-bg px-3 py-2 text-sm leading-relaxed text-fg placeholder:text-fg-subtle transition-colors disabled:opacity-60 ${
                error
                  ? 'border-danger'
                  : 'border-border hover:border-border-strong focus:border-border-strong'
              }`}
            />
            {error && (
              <p
                role="alert"
                className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
              >
                {error}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] text-fg-subtle">
                {Math.round(draftPin.x * 100)}%, {Math.round(draftPin.y * 100)}%
              </span>
              <button
                type="submit"
                disabled={posting}
                className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {posting ? 'Posting…' : 'Post pin'}
              </button>
            </div>
          </form>
        )}

        <div className="px-4 py-3">
          {comments.length === 0 ? (
            <div className="flex flex-col gap-1 py-1">
              <p className="text-sm text-fg-muted">No feedback yet</p>
              <p className="text-xs leading-relaxed text-fg-subtle">
                {user
                  ? 'Click or tap the screenshot to pin the first note.'
                  : 'Sign in with GitHub, then click or tap the screenshot to pin the first note.'}
              </p>
            </div>
          ) : (
            <ol className="flex flex-col">
              {comments.map((comment, index) => {
                const active = activeCommentId === comment.id
                const canDelete = Boolean(
                  user && (user.id === comment.author.id || user.id === ownerId),
                )
                const commentDate = formatDate(comment.created_at)
                return (
                  <li
                    key={comment.id}
                    id={`feedback-${comment.id}`}
                    onMouseEnter={() => onActiveCommentChange(comment.id)}
                    onFocus={() => onActiveCommentChange(comment.id)}
                    className={`-mx-2 flex gap-2.5 rounded-ui px-2 py-2.5 transition-colors ${
                      active ? 'bg-bg' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onFocusComment(comment.id)}
                      aria-label={`Highlight pin ${index + 1}`}
                      aria-pressed={active}
                      className={`focus-ring mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border font-mono text-[9px] leading-none transition-colors ${
                        active
                          ? 'border-accent bg-accent text-accent-fg'
                          : 'border-border-strong text-fg-muted hover:border-accent hover:text-accent'
                      }`}
                    >
                      {index + 1}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <Link
                            to={`/u/${encodeURIComponent(comment.author.username)}`}
                            className="focus-ring truncate rounded-ui font-mono text-[11px] text-fg-muted transition-colors hover:text-fg"
                          >
                            @{comment.author.username}
                          </Link>
                          {commentDate && (
                            <time dateTime={comment.created_at} className="text-[11px] text-fg-subtle">
                              {commentDate}
                            </time>
                          )}
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setCommentToDelete(comment)}
                            className="focus-ring shrink-0 rounded-ui px-1.5 py-0.5 text-[11px] text-fg-subtle transition-colors hover:bg-surface-hover hover:text-danger"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg">
                        {comment.body}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        <div className="border-t border-border px-4 py-3">
          {user ? (
            <p className="text-xs leading-relaxed text-fg-subtle">
              {draftPin
                ? 'Post or cancel the new pin above.'
                : 'Click or tap the screenshot to drop a feedback pin.'}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-relaxed text-fg-subtle">
                Sign in with GitHub to pin feedback on this screenshot.
              </p>
              <button
                ref={signInRef}
                type="button"
                onClick={login}
                className="focus-ring shrink-0 rounded-ui bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
              >
                Sign in
              </button>
            </div>
          )}
        </div>
      </section>

      {commentToDelete && (
        <ConfirmModal
          title="Delete feedback"
          message={
            <>
              Delete this pinned comment from{' '}
              <span className="font-mono text-fg">@{commentToDelete.author.username}</span>? This
              cannot be undone.
            </>
          }
          confirmLabel="Delete comment"
          busyLabel="Deleting…"
          onConfirm={() => handleDelete(commentToDelete)}
          onClose={() => setCommentToDelete(null)}
        />
      )}
    </>
  )
}

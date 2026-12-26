import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { boardApi } from '../api/endpoints'
import type { BoardPostStatus } from '../api/types'
import { useAuth } from '../auth/AuthContext'

interface JoinPostPanelProps {
  postId: string
  postStatus: BoardPostStatus
  authorUsername: string
}

export default function JoinPostPanel({
  postId,
  postStatus,
  authorUsername,
}: JoinPostPanelProps) {
  const { user, login } = useAuth()
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    setMessage('')
    setError(null)
    setSubmitting(false)
    setSent(false)
  }, [postId, user?.id])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await boardApi.createJoinRequest(postId, {
        message: message.trim() || undefined,
      })
      setSent(true)
      setMessage('')
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Could not send your request. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="join-heading" className="flex flex-col gap-stack">
      <div className="flex items-center gap-3">
        <h2 id="join-heading" className="text-sm font-medium text-fg">
          Join this co-build
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      {postStatus === 'closed' ? (
        <div className="rounded-ui border border-border bg-surface p-card">
          <p className="text-sm font-medium text-fg">This co-build is closed</p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">
            @{authorUsername} is no longer taking join requests for this post.{' '}
            <Link
              to="/board"
              className="focus-ring rounded-ui text-fg underline decoration-border underline-offset-2 transition-colors hover:decoration-border-strong"
            >
              Browse the board
            </Link>{' '}
            for open posts.
          </p>
        </div>
      ) : !user ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-border bg-surface p-card">
          <div>
            <p className="text-sm font-medium text-fg">Want to build together?</p>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">
              Sign in with GitHub to send a join request to @{authorUsername}.
            </p>
          </div>
          <button
            type="button"
            onClick={login}
            className="focus-ring shrink-0 rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Sign in
          </button>
        </div>
      ) : sent ? (
        <div role="status" className="rounded-ui border border-border bg-surface p-card">
          <p className="text-sm font-medium text-fg">Request sent</p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">
            @{authorUsername} will review your request and accept or reject it from this post.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card"
        >
          <div>
            <p className="text-sm font-medium text-fg">Request to join</p>
            <p className="mt-1 text-xs leading-relaxed text-fg-muted">
              Tell @{authorUsername} what you can help with. The message is optional.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
            >
              {error}
            </p>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">
              Message <span className="font-normal text-fg-subtle">(optional)</span>
            </span>
            <textarea
              rows={3}
              maxLength={600}
              value={message}
              onChange={event => {
                setMessage(event.target.value)
                setError(null)
              }}
              disabled={submitting}
              placeholder="What would you like to work on?"
              className="focus-ring w-full resize-y rounded-ui border border-border bg-bg px-3 py-2 text-sm leading-relaxed text-fg placeholder:text-fg-subtle transition-colors hover:border-border-strong focus:border-border-strong disabled:opacity-60"
            />
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Send join request'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

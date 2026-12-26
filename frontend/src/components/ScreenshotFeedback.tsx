import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { FeedbackComment, Project } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import FeedbackPanel from './FeedbackPanel'
import ScreenshotViewer from './ScreenshotViewer'

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

interface ScreenshotFeedbackProps {
  project: Project
  selectedScreenshotId: string | null
  onSelectScreenshot: (screenshotId: string) => void
  onAddScreenshot: () => void
  onCommentsChange: (
    screenshotId: string,
    updater: (comments: FeedbackComment[]) => FeedbackComment[],
  ) => void
}

export default function ScreenshotFeedback({
  project,
  selectedScreenshotId,
  onSelectScreenshot,
  onAddScreenshot,
  onCommentsChange,
}: ScreenshotFeedbackProps) {
  const { user, loading: authLoading } = useAuth()
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null)
  const [draftPin, setDraftPin] = useState<{ x: number; y: number } | null>(null)
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)
  const signInRef = useRef<HTMLButtonElement>(null)

  const screenshots = project.screenshots ?? []
  const selectedScreenshot =
    screenshots.find(screenshot => screenshot.id === selectedScreenshotId) ??
    screenshots[0] ??
    null
  const selectedId = selectedScreenshot?.id ?? null
  const screenshotIndex = selectedScreenshot
    ? screenshots.findIndex(screenshot => screenshot.id === selectedScreenshot.id)
    : -1
  const comments = [...(selectedScreenshot?.comments ?? [])].sort((a, b) => {
    const left = a.created_at ?? ''
    const right = b.created_at ?? ''
    if (!left && !right) return 0
    if (!left) return 1
    if (!right) return -1
    return left.localeCompare(right)
  })
  const isOwner = !authLoading && user?.id === project.owner.id

  useEffect(() => {
    setActiveCommentId(null)
    setDraftPin(null)
  }, [selectedId])

  useEffect(() => {
    setActiveCommentId(null)
    setDraftPin(null)
  }, [user?.id])

  const focusComment = (commentId: string) => {
    setActiveCommentId(commentId)
    window.requestAnimationFrame(() => {
      document.getElementById(`feedback-${commentId}`)?.scrollIntoView({ block: 'nearest' })
    })
  }

  const handleSurfaceClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!user) {
      signInRef.current?.focus()
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    let x = 0.5
    let y = 0.5
    if (event.detail !== 0 && rect.width > 0 && rect.height > 0) {
      x = clamp((event.clientX - rect.left) / rect.width, 0.02, 0.98)
      y = clamp((event.clientY - rect.top) / rect.height, 0.02, 0.98)
    }

    setActiveCommentId(null)
    setDraftPin({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
    })
  }

  const handleSelectScreenshot = (screenshotId: string) => {
    if (screenshotId === selectedId) return
    onSelectScreenshot(screenshotId)
  }

  const handleCommentCreated = (comment: FeedbackComment) => {
    setDraftPin(null)
    onCommentsChange(comment.screenshot_id, current => [...current, comment])
  }

  const handleCommentDeleted = (commentId: string) => {
    if (!selectedId) return
    onCommentsChange(selectedId, current => current.filter(comment => comment.id !== commentId))
    setActiveCommentId(current => (current === commentId ? null : current))
  }

  return (
    <section aria-labelledby="screenshots-heading" className="flex flex-col gap-stack">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 id="screenshots-heading" className="text-sm font-medium text-fg">
          Screenshots &amp; feedback
        </h2>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
        {isOwner && screenshots.length > 0 && (
          <button
            type="button"
            onClick={onAddScreenshot}
            className="focus-ring shrink-0 rounded-ui border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            Add screenshot
          </button>
        )}
      </div>

      {!selectedScreenshot ? (
        <div className="flex flex-col items-center gap-2 rounded-ui border border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-fg">No screenshots yet</p>
          <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
            {isOwner
              ? 'Add a screenshot URL to start collecting pinned feedback on this project.'
              : `@${project.owner.username} has not added a screenshot yet.`}
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={onAddScreenshot}
              className="focus-ring mt-2 rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              Add screenshot
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-stack">
          <ScreenshotViewer
            projectName={project.name}
            screenshots={screenshots}
            selectedScreenshot={selectedScreenshot}
            screenshotIndex={screenshotIndex}
            comments={comments}
            activeCommentId={activeCommentId}
            draftPin={draftPin}
            imageFailed={failedImageUrl === selectedScreenshot.image_url}
            signedIn={Boolean(user)}
            onSurfaceClick={handleSurfaceClick}
            onImageError={() => setFailedImageUrl(selectedScreenshot.image_url)}
            onPinClick={focusComment}
            onSelectScreenshot={handleSelectScreenshot}
          />
          <FeedbackPanel
            key={selectedScreenshot.id}
            ownerId={project.owner.id}
            screenshotId={selectedScreenshot.id}
            screenshotNumber={screenshotIndex + 1}
            totalScreenshots={screenshots.length}
            comments={comments}
            draftPin={draftPin}
            activeCommentId={activeCommentId}
            signInRef={signInRef}
            onCancelDraft={() => setDraftPin(null)}
            onFocusComment={focusComment}
            onActiveCommentChange={setActiveCommentId}
            onCommentCreated={handleCommentCreated}
            onCommentDeleted={handleCommentDeleted}
          />
        </div>
      )}
    </section>
  )
}

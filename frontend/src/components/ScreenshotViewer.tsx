import { useEffect, useState, type MouseEvent } from 'react'
import type { FeedbackComment, Screenshot } from '../api/types'

interface ScreenshotThumbProps {
  screenshot: Screenshot
  label: number
  active: boolean
  onSelect: () => void
}

function ScreenshotThumb({ screenshot, label, active, onSelect }: ScreenshotThumbProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [screenshot.image_url])

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Show screenshot ${label}`}
      aria-pressed={active}
      className={`focus-ring overflow-hidden rounded-ui border transition-colors ${
        active ? 'border-accent' : 'border-border hover:border-border-strong'
      }`}
    >
      {failed ? (
        <span className="grid aspect-video w-20 place-items-center bg-bg font-mono text-[9px] text-fg-subtle sm:w-24">
          Unavailable
        </span>
      ) : (
        <img
          src={screenshot.image_url}
          alt=""
          onError={() => setFailed(true)}
          className="block aspect-video w-20 object-cover sm:w-24"
        />
      )}
    </button>
  )
}

interface ScreenshotViewerProps {
  projectName: string
  screenshots: Screenshot[]
  selectedScreenshot: Screenshot
  screenshotIndex: number
  comments: FeedbackComment[]
  activeCommentId: string | null
  draftPin: { x: number; y: number } | null
  imageFailed: boolean
  signedIn: boolean
  onSurfaceClick: (event: MouseEvent<HTMLButtonElement>) => void
  onImageError: () => void
  onPinClick: (commentId: string) => void
  onSelectScreenshot: (screenshotId: string) => void
}

export default function ScreenshotViewer({
  projectName,
  screenshots,
  selectedScreenshot,
  screenshotIndex,
  comments,
  activeCommentId,
  draftPin,
  imageFailed,
  signedIn,
  onSurfaceClick,
  onImageError,
  onPinClick,
  onSelectScreenshot,
}: ScreenshotViewerProps) {
  return (
    <div className="flex flex-col gap-3">
      {imageFailed ? (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-ui border border-border bg-surface px-4 text-center">
          <p className="text-sm font-medium text-fg">Screenshot unavailable</p>
          <p className="text-xs text-fg-subtle">The image link could not be loaded.</p>
        </div>
      ) : (
        <div className="relative w-full rounded-ui border border-border bg-bg">
          <img
            key={selectedScreenshot.id}
            src={selectedScreenshot.image_url}
            alt={`${projectName} screenshot ${screenshotIndex + 1}`}
            draggable={false}
            onError={onImageError}
            className="block h-auto w-full select-none rounded-ui"
          />
          <button
            type="button"
            onClick={onSurfaceClick}
            aria-label={
              signedIn
                ? 'Place a feedback pin on this screenshot'
                : 'Sign in to place a feedback pin'
            }
            className="focus-ring absolute inset-0 z-10 cursor-crosshair rounded-ui bg-transparent"
          />
          {comments.map((comment, index) => {
            const active = activeCommentId === comment.id
            return (
              <button
                key={comment.id}
                type="button"
                onClick={() => onPinClick(comment.id)}
                aria-label={`Feedback ${index + 1} by @${comment.author.username}: ${comment.body}`}
                aria-pressed={active}
                style={{ left: `${comment.x * 100}%`, top: `${comment.y * 100}%` }}
                className="group focus-ring absolute z-20 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full sm:size-10"
              >
                <span
                  className={`grid size-6 place-items-center rounded-full border font-mono text-[10px] leading-none transition-colors sm:size-7 ${
                    active
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-border-strong bg-bg text-fg group-hover:border-accent group-hover:text-accent'
                  }`}
                >
                  {index + 1}
                </span>
              </button>
            )
          })}
          {draftPin && (
            <span
              aria-hidden="true"
              style={{ left: `${draftPin.x * 100}%`, top: `${draftPin.y * 100}%` }}
              className="pointer-events-none absolute z-20 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent bg-bg font-mono text-[11px] leading-none text-accent sm:size-7"
            >
              +
            </span>
          )}
        </div>
      )}

      {screenshots.length > 1 && (
        <div role="group" aria-label="Project screenshots" className="flex flex-wrap gap-2">
          {screenshots.map((screenshot, index) => (
            <ScreenshotThumb
              key={screenshot.id}
              screenshot={screenshot}
              label={index + 1}
              active={screenshot.id === selectedScreenshot.id}
              onSelect={() => onSelectScreenshot(screenshot.id)}
            />
          ))}
        </div>
      )}

      <p className="text-xs leading-relaxed text-fg-subtle">
        {signedIn
          ? 'Click or tap the screenshot to drop a feedback pin. Select a pin to jump to its comment.'
          : 'Sign in to pin feedback on this screenshot.'}
      </p>
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import Modal from './Modal'

function isValidScreenshotUrl(value: string): boolean {
  if (value.startsWith('/')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

interface AddScreenshotModalProps {
  onSubmit: (imageUrl: string) => Promise<void>
  onClose: () => void
}

export default function AddScreenshotModal({ onSubmit, onClose }: AddScreenshotModalProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const imageUrl = value.trim()
    if (!imageUrl) {
      setError('Screenshot URL is required.')
      return
    }
    if (!isValidScreenshotUrl(imageUrl)) {
      setError('Enter an http(s) URL or a path starting with /.')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      await onSubmit(imageUrl)
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Could not add screenshot. Try again.')
      setSubmitting(false)
    }
  }

  return (
    <Modal title="Add screenshot" onClose={onClose} className="max-w-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="flex flex-col gap-3 px-card py-card">
          <p className="text-xs leading-relaxed text-fg-subtle">
            Paste a link to the screenshot. A 16:9 image works best for pins.
          </p>
          {error && (
            <p
              role="alert"
              className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
            >
              {error}
            </p>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Image URL</span>
            <input
              data-autofocus
              type="url"
              value={value}
              onChange={event => {
                setValue(event.target.value)
                setError(null)
              }}
              disabled={submitting}
              aria-invalid={Boolean(error)}
              placeholder="https://…/screenshot.png"
              className={`focus-ring w-full rounded-ui border bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors ${
                error
                  ? 'border-danger'
                  : 'border-border hover:border-border-strong focus:border-border-strong'
              }`}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-card py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="focus-ring rounded-ui border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {submitting ? 'Adding…' : 'Add screenshot'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

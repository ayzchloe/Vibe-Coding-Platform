import { useState, type ReactNode } from 'react'
import { ApiError } from '../api/client'
import Modal from './Modal'

interface ConfirmModalProps {
  title: string
  message: ReactNode
  confirmLabel: string
  busyLabel?: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel,
  busyLabel = 'Working…',
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Something went wrong. Try again.')
      setSubmitting(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} className="max-w-sm">
      <div className="flex flex-col gap-4 px-card py-card">
        <div className="text-sm leading-relaxed text-fg-muted">{message}</div>
        {error && (
          <p
            role="alert"
            className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
          >
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            data-autofocus
            className="focus-ring rounded-ui border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={submitting}
            className="focus-ring rounded-ui border border-border-strong px-3 py-1.5 text-xs text-danger transition-colors hover:border-danger disabled:opacity-60"
          >
            {submitting ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}

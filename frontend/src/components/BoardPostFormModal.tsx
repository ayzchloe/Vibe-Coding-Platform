import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import type { BoardPostInput, Project } from '../api/types'
import Modal from './Modal'

interface BoardPostFormModalProps {
  projects: Project[]
  onSubmit: (input: BoardPostInput) => Promise<void>
  onClose: () => void
}

const fieldClass =
  'focus-ring w-full rounded-ui border border-border bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-border-strong focus:border-border-strong disabled:opacity-60'

export default function BoardPostFormModal({
  projects,
  onSubmit,
  onClose,
}: BoardPostFormModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectId, setProjectId] = useState('')
  const [errors, setErrors] = useState<{ title?: string; form?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextTitle = title.trim()
    if (!nextTitle) {
      setErrors({ title: 'Title is required.' })
      return
    }

    const input: BoardPostInput = {
      title: nextTitle,
      description: description.trim() || undefined,
      project_id: projectId || null,
    }

    setErrors({})
    setSubmitting(true)
    try {
      await onSubmit(input)
      onClose()
    } catch (err) {
      setErrors({
        form: err instanceof ApiError ? err.detail : 'Could not publish this post. Try again.',
      })
      setSubmitting(false)
    }
  }

  return (
    <Modal title="New board post" onClose={onClose} className="max-w-lg">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="flex flex-col gap-4 px-card py-card">
          <p className="text-xs leading-relaxed text-fg-subtle">
            Share what you are building and the kind of co-builder you are looking for.
          </p>

          {errors.form && (
            <p
              role="alert"
              className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
            >
              {errors.form}
            </p>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Title</span>
            <input
              data-autofocus
              type="text"
              value={title}
              onChange={event => {
                setTitle(event.target.value)
                setErrors({})
              }}
              disabled={submitting}
              aria-invalid={Boolean(errors.title)}
              placeholder="Pair on export pipelines"
              className={`${fieldClass} ${errors.title ? 'border-danger' : ''}`}
            />
            {errors.title && <span className="text-xs text-danger">{errors.title}</span>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Description</span>
            <textarea
              rows={4}
              value={description}
              onChange={event => setDescription(event.target.value)}
              disabled={submitting}
              placeholder="What are you working on, and what would you like help with?"
              className={`${fieldClass} resize-y leading-relaxed`}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">
              Linked project <span className="font-normal text-fg-subtle">(optional)</span>
            </span>
            <select
              value={projectId}
              onChange={event => setProjectId(event.target.value)}
              disabled={submitting}
              className={fieldClass}
            >
              <option value="">No linked project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            {projects.length === 0 && (
              <span className="text-xs text-fg-subtle">
                You do not have any projects to link yet.
              </span>
            )}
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
            {submitting ? 'Publishing…' : 'Publish post'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

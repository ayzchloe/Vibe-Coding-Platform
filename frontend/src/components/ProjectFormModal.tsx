import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import type { Project, ProjectInput } from '../api/types'
import Modal from './Modal'

type Mode = 'create' | 'edit' | 'fork'

interface ProjectFormModalProps {
  mode: Mode
  project?: Project
  forkSource?: Project
  onSubmit: (input: ProjectInput) => Promise<void>
  onClose: () => void
}

interface FormValues {
  name: string
  description: string
  demoUrl: string
  repoUrl: string
  prompts: string
  tools: string
}

type FieldErrors = Partial<Record<'name' | 'demoUrl' | 'repoUrl' | 'form', string>>

function initialValues(mode: Mode, project?: Project, forkSource?: Project): FormValues {
  if (mode === 'edit' && project) {
    return {
      name: project.name,
      description: project.description ?? '',
      demoUrl: project.demo_url ?? '',
      repoUrl: project.repo_url ?? '',
      prompts: (project.key_prompts ?? []).join('\n'),
      tools: (project.ai_tools ?? []).join(', '),
    }
  }
  if (mode === 'fork' && forkSource) {
    return {
      name: `${forkSource.name} (fork)`,
      description: forkSource.description ?? '',
      demoUrl: '',
      repoUrl: '',
      prompts: (forkSource.key_prompts ?? []).join('\n'),
      tools: (forkSource.ai_tools ?? []).join(', '),
    }
  }
  return {
    name: '',
    description: '',
    demoUrl: '',
    repoUrl: '',
    prompts: '',
    tools: '',
  }
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean)
}

function parseTools(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/[\n,]/)
        .map(item => item.trim())
        .filter(Boolean),
    ),
  )
}

const fieldClass = (invalid = false) =>
  [
    'focus-ring w-full rounded-ui border bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors',
    invalid
      ? 'border-danger'
      : 'border-border hover:border-border-strong focus:border-border-strong',
  ].join(' ')

export default function ProjectFormModal({
  mode,
  project,
  forkSource,
  onSubmit,
  onClose,
}: ProjectFormModalProps) {
  const [values, setValues] = useState<FormValues>(() =>
    initialValues(mode, project, forkSource),
  )
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const title = mode === 'create' ? 'New project' : mode === 'edit' ? 'Edit project' : 'Fork project'
  const submitLabel =
    mode === 'create' ? 'Create project' : mode === 'edit' ? 'Save changes' : 'Create fork'
  const busyLabel = mode === 'fork' ? 'Forking…' : 'Saving…'

  const setField = (field: keyof FormValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }))
    setErrors({})
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    const name = values.name.trim()
    const demoUrl = values.demoUrl.trim()
    const repoUrl = values.repoUrl.trim()

    if (!name) nextErrors.name = 'Name is required.'
    if (demoUrl && !isHttpUrl(demoUrl)) nextErrors.demoUrl = 'Enter a full http(s) URL.'
    if (repoUrl && !isHttpUrl(repoUrl)) nextErrors.repoUrl = 'Enter a full http(s) URL.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const input: ProjectInput = {
      name,
      description: values.description.trim() || undefined,
      demo_url: demoUrl || undefined,
      repo_url: repoUrl || undefined,
      key_prompts: parseLines(values.prompts),
      ai_tools: parseTools(values.tools),
    }

    setSubmitting(true)
    try {
      await onSubmit(input)
      onClose()
    } catch (error) {
      setErrors({
        form: error instanceof ApiError ? error.detail : 'Something went wrong. Try again.',
      })
      setSubmitting(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} className="max-w-lg">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="flex flex-col gap-4 px-card py-card">
          {mode === 'fork' && forkSource && (
            <p className="rounded-ui border border-border bg-bg px-3 py-2.5 text-xs leading-relaxed text-fg-muted">
              Forking <span className="font-mono text-fg">{forkSource.name}</span> by{' '}
              <span className="font-mono text-fg">@{forkSource.owner.username}</span>. Credit
              stays visible on the fork.
            </p>
          )}

          {errors.form && (
            <p
              role="alert"
              className="rounded-ui border border-border bg-bg px-3 py-2 text-xs text-danger"
            >
              {errors.form}
            </p>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Name</span>
            <input
              data-autofocus
              type="text"
              value={values.name}
              onChange={event => setField('name', event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.name)}
              placeholder="Project name"
              className={fieldClass(Boolean(errors.name))}
            />
            {errors.name && <span className="text-xs text-danger">{errors.name}</span>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Description</span>
            <textarea
              rows={2}
              value={values.description}
              onChange={event => setField('description', event.target.value)}
              disabled={submitting}
              placeholder="What does it do?"
              className={`${fieldClass()} resize-y`}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fg-muted">Demo URL</span>
              <input
                type="url"
                value={values.demoUrl}
                onChange={event => setField('demoUrl', event.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(errors.demoUrl)}
                placeholder="https://…"
                className={fieldClass(Boolean(errors.demoUrl))}
              />
              {errors.demoUrl && <span className="text-xs text-danger">{errors.demoUrl}</span>}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-fg-muted">Repo URL</span>
              <input
                type="url"
                value={values.repoUrl}
                onChange={event => setField('repoUrl', event.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(errors.repoUrl)}
                placeholder="https://github.com/…"
                className={fieldClass(Boolean(errors.repoUrl))}
              />
              {errors.repoUrl && <span className="text-xs text-danger">{errors.repoUrl}</span>}
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">AI tools</span>
            <input
              type="text"
              value={values.tools}
              onChange={event => setField('tools', event.target.value)}
              disabled={submitting}
              placeholder="Claude, Cursor, GPT-4o"
              className={`${fieldClass()} font-mono text-xs`}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">Key prompts</span>
            <textarea
              rows={3}
              value={values.prompts}
              onChange={event => setField('prompts', event.target.value)}
              disabled={submitting}
              placeholder="One prompt per line"
              className={`${fieldClass()} resize-y font-mono text-xs leading-relaxed`}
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
            {submitting ? busyLabel : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  )
}

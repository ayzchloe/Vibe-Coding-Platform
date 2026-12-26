import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { projectsApi, usersApi } from '../api/endpoints'
import type { ProfileResponse, Project, ProjectInput } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import Avatar from '../components/Avatar'
import ConfirmModal from '../components/ConfirmModal'
import ProjectCard from '../components/ProjectCard'
import ProjectFormModal from '../components/ProjectFormModal'

type FormState =
  | { mode: 'create' }
  | { mode: 'edit'; project: Project }
  | { mode: 'fork'; project: Project }

function formatJoined(value?: string): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(date)
}

function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading profile" className="flex flex-col gap-section">
      <div className="flex items-center gap-4 border-b border-border pb-section">
        <div className="size-12 rounded-ui border border-border bg-surface" />
        <div className="flex flex-col gap-2.5">
          <div className="h-3 w-16 rounded-ui bg-surface" />
          <div className="h-5 w-36 rounded-ui bg-surface" />
          <div className="h-3 w-44 rounded-ui bg-surface" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {[0, 1].map(item => (
          <div
            key={item}
            className="overflow-hidden rounded-ui border border-border bg-surface"
          >
            <div className="aspect-video border-b border-border bg-bg" />
            <div className="flex flex-col gap-3 p-card">
              <div className="h-4 w-32 rounded-ui bg-bg" />
              <div className="h-3 w-4/5 rounded-ui bg-bg" />
              <div className="h-3 w-24 rounded-ui bg-bg" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading profile</span>
    </div>
  )
}

interface ProfileErrorProps {
  notFound: boolean
  message: string
  username: string
  onRetry: () => void
}

function ProfileErrorView({ notFound, message, username, onRetry }: ProfileErrorProps) {
  return (
    <section className="flex max-w-xl flex-col gap-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
        {notFound ? '404' : 'Error'}
      </p>
      <h1 className="text-2xl font-medium tracking-tight text-fg">
        {notFound ? 'Profile not found' : 'Could not load profile'}
      </h1>
      <p className="text-sm leading-relaxed text-fg-muted">{message}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {!notFound && (
          <button
            type="button"
            onClick={onRetry}
            className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Try again
          </button>
        )}
        <Link
          to="/board"
          className="focus-ring rounded-ui text-sm text-fg-muted transition-colors hover:text-fg"
        >
          Back to Board
        </Link>
        {notFound && username !== 'maya' && (
          <Link
            to="/u/maya"
            className="focus-ring rounded-ui text-sm text-fg-muted transition-colors hover:text-fg"
          >
            Open @maya
          </Link>
        )}
      </div>
    </section>
  )
}

export default function ProfilePage() {
  const { username: rawUsername } = useParams<{ username: string }>()
  const username = rawUsername ?? ''
  const navigate = useNavigate()
  const { user, loading: authLoading, login } = useAuth()

  const [profile, setProfile] = useState<ProfileResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<{ notFound: boolean; message: string } | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [formState, setFormState] = useState<FormState | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!username) {
      setLoading(false)
      setError({ notFound: true, message: 'No builder was specified for this profile.' })
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    usersApi
      .getProfile(username, { signal: controller.signal })
      .then(data => {
        setProfile(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setProfile(null)
        if (err instanceof ApiError && err.status === 404) {
          setError({ notFound: true, message: `No builder found for @${username}.` })
        } else {
          setError({
            notFound: false,
            message: err instanceof ApiError ? err.detail : 'Could not load this profile.',
          })
        }
        setLoading(false)
      })

    return () => controller.abort()
  }, [username, reloadToken])

  const visibleProfile = profile && profile.user.username === username ? profile : null

  if (!visibleProfile) {
    if (error) {
      return (
        <ProfileErrorView
          notFound={error.notFound}
          message={error.message}
          username={username}
          onRetry={() => setReloadToken(token => token + 1)}
        />
      )
    }
    return <ProfileSkeleton />
  }

  const projects = visibleProfile.projects
  const isOwner = !authLoading && user?.id === visibleProfile.user.id
  const joinedLabel = formatJoined(visibleProfile.user.created_at)

  const handleFormSubmit = async (input: ProjectInput) => {
    if (!formState) return
    if (formState.mode === 'create') {
      await projectsApi.create(input)
      setReloadToken(token => token + 1)
      return
    }
    if (formState.mode === 'edit') {
      await projectsApi.update(formState.project.id, input)
      setReloadToken(token => token + 1)
      return
    }
    await projectsApi.fork(formState.project.id, input)
    if (user && user.username !== username) {
      navigate(`/u/${encodeURIComponent(user.username)}`)
    } else {
      setReloadToken(token => token + 1)
    }
  }

  const handleDelete = async (project: Project) => {
    await projectsApi.remove(project.id)
    setReloadToken(token => token + 1)
  }

  const handleForkClick = (project: Project) => {
    if (!user) {
      setNotice('Sign in with GitHub to fork projects.')
      return
    }
    setNotice(null)
    setFormState({ mode: 'fork', project })
  }

  const formKey =
    formState && formState.mode !== 'create'
      ? `${formState.mode}-${formState.project.id}`
      : 'create'

  return (
    <div aria-busy={loading || undefined} className="flex flex-col gap-section">
      <header className="flex flex-col gap-5 border-b border-border pb-section sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar user={visibleProfile.user} size="lg" />
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
              Builder profile
            </p>
            <h1 className="mt-1.5 truncate font-mono text-xl font-medium tracking-tight text-fg sm:text-2xl">
              @{visibleProfile.user.username}
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
              <span>{projects.length === 1 ? '1 project' : `${projects.length} projects`}</span>
              {joinedLabel && <span>Joined {joinedLabel}</span>}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="focus-ring inline-flex shrink-0 items-center justify-center rounded-ui bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            New project
          </button>
        )}
      </header>

      {notice && !user && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-border bg-surface px-4 py-3 text-sm text-fg-muted"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={login}
            className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Sign in
          </button>
        </div>
      )}

      <section aria-labelledby="projects-heading" className="flex flex-col gap-stack">
        <div className="flex items-center gap-3">
          <h2 id="projects-heading" className="text-sm font-medium text-fg">
            Projects
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-ui border border-border bg-surface px-6 py-12 text-center">
            <p className="text-sm font-medium text-fg">No projects yet</p>
            <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
              {isOwner
                ? 'Add a project to show what you are building, the prompts that shaped it and the tools you used.'
                : `@${visibleProfile.user.username} has not published a project yet.`}
            </p>
            {isOwner && (
              <button
                type="button"
                onClick={() => setFormState({ mode: 'create' })}
                className="focus-ring mt-2 rounded-ui border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
              >
                New project
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {projects.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                currentUser={user}
                onEdit={target => {
                  setNotice(null)
                  setFormState({ mode: 'edit', project: target })
                }}
                onDelete={target => {
                  setNotice(null)
                  setDeleteTarget(target)
                }}
                onFork={handleForkClick}
              />
            ))}
          </div>
        )}
      </section>

      {formState && (
        <ProjectFormModal
          key={formKey}
          mode={formState.mode}
          project={formState.mode === 'edit' ? formState.project : undefined}
          forkSource={formState.mode === 'fork' ? formState.project : undefined}
          onSubmit={handleFormSubmit}
          onClose={() => setFormState(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete project"
          message={
            <>
              Delete <span className="font-mono text-fg">{deleteTarget.name}</span>? This removes
              its screenshots and feedback and cannot be undone.
            </>
          }
          confirmLabel="Delete project"
          busyLabel="Deleting…"
          onConfirm={() => handleDelete(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}

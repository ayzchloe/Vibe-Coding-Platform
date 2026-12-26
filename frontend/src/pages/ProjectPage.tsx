import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { projectsApi } from '../api/endpoints'
import type { FeedbackComment, Project, ProjectInput } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import AddScreenshotModal from '../components/AddScreenshotModal'
import ConfirmModal from '../components/ConfirmModal'
import ProjectFormModal from '../components/ProjectFormModal'
import ProjectHeader from '../components/ProjectHeader'
import ScreenshotFeedback from '../components/ScreenshotFeedback'
import { ProjectErrorView, ProjectSkeleton } from './ProjectPageStates'

type ProjectModalState = { mode: 'edit' } | { mode: 'fork' } | null

export default function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { user, loading: authLoading, login } = useAuth()

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<{ notFound: boolean; message: string } | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [selectedScreenshotId, setSelectedScreenshotId] = useState<string | null>(null)

  const [modalState, setModalState] = useState<ProjectModalState>(null)
  const [addScreenshotOpen, setAddScreenshotOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!projectId) {
      setProject(null)
      setLoading(false)
      setError({ notFound: true, message: 'No project was specified.' })
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    projectsApi
      .get(projectId, { signal: controller.signal })
      .then(data => {
        setProject(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setProject(null)
        if (err instanceof ApiError && err.status === 404) {
          setError({
            notFound: true,
            message: 'This project may have been deleted or the link is wrong.',
          })
        } else {
          setError({
            notFound: false,
            message: err instanceof ApiError ? err.detail : 'Could not load this project.',
          })
        }
        setLoading(false)
      })

    return () => controller.abort()
  }, [projectId, reloadToken])

  useEffect(() => {
    setSelectedScreenshotId(null)
    setModalState(null)
    setAddScreenshotOpen(false)
    setDeleteOpen(false)
    setNotice(null)
  }, [projectId])

  const visibleProject = project && project.id === projectId ? project : null

  if (!visibleProject) {
    if (error) {
      return (
        <ProjectErrorView
          notFound={error.notFound}
          message={error.message}
          onRetry={() => setReloadToken(token => token + 1)}
        />
      )
    }
    return <ProjectSkeleton />
  }

  const prompts = visibleProject.key_prompts ?? []
  const isOwner = !authLoading && user?.id === visibleProject.owner.id

  const handleCommentsChange = (
    screenshotId: string,
    updater: (comments: FeedbackComment[]) => FeedbackComment[],
  ) => {
    setProject(current => {
      if (!current) return current
      return {
        ...current,
        screenshots: current.screenshots?.map(screenshot =>
          screenshot.id === screenshotId
            ? { ...screenshot, comments: updater(screenshot.comments ?? []) }
            : screenshot,
        ),
      }
    })
  }

  const handleAddScreenshot = async (imageUrl: string) => {
    const created = await projectsApi.addScreenshot(visibleProject.id, imageUrl)
    setProject(current => {
      if (!current) return current
      return {
        ...current,
        screenshots: [...(current.screenshots ?? []), created],
      }
    })
    setSelectedScreenshotId(created.id)
  }

  const handleForkClick = () => {
    if (!user) {
      setNotice('Sign in with GitHub to fork projects.')
      return
    }
    setNotice(null)
    setModalState({ mode: 'fork' })
  }

  const handleFormSubmit = async (input: ProjectInput) => {
    if (modalState?.mode === 'edit') {
      await projectsApi.update(visibleProject.id, input)
      setReloadToken(token => token + 1)
      return
    }
    if (modalState?.mode === 'fork') {
      const forked = await projectsApi.fork(visibleProject.id, input)
      navigate(`/projects/${encodeURIComponent(forked.id)}`)
    }
  }

  const handleDeleteProject = async () => {
    await projectsApi.remove(visibleProject.id)
    navigate(`/u/${encodeURIComponent(visibleProject.owner.username)}`)
  }

  return (
    <article aria-busy={loading || undefined} className="flex flex-col gap-section">
      <ProjectHeader
        project={visibleProject}
        isOwner={isOwner}
        onFork={handleForkClick}
        onEdit={() => {
          setNotice(null)
          setModalState({ mode: 'edit' })
        }}
        onDelete={() => {
          setNotice(null)
          setDeleteOpen(true)
        }}
      />

      <div className="flex flex-col gap-section">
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

        <ScreenshotFeedback
          project={visibleProject}
          selectedScreenshotId={selectedScreenshotId}
          onSelectScreenshot={setSelectedScreenshotId}
          onAddScreenshot={() => setAddScreenshotOpen(true)}
          onCommentsChange={handleCommentsChange}
        />

        {prompts.length > 0 && (
          <section aria-labelledby="prompts-heading" className="flex flex-col gap-stack">
            <div className="flex items-center gap-3">
              <h2 id="prompts-heading" className="text-sm font-medium text-fg">
                Key prompts
              </h2>
              <span aria-hidden="true" className="h-px flex-1 bg-border" />
            </div>
            <ol className="flex flex-col gap-2.5 rounded-ui border border-border bg-surface p-card font-mono text-xs leading-relaxed text-fg-muted">
              {prompts.map((prompt, index) => (
                <li key={`${index}-${prompt}`} className="flex gap-3">
                  <span aria-hidden="true" className="shrink-0 text-fg-subtle">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 break-words">{prompt}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {modalState && (
        <ProjectFormModal
          key={`${modalState.mode}-${visibleProject.id}`}
          mode={modalState.mode}
          project={modalState.mode === 'edit' ? visibleProject : undefined}
          forkSource={modalState.mode === 'fork' ? visibleProject : undefined}
          onSubmit={handleFormSubmit}
          onClose={() => setModalState(null)}
        />
      )}

      {addScreenshotOpen && (
        <AddScreenshotModal
          onSubmit={handleAddScreenshot}
          onClose={() => setAddScreenshotOpen(false)}
        />
      )}

      {deleteOpen && (
        <ConfirmModal
          title="Delete project"
          message={
            <>
              Delete <span className="font-mono text-fg">{visibleProject.name}</span>? This removes
              its screenshots and feedback and cannot be undone.
            </>
          }
          confirmLabel="Delete project"
          busyLabel="Deleting…"
          onConfirm={handleDeleteProject}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </article>
  )
}

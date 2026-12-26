import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { boardApi, projectsApi } from '../api/endpoints'
import type { BoardPost, BoardPostInput, Project } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import BoardPostCard from '../components/BoardPostCard'
import BoardPostFormModal from '../components/BoardPostFormModal'

function BoardSkeleton() {
  return (
    <div role="status" aria-label="Loading board posts" className="flex flex-col gap-3">
      {[0, 1, 2].map(item => (
        <div key={item} className="flex flex-col gap-3 rounded-ui border border-border bg-surface p-card">
          <div className="flex items-center justify-between gap-3">
            <div className="h-4 w-52 max-w-full rounded-ui bg-bg" />
            <div className="h-5 w-14 rounded-ui bg-bg" />
          </div>
          <div className="h-3 w-full rounded-ui bg-bg" />
          <div className="h-3 w-2/3 rounded-ui bg-bg" />
          <div className="flex items-center gap-2 border-t border-border pt-3">
            <div className="size-6 rounded-ui bg-bg" />
            <div className="h-3 w-32 rounded-ui bg-bg" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading board posts</span>
    </div>
  )
}

export default function BoardPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading, login } = useAuth()

  const [posts, setPosts] = useState<BoardPost[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const projectsPromise = projectsApi
      .list({ signal: controller.signal })
      .catch(() => [] as Project[])

    Promise.all([
      boardApi.listPosts({ signal: controller.signal }),
      projectsPromise,
    ])
      .then(([postData, projectData]) => {
        setPosts(postData)
        setProjects(projectData)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setError(err instanceof ApiError ? err.detail : 'Could not load board posts.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadToken])

  const projectNames = new Map(projects.map(project => [project.id, project.name]))
  const myProjects = user ? projects.filter(project => project.owner.id === user.id) : []

  const handleNewPost = () => {
    if (authLoading) return
    if (!user) {
      setNotice('Sign in with GitHub to post to the board.')
      return
    }
    setNotice(null)
    setFormOpen(true)
  }

  const handleCreatePost = async (input: BoardPostInput) => {
    const created = await boardApi.createPost(input)
    navigate(`/board/${encodeURIComponent(created.id)}`)
  }

  return (
    <article aria-busy={loading || undefined} className="flex flex-col gap-section">
      <header className="flex flex-col gap-5 border-b border-border pb-section sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
            Co-build
          </p>
          <h1 className="mt-1.5 text-2xl font-medium tracking-tight text-fg sm:text-3xl">
            Board
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg-muted">
            Share what you are building or find a builder for your next project.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewPost}
          disabled={authLoading}
          className="focus-ring inline-flex shrink-0 items-center justify-center rounded-ui bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          New post
        </button>
      </header>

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

        <section aria-labelledby="posts-heading" className="flex flex-col gap-stack">
          <div className="flex items-center gap-3">
            <h2 id="posts-heading" className="text-sm font-medium text-fg">
              Posts
            </h2>
            {!loading && !error && (
              <span className="rounded-ui border border-border px-1.5 py-0.5 font-mono text-[10px] leading-none text-fg-subtle">
                {posts.length}
              </span>
            )}
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </div>

          {loading ? (
            <BoardSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-ui border border-border bg-surface p-card"
            >
              <div>
                <p className="text-sm font-medium text-fg">Could not load posts</p>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => setReloadToken(token => token + 1)}
                className="focus-ring rounded-ui bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
              >
                Try again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-ui border border-border bg-surface px-6 py-12 text-center">
              <p className="text-sm font-medium text-fg">No co-build posts yet</p>
              <p className="max-w-md text-sm leading-relaxed text-fg-muted">
                Be the first to share what you are building and the kind of collaborator you are
                looking for.
              </p>
              <button
                type="button"
                onClick={handleNewPost}
                disabled={authLoading}
                className="focus-ring mt-2 rounded-ui border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-60"
              >
                Write the first post
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {posts.map(post => (
                <BoardPostCard
                  key={post.id}
                  post={post}
                  projectName={post.project_id ? projectNames.get(post.project_id) : undefined}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {formOpen && (
        <BoardPostFormModal
          projects={myProjects}
          onSubmit={handleCreatePost}
          onClose={() => setFormOpen(false)}
        />
      )}
    </article>
  )
}

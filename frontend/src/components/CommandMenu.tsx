import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { boardApi, projectsApi } from '../api/endpoints'
import type { BoardPost, Project } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { USE_MOCKS } from '../lib/mockMode'
import { MOCK_ACCOUNTS } from '../lib/mockSession'
import Modal from './Modal'

interface CommandItem {
  id: string
  group: string
  label: string
  hint?: string
  keywords?: string
  onSelect: () => void
}

interface CommandMenuProps {
  onClose: () => void
}

export default function CommandMenu({ onClose }: CommandMenuProps) {
  const navigate = useNavigate()
  const { user, loading: authLoading, login, logout, switchMockUser } = useAuth()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [posts, setPosts] = useState<BoardPost[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const listboxId = useId()
  const groupIdPrefix = useId()

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError(null)

    Promise.allSettled([
      boardApi.listPosts({ signal: controller.signal }),
      projectsApi.list({ signal: controller.signal }),
    ]).then(([postsResult, projectsResult]) => {
      if (controller.signal.aborted) return
      if (postsResult.status === 'fulfilled') setPosts(postsResult.value)
      if (projectsResult.status === 'fulfilled') setProjects(projectsResult.value)
      if (postsResult.status === 'rejected' || projectsResult.status === 'rejected') {
        setLoadError('Some results could not be loaded.')
      }
      setLoading(false)
    })

    return () => controller.abort()
  }, [reloadKey])

  const profilePath = user ? `/u/${encodeURIComponent(user.username)}` : '/u/maya'
  const commands: CommandItem[] = [
    {
      id: 'page-board',
      group: 'Pages',
      label: 'Go to Board',
      hint: 'Posts and join requests',
      keywords: 'board home co-build join requests posts',
      onSelect: () => navigate('/board'),
    },
    {
      id: 'page-profile',
      group: 'Pages',
      label: user ? 'Open your profile' : 'Open builder profile',
      hint: user ? `@${user.username}` : '@maya',
      keywords: `profile builder ${user?.username ?? 'maya'}`,
      onSelect: () => navigate(profilePath),
    },
    ...posts.map<CommandItem>(post => ({
      id: `post-${post.id}`,
      group: 'Board posts',
      label: post.title,
      hint: `@${post.author.username}`,
      keywords: `${post.title} ${post.description ?? ''} @${post.author.username} ${post.status}`,
      onSelect: () => navigate(`/board/${encodeURIComponent(post.id)}`),
    })),
    ...projects.map<CommandItem>(project => ({
      id: `project-${project.id}`,
      group: 'Projects',
      label: project.name,
      hint: `@${project.owner.username}`,
      keywords: `${project.name} ${project.description ?? ''} @${project.owner.username} ${(project.ai_tools ?? []).join(' ')}`,
      onSelect: () => navigate(`/projects/${encodeURIComponent(project.id)}`),
    })),
    ...Array.from(
      projects
        .reduce((builders, project) => {
          const existing = builders.get(project.owner.username)
          if (existing) existing.count += 1
          else builders.set(project.owner.username, { username: project.owner.username, count: 1 })
          return builders
        }, new Map<string, { username: string; count: number }>())
        .values(),
    ).map<CommandItem>(builder => ({
      id: `builder-${builder.username}`,
      group: 'Builders',
      label: `@${builder.username}`,
      hint: builder.count === 1 ? '1 project' : `${builder.count} projects`,
      keywords: `builder ${builder.username} profile`,
      onSelect: () => navigate(`/u/${encodeURIComponent(builder.username)}`),
    })),
  ]

  if (user) {
    commands.push({
      id: 'account-signout',
      group: 'Account',
      label: 'Sign out',
      hint: `@${user.username}`,
      keywords: 'sign out logout account',
      onSelect: () => {
        void logout()
      },
    })
  } else if (!authLoading) {
    commands.push({
      id: 'account-signin',
      group: 'Account',
      label: 'Sign in with GitHub',
      keywords: 'sign in login github account',
      onSelect: login,
    })
  }

  if (USE_MOCKS) {
    MOCK_ACCOUNTS.forEach(account => {
      if (user?.id === account.id) return
      commands.push({
        id: `mock-${account.id}`,
        group: 'Account',
        label: `Switch to @${account.username}`,
        hint: user ? 'Mock session' : 'Mock sign in',
        keywords: `switch mock sign in ${account.username} account`,
        onSelect: () => {
          void switchMockUser(account.id)
        },
      })
    })
  }

  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const filtered =
    tokens.length === 0
      ? commands
      : commands.filter(command => {
          const haystack =
            `${command.group} ${command.label} ${command.hint ?? ''} ${command.keywords ?? ''}`.toLowerCase()
          return tokens.every(token => haystack.includes(token))
        })

  const safeActiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1)
  const activeCommand = safeActiveIndex >= 0 ? filtered[safeActiveIndex] : null
  const activeOptionId = activeCommand ? `${listboxId}-option-${activeCommand.id}` : undefined

  const groups: { group: string; entries: { command: CommandItem; index: number }[] }[] = []
  filtered.forEach((command, index) => {
    const last = groups[groups.length - 1]
    if (last && last.group === command.group) last.entries.push({ command, index })
    else groups.push({ group: command.group, entries: [{ command, index }] })
  })

  useEffect(() => {
    if (!activeOptionId) return
    document.getElementById(activeOptionId)?.scrollIntoView({ block: 'nearest' })
  }, [activeOptionId])

  const runCommand = (command: CommandItem) => {
    onClose()
    command.onSelect()
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filtered.length === 0) return
      setActiveIndex(current => {
        const safe = Math.min(current, filtered.length - 1)
        return safe >= filtered.length - 1 ? 0 : safe + 1
      })
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filtered.length === 0) return
      setActiveIndex(current => {
        const safe = Math.min(current, filtered.length - 1)
        return safe <= 0 ? filtered.length - 1 : safe - 1
      })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (activeCommand) runCommand(activeCommand)
    }
  }

  return (
    <Modal title="Command menu" onClose={onClose} className="max-w-lg overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 transition-colors focus-within:border-border-strong">
        <span aria-hidden="true" className="font-mono text-sm leading-none text-accent">
          &gt;
        </span>
        <input
          data-autofocus
          type="text"
          role="combobox"
          aria-label="Search commands"
          aria-expanded="true"
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          spellCheck={false}
          placeholder="Search pages, posts, projects…"
          value={query}
          onChange={event => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleInputKeyDown}
          className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle"
        />
      </div>

      {loading && (
        <p role="status" className="border-b border-border px-4 py-2 text-xs text-fg-subtle">
          Loading posts and projects…
        </p>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 text-xs text-danger"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setReloadKey(key => key + 1)}
            className="focus-ring rounded-ui border border-border px-2 py-0.5 text-[11px] text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            Retry
          </button>
        </div>
      )}

      <div
        id={listboxId}
        role="listbox"
        aria-label="Commands"
        className="max-h-[55vh] overflow-y-auto p-2"
      >
        {groups.map(({ group, entries }) => {
          const groupId = `${groupIdPrefix}-${group.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
          return (
            <div key={group} role="group" aria-labelledby={groupId} className="py-1">
              <div
                id={groupId}
                className="px-2 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-subtle"
              >
                {group}
              </div>
              <div className="flex flex-col gap-0.5">
                {entries.map(({ command, index }) => {
                  const active = command.id === activeCommand?.id
                  return (
                    <button
                      key={command.id}
                      id={`${listboxId}-option-${command.id}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      tabIndex={-1}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => runCommand(command)}
                      className={`focus-ring flex w-full items-center justify-between gap-3 rounded-ui border px-2.5 py-1.5 text-left transition-colors ${
                        active
                          ? 'border-border bg-bg text-fg'
                          : 'border-transparent text-fg-muted hover:bg-bg hover:text-fg'
                      }`}
                    >
                      <span className="min-w-0 truncate text-sm">{command.label}</span>
                      {command.hint && (
                        <span className="shrink-0 font-mono text-[10px] text-fg-subtle">
                          {command.hint}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && !loading && (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-fg-muted">
              No matches for <span className="font-mono text-fg">“{query.trim()}”</span>
            </p>
            <p className="mt-1 text-xs text-fg-subtle">
              Try a page, project, post or builder name.
            </p>
          </div>
        )}
      </div>

      <div className="hidden items-center gap-4 border-t border-border px-4 py-2.5 font-mono text-[10px] text-fg-subtle sm:flex">
        <span>
          <kbd className="text-fg-muted">↑↓</kbd> navigate
        </span>
        <span>
          <kbd className="text-fg-muted">enter</kbd> open
        </span>
        <span>
          <kbd className="text-fg-muted">esc</kbd> close
        </span>
      </div>
    </Modal>
  )
}

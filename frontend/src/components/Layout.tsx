import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { USE_MOCKS } from '../lib/mockMode'
import { MOCK_ACCOUNTS } from '../lib/mockSession'
import Avatar from './Avatar'
import CommandMenu from './CommandMenu'

function SearchIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" strokeLinecap="round" />
    </svg>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/board"
      className="focus-ring inline-flex items-center gap-2 rounded-ui"
      aria-label="Builder Network home"
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-ui border border-border-strong font-mono text-[10px] leading-none text-fg-muted">
        BN
      </span>
      <span
        className={
          compact
            ? 'hidden text-sm font-medium tracking-tight text-fg sm:inline'
            : 'text-sm font-medium tracking-tight text-fg'
        }
      >
        Builder Network
      </span>
    </Link>
  )
}

function useProfilePath(): string {
  const { user } = useAuth()
  return user ? `/u/${encodeURIComponent(user.username)}` : '/u/maya'
}

function DesktopNav({ onOpenCommand }: { onOpenCommand: () => void }) {
  const { pathname } = useLocation()
  const profilePath = useProfilePath()
  const isBoard = pathname === '/board' || pathname.startsWith('/board/')
  const isProfile = pathname.startsWith('/u/')

  const itemClass = (active: boolean) =>
    [
      'focus-ring flex items-center rounded-ui border-l-2 px-3 py-1.5 text-sm transition-colors duration-150',
      active
        ? 'border-accent bg-surface text-fg'
        : 'border-transparent text-fg-muted hover:bg-surface hover:text-fg',
    ].join(' ')

  return (
    <>
      <button
        type="button"
        onClick={onOpenCommand}
        aria-keyshortcuts="Control+K Meta+K"
        className="focus-ring mt-6 flex w-full items-center justify-between gap-2 rounded-ui border border-border bg-bg px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
      >
        <span className="inline-flex items-center gap-2">
          <SearchIcon className="size-3.5" />
          Search
        </span>
        <kbd className="font-mono text-[10px] text-fg-subtle">Ctrl K</kbd>
      </button>
      <nav aria-label="Primary" className="mt-4 flex flex-col gap-0.5">
        <Link
          to="/board"
          aria-current={isBoard ? 'page' : undefined}
          className={itemClass(isBoard)}
        >
          Board
        </Link>
        <Link
          to={profilePath}
          aria-current={isProfile ? 'page' : undefined}
          className={itemClass(isProfile)}
        >
          Profile
        </Link>
      </nav>
    </>
  )
}

function MobileNav() {
  const { pathname } = useLocation()
  const profilePath = useProfilePath()
  const isBoard = pathname === '/board' || pathname.startsWith('/board/')
  const isProfile = pathname.startsWith('/u/')

  const itemClass = (active: boolean) =>
    [
      'focus-ring rounded-ui px-2 py-1 text-xs transition-colors duration-150',
      active ? 'bg-surface text-accent' : 'text-fg-muted hover:text-fg',
    ].join(' ')

  return (
    <nav aria-label="Primary" className="ml-auto flex items-center gap-1">
      <Link
        to="/board"
        aria-current={isBoard ? 'page' : undefined}
        className={itemClass(isBoard)}
      >
        Board
      </Link>
      <Link
        to={profilePath}
        aria-current={isProfile ? 'page' : undefined}
        className={itemClass(isProfile)}
      >
        Profile
      </Link>
    </nav>
  )
}

function SidebarAccount() {
  const { user, loading, login, logout, switchMockUser } = useAuth()

  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-border px-2 pt-4">
      {USE_MOCKS && user && (
        <label className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-subtle">
          Mock user
          <select
            value={user.id}
            onChange={event => {
              void switchMockUser(event.target.value)
            }}
            aria-label="Mock session user"
            className="focus-ring rounded-ui border border-border bg-bg px-1.5 py-1 font-mono text-[11px] normal-case tracking-normal text-fg-muted transition-colors hover:border-border-strong"
          >
            {MOCK_ACCOUNTS.map(account => (
              <option key={account.id} value={account.id}>
                {account.username}
              </option>
            ))}
          </select>
        </label>
      )}

      {loading ? (
        <div className="flex items-center gap-2.5" aria-hidden="true">
          <div className="size-6 rounded-ui border border-border bg-surface" />
          <div className="h-3 w-24 rounded-ui bg-surface" />
        </div>
      ) : user ? (
        <div className="flex items-center gap-2.5">
          <Link
            to={`/u/${encodeURIComponent(user.username)}`}
            className="focus-ring rounded-ui"
            aria-label={`Open @${user.username} profile`}
          >
            <Avatar user={user} size="sm" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              to={`/u/${encodeURIComponent(user.username)}`}
              className="focus-ring block truncate rounded-ui font-mono text-xs text-fg transition-colors hover:text-fg-muted"
            >
              @{user.username}
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="focus-ring rounded-ui text-xs text-fg-muted transition-colors hover:text-fg"
            >
              Sign out
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={login}
          className="focus-ring w-full rounded-ui bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
        >
          Sign in with GitHub
        </button>
      )}
    </div>
  )
}

function MobileAccount() {
  const { user, loading, login, logout } = useAuth()

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="ml-1 size-6 shrink-0 rounded-ui border border-border bg-surface"
      />
    )
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={login}
        className="focus-ring ml-1 shrink-0 rounded-ui bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
      >
        Sign in
      </button>
    )
  }

  return (
    <div className="ml-1 flex shrink-0 items-center gap-1.5">
      <Link
        to={`/u/${encodeURIComponent(user.username)}`}
        className="focus-ring rounded-ui"
        aria-label={`Open @${user.username} profile`}
      >
        <Avatar user={user} size="sm" />
      </Link>
      <button
        type="button"
        onClick={() => void logout()}
        className="focus-ring rounded-ui px-1 py-1 text-xs text-fg-muted transition-colors hover:text-fg"
      >
        Sign out
      </button>
    </div>
  )
}

export default function Layout() {
  const [commandOpen, setCommandOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        setCommandOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-border bg-bg px-gutter md:hidden">
        <Brand compact />
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Open command menu"
          aria-keyshortcuts="Control+K Meta+K"
          className="focus-ring grid size-8 shrink-0 place-items-center rounded-ui text-fg-muted transition-colors hover:bg-surface hover:text-fg"
        >
          <SearchIcon />
        </button>
        <MobileNav />
        <MobileAccount />
      </header>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col border-r border-border bg-bg px-3 py-5 md:flex">
        <div className="px-2">
          <Brand />
        </div>
        <DesktopNav onOpenCommand={() => setCommandOpen(true)} />
        <SidebarAccount />
      </aside>

      <div className="md:pl-sidebar">
        <main className="mx-auto w-full max-w-4xl px-gutter py-page-y sm:px-content">
          <Outlet />
        </main>
      </div>

      {commandOpen && <CommandMenu onClose={() => setCommandOpen(false)} />}
    </div>
  )
}

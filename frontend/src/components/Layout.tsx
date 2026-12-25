import { Link, Outlet, useLocation } from 'react-router-dom'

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

function DesktopNav() {
  const { pathname } = useLocation()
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
    <nav aria-label="Primary" className="mt-8 flex flex-col gap-0.5">
      <Link
        to="/board"
        aria-current={isBoard ? 'page' : undefined}
        className={itemClass(isBoard)}
      >
        Board
      </Link>
      <Link
        to="/u/maya"
        aria-current={isProfile ? 'page' : undefined}
        className={itemClass(isProfile)}
      >
        Profile
      </Link>
    </nav>
  )
}

function MobileNav() {
  const { pathname } = useLocation()
  const isBoard = pathname === '/board' || pathname.startsWith('/board/')
  const isProfile = pathname.startsWith('/u/')

  const itemClass = (active: boolean) =>
    [
      'focus-ring rounded-ui px-2.5 py-1 text-xs transition-colors duration-150',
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
        to="/u/maya"
        aria-current={isProfile ? 'page' : undefined}
        className={itemClass(isProfile)}
      >
        Profile
      </Link>
    </nav>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-border bg-bg px-gutter md:hidden">
        <Brand compact />
        <MobileNav />
      </header>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col border-r border-border bg-bg px-3 py-5 md:flex">
        <div className="px-2">
          <Brand />
        </div>
        <DesktopNav />
      </aside>

      <div className="md:pl-sidebar">
        <main className="mx-auto w-full max-w-4xl px-gutter py-page-y sm:px-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

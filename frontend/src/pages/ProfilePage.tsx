import { useParams } from 'react-router-dom'

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>()

  return (
    <section className="flex flex-col gap-3">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Profile</p>
      <h1 className="font-mono text-2xl font-medium tracking-tight text-fg">
        @{username ?? 'unknown'}
      </h1>
      <p className="max-w-prose text-sm leading-relaxed text-fg-muted">
        Projects, fork credit and owner controls will appear here in the next step.
      </p>
    </section>
  )
}

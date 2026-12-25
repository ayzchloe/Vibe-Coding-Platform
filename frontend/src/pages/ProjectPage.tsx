import { useParams } from 'react-router-dom'

export default function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>()

  return (
    <section className="flex flex-col gap-3">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Project</p>
      <h1 className="text-2xl font-medium tracking-tight text-fg">Project details</h1>
      <p className="font-mono text-xs text-fg-muted">{projectId ?? 'unknown'}</p>
      <p className="max-w-prose text-sm leading-relaxed text-fg-muted">
        Screenshots, fork actions and pinned feedback will appear here in a later step.
      </p>
    </section>
  )
}

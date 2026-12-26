import { useEffect, useState } from 'react'
import type { User } from '../api/types'

const sizes = {
  sm: 'size-6 text-[9px]',
  md: 'size-8 text-[10px]',
  lg: 'size-12 text-xs',
} as const

interface AvatarProps {
  user: User
  size?: keyof typeof sizes
}

export default function Avatar({ user, size = 'md' }: AvatarProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [user.avatar_url])

  const sizeClass = sizes[size]

  if (!user.avatar_url || failed) {
    return (
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-ui border border-border bg-surface font-mono font-medium text-fg-muted ${sizeClass}`}
      >
        {user.username.slice(0, 2).toUpperCase()}
      </span>
    )
  }

  return (
    <img
      src={user.avatar_url}
      alt=""
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-ui border border-border bg-surface object-cover`}
    />
  )
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from '../api/endpoints'
import type { User } from '../api/types'
import { USE_MOCKS } from '../lib/mockMode'
import { MOCK_DEFAULT_USER_ID, setMockSessionUserId } from '../lib/mockSession'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: () => void
  logout: () => Promise<void>
  refresh: () => Promise<void>
  switchMockUser: (userId: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const me = await authApi.me()
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(() => {
    if (USE_MOCKS) {
      setMockSessionUserId(MOCK_DEFAULT_USER_ID)
      void refresh()
      return
    }
    window.location.assign(authApi.githubLoginUrl())
  }, [refresh])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      setUser(null)
    }
    if (USE_MOCKS) setMockSessionUserId(null)
    setUser(null)
  }, [])

  const switchMockUser = useCallback(
    async (userId: string) => {
      if (!USE_MOCKS) return
      setMockSessionUserId(userId)
      await refresh()
    },
    [refresh],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, logout, refresh, switchMockUser }),
    [user, loading, login, logout, refresh, switchMockUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

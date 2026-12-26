import type { ErrorResponse } from './types'

const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL = (configuredBase || '/api').replace(/\/+$/, '')

export interface RequestOptions {
  signal?: AbortSignal
}

export class ApiError extends Error {
  readonly status: number
  readonly detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}

interface RequestConfig extends RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
}

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json()
    if (data && typeof data === 'object' && 'detail' in data) {
      const detail = (data as Partial<ErrorResponse>).detail
      if (typeof detail === 'string' && detail.trim()) return detail
    }
  } catch {
    return `Request failed (${response.status})`
  }
  return `Request failed (${response.status})`
}

async function request<T>(path: string, config: RequestConfig = {}): Promise<T> {
  const { method = 'GET', body, signal } = config
  const headers: Record<string, string> = { Accept: 'application/json' }
  const init: RequestInit = { method, credentials: 'include', headers, signal }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(apiUrl(path), init)
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new ApiError(0, 'Network request failed. Is the API running?')
  }

  if (!response.ok) {
    throw new ApiError(response.status, await parseErrorDetail(response))
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  get<T>(path: string, options: RequestOptions = {}) {
    return request<T>(path, { method: 'GET', ...options })
  },
  post<T>(path: string, body?: unknown, options: RequestOptions = {}) {
    return request<T>(path, { method: 'POST', body, ...options })
  },
  patch<T>(path: string, body?: unknown, options: RequestOptions = {}) {
    return request<T>(path, { method: 'PATCH', body, ...options })
  },
  delete<T = void>(path: string, options: RequestOptions = {}) {
    return request<T>(path, { method: 'DELETE', ...options })
  },
}

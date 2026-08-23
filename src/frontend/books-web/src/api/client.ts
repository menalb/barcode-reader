import { getAccessToken, notifyUnauthorized } from '../auth/authToken'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export type ApiErrorKind = 'network' | 'validation' | 'server'

export class ApiError extends Error {
  kind: ApiErrorKind
  status?: number

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

interface ProblemDetails {
  title?: string
  detail?: string
}

function buildUrl(path: string, params?: Record<string, string | number>): URL {
  const url = new URL(path, BASE_URL || window.location.origin)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, String(value))
    }
  }
  return url
}

async function request(url: URL, init?: RequestInit): Promise<Response> {
  const token = getAccessToken()
  const headers = new Headers(init?.headers)
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(url, { ...init, headers })
  } catch {
    throw new ApiError('network', 'Could not reach the catalogue.')
  }

  if (response.status === 401) {
    // Kicks off a redirect via App.tsx's unauthorized handler, but we still fall through and
    // throw below: the redirect is async/navigational, so callers (React Query etc.) still need
    // a rejected promise to resolve their own error state correctly in the meantime.
    notifyUnauthorized()
  }

  if (!response.ok) {
    let detail: string | undefined
    try {
      const problem = (await response.json()) as ProblemDetails
      detail = problem.detail ?? problem.title
    } catch {
      // response had no JSON body
    }
    const kind: ApiErrorKind = response.status >= 500 ? 'server' : 'validation'
    throw new ApiError(kind, detail ?? response.statusText, response.status)
  }

  return response
}

export async function apiGet<T>(path: string, params?: Record<string, string | number>): Promise<T> {
  const response = await request(buildUrl(path, params), { headers: { Accept: 'application/json' } })
  return (await response.json()) as T
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await request(buildUrl(path), {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return (await response.json()) as T
}

export async function apiPut(path: string, body: unknown): Promise<void> {
  await request(buildUrl(path), {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function apiDelete(path: string): Promise<void> {
  await request(buildUrl(path), { method: 'DELETE', headers: { Accept: 'application/json' } })
}

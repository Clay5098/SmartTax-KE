import type { components } from './openapi'

export type User = components['schemas']['UserOut']
export type TokenOut = components['schemas']['TokenOut']
export type TransactionIn = components['schemas']['TransactionIn']
export type TransactionOut = components['schemas']['TransactionOut']
export type ReturnDraftOut = components['schemas']['ReturnDraftOut']
export type RiskSummary = components['schemas']['RiskSummary']
export type ChatIn = components['schemas']['ChatIn']
export type ChatOut = components['schemas']['ChatOut']

export type PasswordResetRequestOut = {
  message: string
  reset_token?: string | null
}

const API_URL = import.meta.env.VITE_API_URL || ''
const DEBUG_API = import.meta.env.DEV && import.meta.env.VITE_DEBUG_API === 'true'

function debugApi(...args: any[]) {
  if (!DEBUG_API) return
  // Never log request headers here (Authorization token, etc.)
  console.debug(...args)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  debugApi(`API Request: ${path}`)
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })

  debugApi(`API Response: ${path} - Status ${res.status}`)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    debugApi(`API Error: ${path}`, text)
    throw new Error(text || `Request failed: ${res.status}`)
  }

  return (await res.json()) as T
}

export async function apiRegister(payload: {
  full_name: string
  email: string
  password: string
}): Promise<TokenOut> {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiLogin(payload: {
  email: string
  password: string
}): Promise<TokenOut> {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiRequestPasswordReset(email: string) {
  return request<PasswordResetRequestOut>('/api/auth/password-reset/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function apiConfirmPasswordReset(token: string, password: string) {
  return request<{ message: string }>('/api/auth/password-reset/confirm', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  })
}

export async function apiMe(token: string): Promise<User> {
  return request('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function apiListTransactions(token: string) {
  return request<TransactionOut[]>('/api/transactions', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function apiCreateTransaction(token: string, payload: TransactionIn) {
  return request<TransactionOut>('/api/transactions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function apiSeedDemoTransactions(token: string) {
  return request<TransactionOut[]>('/api/transactions/seed-demo', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function apiAssistantChat(token: string, payload: ChatIn) {
  return request<ChatOut>('/api/assistant/chat', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function apiDraftReturn(token: string) {
  return request<ReturnDraftOut>('/api/returns/draft', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function apiRiskAlerts(token: string) {
  return request<RiskSummary>('/api/risk/alerts', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function getApiUrl() {
  return API_URL
}

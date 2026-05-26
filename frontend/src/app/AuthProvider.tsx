import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { apiLogin, apiMe, apiRegister, type User } from '../lib/api'
import {
  clearStoredUser,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '../lib/auth_storage'

type AuthContextValue = {
  status: 'loading' | 'ready'
  token: string | null
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>())

  async function refresh() {
    if (!token) {
      setStatus('ready')
      setUser(null)
      return
    }

    try {
      const me = await apiMe(token)
      setUser(me)
      setStoredUser(me)
    } catch {
      setTokenState(null)
      setUser(null)
      clearToken()
      clearStoredUser()
    } finally {
      setStatus('ready')
    }
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function login(email: string, password: string) {
    const res = await apiLogin({ email, password })
    setToken(res.access_token)
    setTokenState(res.access_token)
    setUser(res.user)
    setStoredUser(res.user)
  }

  async function register(fullName: string, email: string, password: string) {
    const res = await apiRegister({ full_name: fullName, email, password })
    setToken(res.access_token)
    setTokenState(res.access_token)
    setUser(res.user)
    setStoredUser(res.user)
  }

  function logout() {
    setTokenState(null)
    setUser(null)
    clearToken()
    clearStoredUser()
  }

  const value = useMemo<AuthContextValue>(
    () => ({ status, token, user, login, register, logout, refresh }),
    [status, token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

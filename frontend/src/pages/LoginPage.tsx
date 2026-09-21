import { LockKeyhole, LogIn, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../app/AuthProvider'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as any

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(email, password)
      navigate(location?.state?.from || '/', { replace: true })
    } catch {
      setError('Login failed. Check your email and password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-md place-items-center px-4 py-10">
        <div className="card relative w-full overflow-hidden p-6">
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primaryFg shadow-soft">
                <span className="font-display text-lg font-bold">S</span>
              </div>
              <div>
                <div className="font-display text-lg font-bold">SmartTax KE</div>
                <div className="text-sm text-muted">
                  AI-assisted tax compliance & risk insights
                </div>
              </div>
            </div>

            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <div>
                <div className="label">Email</div>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    className="input pl-10"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="label">Password</div>
                <div className="relative mt-1">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    className="input pl-10"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="text-right text-sm">
                <Link className="font-semibold text-primary hover:underline" to="/forgot-password">
                  Forgot your password?
                </Link>
              </div>

              {error ? (
                <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-foreground">
                  {error}
                </div>
              ) : null}

              <button className="btn-primary w-full" type="submit" disabled={busy}>
                <LogIn className="h-4 w-4" /> {busy ? 'Signing in…' : 'Sign in'}
              </button>

              <div className="text-center text-sm text-muted">
                No account?{' '}
                <Link className="font-semibold text-primary hover:underline" to="/register">
                  Create one
                </Link>
              </div>
            </form>

            <div className="mt-6 text-center text-xs text-muted">
              Prototype only — does not submit returns to KRA.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

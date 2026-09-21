import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { apiConfirmPasswordReset, apiRequestPasswordReset } from '../lib/api'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [requested, setRequested] = useState(false)
  const [complete, setComplete] = useState(false)
  const [devToken, setDevToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resendSeconds, setResendSeconds] = useState(0)

  useEffect(() => {
    if (resendSeconds <= 0) return
    const timer = window.setInterval(() => {
      setResendSeconds((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendSeconds])

  async function sendResetCode() {
    setError(null)
    setBusy(true)
    try {
      const response = await apiRequestPasswordReset(email)
      setRequested(true)
      setDevToken(response.reset_token || null)
      if (response.reset_token) setToken(response.reset_token)
      setResendSeconds(15)
    } catch {
      setError('Unable to send a new reset code. Check the email and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function requestReset(e: React.FormEvent) {
    e.preventDefault()
    await sendResetCode()
  }

  async function confirmReset(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await apiConfirmPasswordReset(token, password)
      setComplete(true)
    } catch {
      setError('That reset token is invalid or expired. Request a new one and try again.')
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
                <div className="font-display text-lg font-bold">Reset your password</div>
                <div className="text-sm text-muted">Recover access to your SmartTax KE account</div>
              </div>
            </div>

            {complete ? (
              <div className="mt-8 space-y-4 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
                <div>
                  <div className="font-display text-lg font-bold">Password updated</div>
                  <div className="mt-1 text-sm text-muted">Your new password is ready to use.</div>
                </div>
                <Link className="btn-primary w-full" to="/login">
                  Return to sign in
                </Link>
              </div>
            ) : !requested ? (
              <form className="mt-6 space-y-4" onSubmit={requestReset}>
                <div className="rounded-xl border border-border/70 bg-surface/60 p-4 text-sm text-muted">
                  Enter your account email to begin the reset process.
                </div>
                <div>
                  <div className="label">Email</div>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input className="input pl-10" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                </div>
                {error ? <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm">{error}</div> : null}
                <button className="btn-primary w-full" type="submit" disabled={busy}>
                  <ShieldCheck className="h-4 w-4" /> {busy ? 'Preparing reset…' : 'Continue'}
                </button>
              </form>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={confirmReset}>
                {devToken ? (
                  <div className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
                    <div className="font-semibold">Development reset token</div>
                    <div className="mt-1 break-all font-mono text-xs text-muted">{devToken}</div>
                    <div className="mt-2 text-xs text-muted">Email delivery is not configured in this prototype.</div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border/70 bg-surface/60 p-4 text-sm text-muted">
                    Check your email for the reset token, then enter it below.
                  </div>
                )}
                <div>
                  <div className="label">Email receiving the code</div>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input className="input pl-10" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <div className="label">Reset code</div>
                  <div className="relative mt-1">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input className="input pl-10" value={token} onChange={(e) => setToken(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <div className="label">New password</div>
                  <input className="input mt-1" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                {error ? <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm">{error}</div> : null}
                <button className="btn-primary w-full" type="submit" disabled={busy}>
                  <KeyRound className="h-4 w-4" /> {busy ? 'Updating…' : 'Set new password'}
                </button>
                <button
                  className="w-full text-sm font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={() => void sendResetCode()}
                  disabled={busy || resendSeconds > 0}
                >
                  {resendSeconds > 0 ? `Send another code in ${resendSeconds}s` : 'Send another code'}
                </button>
              </form>
            )}

            {!complete ? (
              <div className="mt-6 text-center text-sm">
                <Link className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" to="/login">
                  <ArrowLeft className="h-4 w-4" /> Back to sign in
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
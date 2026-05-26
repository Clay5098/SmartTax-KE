import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiRiskAlerts } from '../lib/api'
import { formatKES } from '../lib/format'

type RiskAlert = {
  title: string
  description: string
  severity: string
}

type RiskSummary = {
  total_transactions: number
  total_income: number
  total_expense: number
  net_income: number
  risk_score: number
  alerts: RiskAlert[]
}

export function RiskPage() {
  const { token } = useAuth()
  const [summary, setSummary] = useState<RiskSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const skeleton = <div className="h-5 w-24 rounded-full bg-surface/70 animate-pulse" />

  useEffect(() => {
    let alive = true

    async function load() {
      if (!token) return
      setLoading(true)
      setError(null)

      try {
        const data = await apiRiskAlerts(token)
        if (alive) setSummary(data as RiskSummary)
      } catch {
        if (alive) setError('Unable to load risk alerts.')
      } finally {
        if (alive) setLoading(false)
      }
    }

    void load()
    return () => {
      alive = false
    }
  }, [token])

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="font-display text-lg font-bold">Risk Alerts</div>
        <div className="mt-1 text-sm text-muted">
          Receive compliance risk guidance based on your current records.
        </div>
      </div>

      {error ? (
        <div className="card rounded-xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Transactions</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : summary?.total_transactions ?? '-'}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Net position</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : summary ? formatKES(summary.net_income) : '-'}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Risk score</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? <span className="flex items-center gap-2">{skeleton} Loading…</span> : summary ? `${summary.risk_score}%` : '-'}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="font-display text-base font-bold">Alerts</div>
        <div className="mt-4 space-y-3 text-sm text-muted">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-24 rounded-3xl bg-surface/70 p-4 animate-pulse" />
              ))}
            </div>
          ) : summary ? (
            summary.alerts.length ? (
              <div className="space-y-3">
                {summary.alerts.map((alert) => (
                  <div key={alert.title} className="rounded-3xl border border-border/70 bg-surface/70 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold">{alert.title}</div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          alert.severity === 'High'
                            ? 'bg-danger/10 text-danger border border-danger/20'
                            : alert.severity === 'Medium'
                            ? 'bg-accent/10 text-accent border border-accent/20'
                            : 'bg-success/10 text-success border border-success/20'
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-muted">{alert.description}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-border/70 bg-surface/70 p-6 text-sm text-muted">
                No alerts were generated yet. Add transactions on the <Link className="font-semibold text-primary hover:underline" to="/transactions">Transactions</Link> page to see risk guidance.
              </div>
            )
          ) : (
            <div className="rounded-3xl border border-border/70 bg-surface/70 p-6 text-sm text-muted">
              No risk alerts found. Start by recording a few transactions to build a better compliance overview.
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="font-display text-base font-bold">Risk guidance</div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm text-muted">
          <div className="rounded-xl border border-border/70 bg-surface/60 p-4">
            Keep receipts and invoices for all large expenses.
          </div>
          <div className="rounded-xl border border-border/70 bg-surface/60 p-4">
            Categorize transactions clearly to improve your return draft accuracy.
          </div>
          <div className="rounded-xl border border-border/70 bg-surface/60 p-4">
            Review VAT and PAYE liability before you submit to KRA.
          </div>
          <div className="rounded-xl border border-border/70 bg-surface/60 p-4">
            Use the Tax Assistant for specific KRA/iTax questions.
          </div>
        </div>
      </div>
    </div>
  )
}

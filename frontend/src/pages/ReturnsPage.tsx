import { useEffect, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiDraftReturn } from '../lib/api'
import { formatKES } from '../lib/format'

type DraftReturnItem = {
  label: string
  amount: number
  detail?: string | null
}

type DraftReturn = {
  period: string
  total_income: number
  total_expense: number
  net_income: number
  estimated_vat_liability: number
  draft_items: DraftReturnItem[]
  notes: string[]
}

export function ReturnsPage() {
  const { token } = useAuth()
  const [draft, setDraft] = useState<DraftReturn | null>(null)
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
        const data = await apiDraftReturn(token)
        if (alive) setDraft(data as DraftReturn)
      } catch {
        if (alive) setError('Unable to load draft return data.')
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
        <div className="font-display text-lg font-bold">Draft Returns</div>
        <div className="mt-1 text-sm text-muted">
          Generate a draft return summary from your current transaction records.
        </div>
      </div>

      {error ? (
        <div className="card rounded-xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">Reporting period</div>
          <div className="mt-2 text-lg font-bold">{loading ? skeleton : draft?.period ?? 'All recorded transactions'}</div>
        </div>
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">Draft status</div>
          <div className="mt-2 text-lg font-bold">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                {skeleton}
                Loading…
              </span>
            ) : draft ? (
              'Ready'
            ) : (
              'Pending'
            )}
          </div>
        </div>
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">Data source</div>
          <div className="mt-2 text-lg font-bold">Transactions</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Income</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : formatKES(draft?.total_income ?? 0)}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Expenses</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : formatKES(draft?.total_expense ?? 0)}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Net</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : formatKES(draft?.net_income ?? 0)}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">VAT estimate</div>
          <div className="mt-2 text-2xl font-bold">
            {loading ? skeleton : formatKES(draft?.estimated_vat_liability ?? 0)}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="font-display text-base font-bold">Draft summary</div>
        <div className="mt-4 space-y-3 text-sm text-muted">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((index) => (
                <div key={index} className="h-24 rounded-3xl bg-surface/70 p-4 animate-pulse" />
              ))}
            </div>
          ) : draft ? (
            <div className="space-y-3">
              {draft.draft_items.map((item) => (
                <div key={item.label} className="rounded-3xl border border-border/70 bg-surface/70 p-4">
                  <div className="font-semibold">{item.label}</div>
                  <div className="mt-1 text-sm text-muted">{item.detail}</div>
                  <div className="mt-3 text-lg font-bold">{formatKES(item.amount)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-border/70 bg-surface/70 p-6 text-sm text-muted">
              No transactions recorded yet. Add income or expense entries on the Transactions page to generate a draft return.
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="font-display text-base font-bold">Notes</div>
        <div className="mt-4 text-sm text-muted">
          {loading ? (
            <div className="h-4 w-48 rounded-full bg-surface/70 animate-pulse" />
          ) : draft?.notes?.length ? (
            <ul className="list-disc space-y-2 pl-5">
              {draft.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : (
            <div>No notes are available yet. Your return draft will include guidance once data is recorded.</div>
          )}
        </div>
      </div>
    </div>
  )
}

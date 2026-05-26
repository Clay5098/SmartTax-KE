import { ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiListTransactions } from '../lib/api'
import { formatKES } from '../lib/format'

type Tx = {
  id: number
  date: string
  amount: any
  direction: 'income' | 'expense'
  category: string
  description?: string | null
}

export function DashboardPage() {
  const { token, user } = useAuth()
  const [tx, setTx] = useState<Tx[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function run() {
      if (!token) return
      setLoading(true)
      try {
        const rows = await apiListTransactions(token)
        if (alive) setTx(rows as Tx[])
      } catch {
        if (alive) setTx([])
      } finally {
        if (alive) setLoading(false)
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [token])

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const t of tx) {
      const amt = typeof t.amount === 'number' ? t.amount : Number(t.amount)
      if (!Number.isFinite(amt)) continue
      if (t.direction === 'income') income += amt
      else expense += amt
    }
    return { income, expense, net: income - expense }
  }, [tx])

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden relative">
        <div className="hero-bubble right-0 top-0 h-40 w-40 bg-primary/20" />
        <div className="hero-bubble left-8 top-16 h-28 w-28 bg-accent/20" />
        <div className="relative p-6">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-transparent to-accent/15" />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="font-display text-2xl font-bold">
                Welcome{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}
              </div>
              <div className="mt-2 max-w-xl text-sm text-muted">
                Manage your tax transactions, draft returns, and get KRA/iTax guidance in one place.
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                AI guides VAT, PAYE, returns
              </span>
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
                Fresh compliance insights
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Total Income</div>
          <div className="mt-2 font-display text-2xl font-bold">
            {formatKES(totals.income)}
          </div>
          <div className="mt-2 text-sm text-muted">
            Based on your recorded transactions.
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Total Expenses</div>
          <div className="mt-2 font-display text-2xl font-bold">
            {formatKES(totals.expense)}
          </div>
          <div className="mt-2 text-sm text-muted">Keep receipts for deductions.</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-muted">Net</div>
          <div className="mt-2 font-display text-2xl font-bold">
            {formatKES(totals.net)}
          </div>
          <div className="mt-2 text-sm text-muted">
            Next: add tax rules for estimation.
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-display text-base font-bold">Recent transactions</div>
              <div className="mt-1 text-sm text-muted">
                {loading ? 'Loading…' : `${tx.length} recorded`}
              </div>
            </div>
            <a
              href="/transactions"
              className="btn-ghost rounded-xl px-3 py-2 text-sm font-semibold"
            >
              Open <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-4 space-y-2">
            {(tx.slice(0, 5) as Tx[]).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-border/70 bg-surface/60 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {t.description || t.category}
                  </div>
                  <div className="text-xs text-muted">{t.date}</div>
                </div>
                <div
                  className={
                    t.direction === 'income'
                      ? 'text-sm font-bold text-success'
                      : 'text-sm font-bold text-danger'
                  }
                >
                  {t.direction === 'income' ? '+' : '-'}
                  {formatKES(Number(t.amount) || 0)}
                </div>
              </div>
            ))}
            {!loading && tx.length === 0 ? (
              <div className="rounded-xl border border-border/70 bg-surface/60 px-3 py-3 text-sm text-muted">
                No transactions yet. Add your first one in Transactions.
              </div>
            ) : null}
          </div>
        </div>

        <div className="card p-5">
          <div className="font-display text-base font-bold">Next steps</div>
          <div className="mt-1 text-sm text-muted">Quick wins to build good compliance habits.</div>

          <div className="mt-4 space-y-2">
            <div className="rounded-xl border border-border/70 bg-surface/60 p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:bg-white/90 dark:hover:bg-surface">
              <div className="text-sm font-semibold">1) Record income and expenses weekly</div>
              <div className="mt-1 text-sm text-muted">
                Good records make drafting returns easier.
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/60 p-4 transition hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/90 dark:hover:bg-surface">
              <div className="text-sm font-semibold">2) Review the Guides page</div>
              <div className="mt-1 text-sm text-muted">
                Learn VAT, PAYE, returns, and compliance workflows in one place.
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/60 p-4 transition hover:-translate-y-0.5 hover:border-success/40 hover:bg-white/90 dark:hover:bg-surface">
              <div className="text-sm font-semibold">3) Ask the Tax Assistant</div>
              <div className="mt-1 text-sm text-muted">
                It will only answer tax/KRA/iTax questions.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

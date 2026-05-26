import { Plus, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiCreateTransaction, apiListTransactions, apiSeedDemoTransactions } from '../lib/api'
import { formatKES } from '../lib/format'

type Tx = {
  id: number
  date: string
  amount: any
  direction: 'income' | 'expense'
  category: string
  description?: string | null
  counterparty?: string | null
}

export function TransactionsPage() {
  const { token } = useAuth()
  const [rows, setRows] = useState<Tx[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [seeding, setSeeding] = useState(false)

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [amount, setAmount] = useState('')
  const [direction, setDirection] = useState<'income' | 'expense'>('income')
  const [category, setCategory] = useState('general')
  const [description, setDescription] = useState('')

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const t of rows) {
      const amt = Number(t.amount) || 0
      if (t.direction === 'income') income += amt
      else expense += amt
    }
    return { income, expense, net: income - expense }
  }, [rows])

  const categories = ['Sales', 'Services', 'Rent', 'Supplies', 'General']

  async function load() {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const tx = await apiListTransactions(token)
      setRows(tx as Tx[])
    } catch {
      setError('Failed to load transactions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function addTx(e: React.FormEvent) {
    e.preventDefault()
    if (!token) return
    setError(null)
    try {
      await apiCreateTransaction(token, {
        date,
        amount: Number(amount),
        direction,
        category,
        description: description || null,
        counterparty: null,
      })
      setAmount('')
      setDescription('')
      await load()
    } catch {
      setError('Failed to create transaction. Check your inputs.')
    }
  }

  async function seedDemo() {
    if (!token) return
    setSeeding(true)
    setError(null)

    try {
      await apiSeedDemoTransactions(token)
      await load()
    } catch {
      setError('Unable to seed demo transactions. Please add a transaction manually.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-lg font-bold">Transactions</div>
            <div className="mt-1 text-sm text-muted">Record income and expenses for better returns.</div>
          </div>
          <button className="btn-ghost rounded-xl px-3 py-2" onClick={() => void load()}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-3xl border border-border/70 bg-surface/70 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
            <div className="text-xs font-semibold text-muted">Income</div>
            <div className="mt-2 text-2xl font-bold">{formatKES(totals.income)}</div>
          </div>
          <div className="rounded-3xl border border-border/70 bg-surface/70 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
            <div className="text-xs font-semibold text-muted">Expenses</div>
            <div className="mt-2 text-2xl font-bold">{formatKES(totals.expense)}</div>
          </div>
          <div className="rounded-3xl border border-border/70 bg-surface/70 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
            <div className="text-xs font-semibold text-muted">Net</div>
            <div className="mt-2 text-2xl font-bold">{formatKES(totals.net)}</div>
          </div>
        </div>

        {!loading && rows.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-border/70 bg-surface/70 p-4 text-sm text-muted">
            <div className="mb-2 font-semibold">No transactions yet?</div>
            <div className="mb-3">Load sample data to explore draft returns and risk alerts faster.</div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => void seedDemo()}
              disabled={seeding}
            >
              {seeding ? 'Loading sample records…' : 'Load sample transactions'}
            </button>
          </div>
        ) : null}

        <form className="mt-4 grid gap-3 lg:grid-cols-6" onSubmit={addTx}>
          <div className="lg:col-span-2">
            <div className="label">Description</div>
            <input className="input mt-1" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., Consulting fee" />
          </div>
          <div>
            <div className="label">Date</div>
            <input className="input mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div>
            <div className="label">Amount</div>
            <input className="input mt-1" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
          </div>
          <div>
            <div className="label">Type</div>
            <select className="input mt-1" value={direction} onChange={(e) => setDirection(e.target.value as any)}>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <div className="label">Category</div>
            <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((option) => (
                <option key={option} value={option.toLowerCase()}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-6">
            <button className="btn-primary w-full" type="submit">
              <Plus className="h-4 w-4" /> Add transaction
            </button>
          </div>
        </form>

        {error ? (
          <div className="mt-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm">
            {error}
          </div>
        ) : null}
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-border/70 px-5 py-4">
          <div className="text-sm font-semibold">History</div>
          <div className="text-xs text-muted">{loading ? 'Loading…' : `${rows.length} entries`}</div>
        </div>

        <div className="overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface/60 text-xs text-muted">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-border/60 transition hover:bg-surface/70 hover:shadow-sm"
                >
                  <td className="px-5 py-3 text-muted">{r.date}</td>
                  <td className="px-5 py-3 font-semibold">{r.description || '-'}</td>
                  <td className="px-5 py-3 text-muted">{r.category}</td>
                  <td
                    className={
                      r.direction === 'income'
                        ? 'px-5 py-3 text-right font-bold text-success'
                        : 'px-5 py-3 text-right font-bold text-danger'
                    }
                  >
                    {r.direction === 'income' ? '+' : '-'}
                    {formatKES(Number(r.amount) || 0)}
                  </td>
                </tr>
              ))}

              {!loading && rows.length === 0 ? (
                <tr>
                  <td className="px-5 py-5 text-sm text-muted" colSpan={4}>
                    No transactions yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

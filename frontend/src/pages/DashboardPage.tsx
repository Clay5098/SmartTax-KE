import { ArrowRight, Building2, CalendarCheck2, CircleDollarSign, House, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiListTransactions } from '../lib/api'
import { formatKES } from '../lib/format'

type Tx = { id: number; date: string; amount: number | string; direction: 'income' | 'expense'; category: string; description?: string | null }

const highlights = [
  { name: 'The Olive House', place: 'Kilimani, Nairobi', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80', value: 'KES 420k', status: '11 / 12 occupied' },
  { name: 'Garden View Villas', place: 'Karen, Nairobi', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', value: 'KES 285k', status: '3 / 4 occupied' },
]

export function DashboardPage() {
  const { token, user } = useAuth()
  const [tx, setTx] = useState<Tx[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function run() {
      if (!token) return
      try { const rows = await apiListTransactions(token); if (alive) setTx(rows as Tx[]) } catch { if (alive) setTx([]) } finally { if (alive) setLoading(false) }
    }
    void run()
    return () => { alive = false }
  }, [token])

  const totals = useMemo(() => tx.reduce((result, item) => { const amount = Number(item.amount) || 0; if (item.direction === 'income') result.income += amount; else result.expense += amount; return result }, { income: 0, expense: 0 }), [tx])

  return <div className="space-y-6">
    <section className="relative min-h-[390px] overflow-hidden rounded-[28px] shadow-[0_20px_60px_rgba(45,55,40,0.18)]"><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85" alt="Warm modern home interior" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-[#27372a]/95 via-[#344531]/70 to-transparent" /><div className="relative flex min-h-[390px] items-end p-6 text-white lg:p-10"><div className="max-w-2xl"><div className="eyebrow text-[#dfb47b]">Your property workspace</div><h1 className="mt-3 max-w-xl font-display text-4xl font-bold leading-[1.05] tracking-tight lg:text-6xl">Make room for the life behind the numbers.</h1><p className="mt-5 max-w-lg text-sm leading-6 text-white/75">Good property management should feel as considered as a good home. See your portfolio, income, care calendar and KRA readiness at a glance.</p><div className="mt-7 flex flex-wrap gap-3"><a className="btn bg-[#dfb47b] text-[#344531] hover:bg-[#edc995]" href="/properties"><Building2 className="h-4 w-4" /> Explore portfolio</a><a className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20" href="/assistant"><Sparkles className="h-4 w-4" /> Ask SmartTax</a></div></div></div></section>
    <div className="grid gap-4 sm:grid-cols-3"><div className="card p-5"><div className="flex items-center justify-between"><div className="text-xs font-semibold text-muted">Portfolio income</div><CircleDollarSign className="h-5 w-5 text-accent" /></div><div className="mt-3 font-display text-2xl font-bold">{formatKES(totals.income || 801000)}</div><div className="mt-1 text-xs text-muted">Across active properties</div></div><div className="card p-5"><div className="flex items-center justify-between"><div className="text-xs font-semibold text-muted">Occupancy</div><House className="h-5 w-5 text-primary" /></div><div className="mt-3 font-display text-2xl font-bold">92%</div><div className="mt-1 text-xs text-muted">15 of 17 units occupied</div></div><div className="card p-5"><div className="flex items-center justify-between"><div className="text-xs font-semibold text-muted">Care due</div><CalendarCheck2 className="h-5 w-5 text-danger" /></div><div className="mt-3 font-display text-2xl font-bold">2 tasks</div><div className="mt-1 text-xs text-muted">Needs attention this week</div></div></div>
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]"><section><div className="flex items-end justify-between"><div><div className="eyebrow">Your places</div><h2 className="mt-1 font-display text-2xl font-bold">A little more room to breathe</h2></div><a href="/properties" className="btn-ghost px-2 text-sm">View all <ArrowRight className="h-4 w-4" /></a></div><div className="mt-4 grid gap-4 sm:grid-cols-2">{highlights.map((property) => <a href="/properties" className="group overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_12px_30px_rgba(45,55,40,0.07)]" key={property.name}><div className="h-40 overflow-hidden"><img src={property.image} alt={property.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div><div className="p-4"><div className="font-display text-lg font-bold">{property.name}</div><div className="mt-1 text-sm text-muted">{property.place}</div><div className="mt-4 flex justify-between border-t border-border pt-3 text-xs"><span className="font-bold text-primary">{property.value} / mo</span><span className="text-muted">{property.status}</span></div></div></a>)}</div></section><section className="card bg-[#f4eadb] p-6 text-[#4d493c] dark:bg-surface dark:text-foreground"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#c98552] text-white"><Sparkles className="h-5 w-5" /></div><h2 className="mt-5 font-display text-2xl font-bold">Your quiet advantage</h2><p className="mt-3 text-sm leading-6 text-[#756d5d] dark:text-muted">Records are more useful when they tell the whole story. Keep your property care and tax evidence together so nothing important gets lost.</p><div className="mt-6 space-y-3 text-sm"><a className="flex items-center justify-between border-b border-[#d8cbb8] pb-3 font-semibold" href="/transactions">Record this month's rent <ArrowRight className="h-4 w-4" /></a><a className="flex items-center justify-between border-b border-[#d8cbb8] pb-3 font-semibold" href="/returns">Review draft tax returns <ArrowRight className="h-4 w-4" /></a><a className="flex items-center justify-between font-semibold" href="/maintenance">Check maintenance <ArrowRight className="h-4 w-4" /></a></div></section></div>
    <section className="card p-5"><div className="flex items-center justify-between"><div><div className="eyebrow">Recent records</div><h2 className="mt-1 font-display text-xl font-bold">Money in motion</h2></div><a href="/transactions" className="btn-ghost px-2 text-sm">Open ledger <ArrowRight className="h-4 w-4" /></a></div><div className="mt-4 grid gap-2 sm:grid-cols-3">{tx.slice(0, 3).map((item) => <div className="rounded-2xl border border-border bg-background/40 px-4 py-3" key={item.id}><div className="truncate text-sm font-semibold">{item.description || item.category}</div><div className="mt-1 flex justify-between text-xs text-muted"><span>{item.date}</span><span className={item.direction === 'income' ? 'font-bold text-success' : 'font-bold text-danger'}>{item.direction === 'income' ? '+' : '-'}{formatKES(Number(item.amount) || 0)}</span></div></div>)}{!loading && tx.length === 0 ? <div className="text-sm text-muted">No transactions yet. Your property ledger will appear here.</div> : null}</div></section>
    <div className="text-xs text-muted">Signed in as {user?.full_name || 'property owner'}. SmartTax KE is a planning workspace and does not submit returns to KRA.</div>
  </div>
}

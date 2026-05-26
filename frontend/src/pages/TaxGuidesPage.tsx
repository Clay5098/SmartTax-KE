import { BookOpen, CalendarDays, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const guides = [
  {
    title: 'VAT & eTIMS',
    description: 'Understand VAT rates, registration thresholds, and real-time invoicing requirements.',
    icon: ShieldCheck,
    href: '/assistant',
  },
  {
    title: 'PAYE & Payroll',
    description: 'Learn how PAYE works, what employers report, and how your monthly salary is taxed.',
    icon: CalendarDays,
    href: '/assistant',
  },
  {
    title: 'Draft Returns',
    description: 'See how transactions map into draft returns, deadlines, and filing readiness.',
    icon: BookOpen,
    href: '/returns',
  },
  {
    title: 'Compliance Tips',
    description: 'Keep your KRA filings clean with receipts, audit readiness, and due date management.',
    icon: CheckCircle2,
    href: '/risk',
  },
]

export function TaxGuidesPage() {
  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-5">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-primary/20 via-transparent to-accent/20 p-6">
          <div className="absolute -right-16 top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -left-16 bottom-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative">
            <div className="font-display text-xl font-bold">Tax guides & practice area</div>
            <div className="mt-2 max-w-2xl text-sm text-muted">
              Browse practical tax knowledge, KRA guidance, and compliance best practices. Use the
              assistant for specific VAT, PAYE, returns, and iTax help.
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {guides.map((guide) => {
            const Icon = guide.icon
            return (
              <Link
                key={guide.title}
                to={guide.href}
                className="group rounded-[28px] border border-border/70 bg-surface/80 p-6 transition hover:-translate-y-1 hover:border-primary/70 hover:bg-white/90 hover:shadow-soft dark:hover:bg-surface"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primaryFg">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">{guide.title}</div>
                    <div className="mt-1 text-sm text-muted">{guide.description}</div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="font-display text-base font-bold">Why guides matter</div>
          <div className="mt-3 space-y-3 text-sm text-muted">
            <p>
              The knowledge base makes the assistant smarter and gives you a quick reference when
              building your returns. Add more notes to `backend/knowledge/` for richer answers.
            </p>
            <p>
              The most useful guides are precise, compliant, and written for Kenyan tax workflows.
            </p>
          </div>
        </div>

        <div className="card p-5">
          <div className="font-display text-base font-bold">How to use it</div>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li className="rounded-xl border border-border/70 bg-surface/60 px-4 py-3">Ask the assistant about VAT, PAYE, returns, or KRA PIN.</li>
            <li className="rounded-xl border border-border/70 bg-surface/60 px-4 py-3">Review draft return guidance before you file.</li>
            <li className="rounded-xl border border-border/70 bg-surface/60 px-4 py-3">Use compliance alerts to avoid late submissions and penalties.</li>
          </ul>
        </div>

        <div className="card p-5">
          <div className="font-display text-base font-bold">Need faster help?</div>
          <div className="mt-3 text-sm text-muted">
            Start with the Tax Assistant for exact questions like “how much VAT do I pay on KES 100,000?”
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">VAT</span>
            <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">PAYE</span>
            <span className="rounded-full border border-success/40 bg-success/10 px-3 py-2 text-xs font-semibold text-success">Returns</span>
            <span className="rounded-full border border-muted/40 bg-muted/10 px-3 py-2 text-xs font-semibold text-muted">Compliance</span>
          </div>
        </div>
      </div>
    </div>
  )
}

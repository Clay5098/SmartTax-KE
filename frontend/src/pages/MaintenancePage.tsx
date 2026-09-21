import { CalendarDays, CheckCircle2, ClipboardList, Clock3, Plus, Wrench } from 'lucide-react'
import { useState } from 'react'

const initialJobs = [
  { title: 'Kitchen tap replacement', property: 'The Olive House · Unit 3B', date: 'Today, 2:00 PM', priority: 'Urgent', done: false },
  { title: 'Garden trim and pool check', property: 'Garden View Villas', date: 'Tomorrow, 9:30 AM', priority: 'Routine', done: false },
  { title: 'Air conditioner service', property: 'Mombasa Breeze', date: '18 Sep, 11:00 AM', priority: 'Routine', done: true },
]

export function MaintenancePage() {
  const [jobs, setJobs] = useState(initialJobs)
  const toggleJob = (title: string) => setJobs((current) => current.map((job) => job.title === title ? { ...job, done: !job.done } : job))
  const completed = jobs.filter((job) => job.done).length
  return <div className="space-y-6">
    <section className="relative overflow-hidden rounded-[28px] bg-[#e5e0d2] px-6 py-9 text-[#3e4936] lg:px-10"><div className="absolute right-0 top-0 h-full w-1/2 bg-[url('https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&w=900&q=80')] bg-cover bg-center opacity-20 mix-blend-multiply" /><div className="relative max-w-xl"><div className="eyebrow">Care calendar</div><h1 className="mt-3 font-display text-3xl font-bold lg:text-5xl">Small care keeps good places feeling good.</h1><p className="mt-4 max-w-lg text-sm leading-6 text-[#59644f]">Stay ahead of repairs, protect your investment, and give tenants the feeling that someone is paying attention.</p><button className="btn mt-6 bg-[#506943] text-white hover:bg-[#405634]"><Plus className="h-4 w-4" /> Log a task</button></div></section>
    <div className="grid gap-4 sm:grid-cols-3"><div className="card border-0 bg-[#506943] p-5 text-white"><ClipboardList className="h-5 w-5 text-[#e5c18f]" /><div className="mt-4 text-3xl font-bold">{jobs.length}</div><div className="mt-1 text-sm text-white/70">Open this month</div></div><div className="card p-5"><Clock3 className="h-5 w-5 text-accent" /><div className="mt-4 text-3xl font-bold">2</div><div className="mt-1 text-sm text-muted">Due this week</div></div><div className="card p-5"><CheckCircle2 className="h-5 w-5 text-success" /><div className="mt-4 text-3xl font-bold">{completed}</div><div className="mt-1 text-sm text-muted">Completed recently</div></div></div>
    <section className="card p-5"><div className="flex items-center justify-between"><div><div className="eyebrow">Upcoming work</div><h2 className="mt-1 font-display text-2xl font-bold">A well-kept home is a quiet home</h2></div><CalendarDays className="hidden h-6 w-6 text-muted sm:block" /></div><div className="mt-5 space-y-3">{jobs.map((job) => <div className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${job.done ? 'border-success/20 bg-success/5 opacity-70' : 'border-border bg-background/40'}`} key={job.title}><div className="flex items-start gap-3"><button aria-label={`Mark ${job.title} complete`} onClick={() => toggleJob(job.title)}><CheckCircle2 className={`mt-0.5 h-5 w-5 ${job.done ? 'fill-success text-success' : 'text-muted'}`} /></button><div><div className="font-semibold">{job.title}</div><div className="mt-1 text-sm text-muted">{job.property}</div></div></div><div className="flex items-center gap-4 pl-8 text-sm sm:pl-0"><span className="text-muted">{job.date}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${job.priority === 'Urgent' ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary'}`}><Wrench className="mr-1 inline h-3 w-3" />{job.priority}</span></div></div>)}</div></section>
  </div>
}

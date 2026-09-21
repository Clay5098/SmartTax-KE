import { Building2, MapPin, Plus, Search, Users } from 'lucide-react'
import { useMemo, useState } from 'react'

const properties = [
  { name: 'The Olive House', location: 'Kilimani, Nairobi', type: 'Apartments', units: 12, occupied: 11, income: 'KES 420,000', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85' },
  { name: 'Garden View Villas', location: 'Karen, Nairobi', type: 'Villas', units: 4, occupied: 3, income: 'KES 285,000', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85' },
  { name: 'Mombasa Breeze', location: 'Nyali, Mombasa', type: 'Holiday home', units: 1, occupied: 1, income: 'KES 96,000', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85' },
]

export function PropertiesPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All properties')
  const filtered = useMemo(() => properties.filter((property) => {
    const matchesQuery = `${property.name} ${property.location}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'All properties' || property.type === filter
    return matchesQuery && matchesFilter
  }), [filter, query])

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[28px] bg-[#344531] px-6 py-8 text-white shadow-[0_18px_50px_rgba(45,55,40,0.18)] lg:px-10">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-[url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center opacity-25 mix-blend-luminosity" />
        <div className="relative max-w-xl">
          <div className="eyebrow text-[#dfb47b]">Your portfolio</div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight lg:text-5xl">A better view of every place you call yours.</h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/70">Keep your properties, tenants, income and important moments together. Calm records make better decisions.</p>
          <button className="btn mt-6 bg-[#dfb47b] text-[#344531] hover:bg-[#edc995]"><Plus className="h-4 w-4" /> Add property</button>
        </div>
      </section>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><div className="eyebrow">Portfolio spaces</div><h2 className="mt-1 font-display text-2xl font-bold">{properties.length} properties, one clear picture</h2></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input className="input w-full pl-9 sm:w-56" placeholder="Search portfolio" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <select className="input sm:w-40" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All properties</option><option>Apartments</option><option>Villas</option><option>Holiday home</option></select>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {filtered.map((property) => <article className="group overflow-hidden rounded-[22px] border border-border bg-surface shadow-[0_12px_30px_rgba(45,55,40,0.07)]" key={property.name}>
          <div className="relative h-52 overflow-hidden"><img src={property.image} alt={property.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary">{property.type}</span></div>
          <div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl font-bold">{property.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{property.location}</p></div><div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Building2 className="h-5 w-5" /></div></div><div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4"><div><div className="text-xs text-muted">Monthly income</div><div className="mt-1 font-bold">{property.income}</div></div><div><div className="flex items-center gap-1 text-xs text-muted"><Users className="h-3 w-3" /> Occupancy</div><div className="mt-1 font-bold">{property.occupied}/{property.units} units</div></div></div></div>
        </article>)}
      </div>
    </div>
  )
}

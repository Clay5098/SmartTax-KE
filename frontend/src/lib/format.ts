export function formatKES(amount: number) {
  try {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `KES ${amount.toFixed(2)}`
  }
}

export function formatDateISO(d: Date) {
  return d.toISOString().slice(0, 10)
}

import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="card p-8">
      <div className="font-display text-xl font-bold">Page not found</div>
      <div className="mt-2 text-sm text-muted">That route doesn’t exist.</div>
      <div className="mt-5">
        <Link className="btn-primary" to="/">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}

export function AdminPage() {
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="font-display text-lg font-bold">Admin Dashboard</div>
        <div className="mt-1 text-sm text-muted">
          Manage users, review alerts, and see compliance performance across your organization.
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">User accounts</div>
          <div className="mt-2 text-2xl font-bold">Active</div>
          <div className="mt-2 text-sm text-muted">View and manage registered taxpayer profiles.</div>
        </div>
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">Alerts</div>
          <div className="mt-2 text-2xl font-bold">Queued</div>
          <div className="mt-2 text-sm text-muted">Review risk flags and audit triggers in one place.</div>
        </div>
        <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
          <div className="text-xs font-semibold text-muted">Compliance</div>
          <div className="mt-2 text-2xl font-bold">Insights</div>
          <div className="mt-2 text-sm text-muted">Track how well users are keeping returns and records up to date.</div>
        </div>
      </div>

      <div className="card p-5">
        <div className="text-sm font-semibold">Roadmap</div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
          <li>User activity feed and last login times</li>
          <li>Risk score dashboard and alert filtering</li>
          <li>Export reports for compliance oversight</li>
        </ul>
      </div>
    </div>
  )
}

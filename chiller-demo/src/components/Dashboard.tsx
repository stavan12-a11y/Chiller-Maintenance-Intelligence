import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertTriangle } from 'lucide-react'
import { workOrders } from '../data/workOrders'
import {
  countByField,
  countByYear,
  getPmVsCorrective,
  getRepeatIssues,
  getStats,
} from '../lib/analytics'
import { StatCard } from './StatCard'
import { WorkOrderCard } from './WorkOrderCard'

const CHART_COLORS = ['#500000', '#2563eb', '#d97706', '#7c3aed', '#0891b2', '#059669', '#dc2626', '#6366f1']

export function Dashboard() {
  const stats = getStats(workOrders)
  const byComponent = countByField(workOrders, 'component')
  const byType = countByField(workOrders, 'failureType')
  const byYear = countByYear(workOrders)
  const pmVsCorrective = getPmVsCorrective(workOrders)
  const repeatIssues = getRepeatIssues(workOrders)

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Work Orders" value={stats.total} subtext={`${stats.dateRange.from} — ${stats.dateRange.to}`} />
        <StatCard label="Corrective WOs" value={stats.corrective} subtext={`${stats.pm} preventive (PM)`} accent="amber" />
        <StatCard label="Top Failure Area" value={stats.topComponent} subtext="Most work orders by component" accent="blue" />
        <StatCard label="Top Failure Type" value={stats.topFailureType} subtext="Excluding PM" accent="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Failures by Component</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byComponent} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#500000" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Work Orders by Failure Type</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={byType}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value }) => `${name} (${value})`}
              >
                {byType.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">PM vs Corrective</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={pmVsCorrective}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {pmVsCorrective.map((entry, i) => (
                  <Cell key={i} fill={entry.name.includes('PM') ? '#059669' : '#d97706'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Work Orders by Year</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byYear}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {repeatIssues.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-semibold text-amber-900">Repeat Issues (same component within 12 months)</h3>
          </div>
          <div className="space-y-4">
            {repeatIssues.slice(0, 3).map((group, i) => (
              <div key={i} className="rounded-lg border border-amber-200 bg-white p-4">
                <p className="mb-2 text-sm font-medium text-slate-800">
                  {group[0].component} — {group.length} occurrences
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.map((wo) => (
                    <span key={wo.id} className="rounded-md bg-amber-100 px-2 py-1 font-mono text-xs text-amber-900">
                      {wo.id}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-4 text-sm font-semibold text-slate-900">Most Recent Work Orders</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...workOrders]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 3)
            .map((wo) => (
              <WorkOrderCard key={wo.id} workOrder={wo} />
            ))}
        </div>
      </div>
    </div>
  )
}

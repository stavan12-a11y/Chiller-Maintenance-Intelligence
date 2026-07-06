import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { COMPONENTS, FAILURE_TYPES, workOrders } from '../data/workOrders'
import type { Component, FailureType } from '../types'
import { WorkOrderCard } from './WorkOrderCard'

export function WorkOrderTable() {
  const [search, setSearch] = useState('')
  const [failureFilter, setFailureFilter] = useState<FailureType | ''>('')
  const [componentFilter, setComponentFilter] = useState<Component | ''>('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return workOrders
      .filter((wo) => {
        if (failureFilter && wo.failureType !== failureFilter) return false
        if (componentFilter && wo.component !== componentFilter) return false
        if (!q) return true
        const haystack = `${wo.id} ${wo.summary} ${wo.actionTaken} ${wo.component} ${wo.failureType}`.toLowerCase()
        return haystack.includes(q)
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [search, failureFilter, componentFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search work orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 text-sm focus:border-tamu-maroon focus:outline-none focus:ring-2 focus:ring-tamu-maroon/20"
          />
        </div>
        <select
          value={failureFilter}
          onChange={(e) => setFailureFilter(e.target.value as FailureType | '')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tamu-maroon focus:outline-none focus:ring-2 focus:ring-tamu-maroon/20"
        >
          <option value="">All failure types</option>
          {FAILURE_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={componentFilter}
          onChange={(e) => setComponentFilter(e.target.value as Component | '')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tamu-maroon focus:outline-none focus:ring-2 focus:ring-tamu-maroon/20"
        >
          <option value="">All components</option>
          {COMPONENTS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-slate-500">
        Showing {filtered.length} of {workOrders.length} work orders
      </p>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-700">WO ID</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Failure Type</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Component</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Action Taken</th>
              <th className="hidden px-4 py-3 font-semibold text-slate-700 lg:table-cell">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((wo) => (
              <tr key={wo.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-medium text-tamu-maroon">{wo.id}</td>
                <td className="px-4 py-3 text-slate-600">{wo.date}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium">{wo.failureType}</span>
                </td>
                <td className="px-4 py-3 font-medium text-slate-800">{wo.component}</td>
                <td className="max-w-xs px-4 py-3 text-slate-700">{wo.actionTaken}</td>
                <td className="hidden max-w-md px-4 py-3 text-slate-600 lg:table-cell">{wo.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.slice(0, 4).map((wo) => (
          <WorkOrderCard key={wo.id} workOrder={wo} />
        ))}
      </div>
    </div>
  )
}

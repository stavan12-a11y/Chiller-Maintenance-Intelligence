import { useState } from 'react'
import { ChevronRight, Clock } from 'lucide-react'
import { COMPONENTS, workOrders } from '../data/workOrders'
import { countByField, getRecentByComponent } from '../lib/analytics'
import type { Component } from '../types'
import { WorkOrderCard } from './WorkOrderCard'

export function Browse() {
  const [selected, setSelected] = useState<Component | null>(null)
  const componentCounts = countByField(workOrders, 'component')

  const selectedOrders = selected
    ? workOrders.filter((wo) => wo.component === selected).sort((a, b) => b.date.localeCompare(a.date))
    : []

  const recent = selected ? getRecentByComponent(workOrders, selected, 1)[0] : null

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-2">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Select Component</h3>
        {COMPONENTS.map((comp) => {
          const count = componentCounts.find((c) => c.name === comp)?.count ?? 0
          const isActive = selected === comp
          return (
            <button
              key={comp}
              onClick={() => setSelected(comp)}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                isActive
                  ? 'border-tamu-maroon bg-tamu-maroon/5 text-tamu-maroon'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-medium">{comp}</span>
              <span className="flex items-center gap-2 text-slate-500">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{count} WOs</span>
                <ChevronRight className="h-4 w-4" />
              </span>
            </button>
          )
        })}
      </div>

      <div className="lg:col-span-2">
        {!selected ? (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
            <p className="text-sm text-slate-500">Select a component to view its work order history</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">{selected}</h3>
              <p className="mt-1 text-sm text-slate-500">{selectedOrders.length} work orders on record for CH-401</p>

              {recent && (
                <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-900">
                    <Clock className="h-4 w-4" />
                    Last work on this component
                  </div>
                  <p className="mt-2 font-mono text-xs text-blue-800">{recent.id} · {recent.date}</p>
                  <p className="mt-1 text-sm text-blue-800">{recent.actionTaken}</p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {selectedOrders.map((wo) => (
                <WorkOrderCard key={wo.id} workOrder={wo} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

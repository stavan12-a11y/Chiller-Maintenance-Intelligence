import type { WorkOrder } from '../types'

interface WorkOrderCardProps {
  workOrder: WorkOrder
  onClick?: () => void
  highlight?: boolean
  matchScore?: number
}

const failureColors: Record<string, string> = {
  PM: 'bg-emerald-100 text-emerald-800',
  Electrical: 'bg-amber-100 text-amber-800',
  Mechanical: 'bg-blue-100 text-blue-800',
  Controls: 'bg-purple-100 text-purple-800',
  Refrigerant: 'bg-cyan-100 text-cyan-800',
}

export function WorkOrderCard({ workOrder, onClick, highlight, matchScore }: WorkOrderCardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border bg-white p-4 transition-shadow ${
        onClick ? 'cursor-pointer hover:shadow-md' : ''
      } ${highlight ? 'border-tamu-maroon/40 ring-2 ring-tamu-maroon/10' : 'border-slate-200'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-semibold text-tamu-maroon">{workOrder.id}</p>
          <p className="mt-0.5 text-xs text-slate-500">{workOrder.date}</p>
        </div>
        <div className="flex items-center gap-2">
          {matchScore !== undefined && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              Score: {matchScore}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${failureColors[workOrder.failureType] ?? 'bg-slate-100 text-slate-700'}`}
          >
            {workOrder.failureType}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
          {workOrder.component}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium text-slate-800">{workOrder.actionTaken}</p>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{workOrder.summary}</p>
    </div>
  )
}

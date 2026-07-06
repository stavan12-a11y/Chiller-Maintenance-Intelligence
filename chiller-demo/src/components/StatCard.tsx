interface StatCardProps {
  label: string
  value: string | number
  subtext?: string
  accent?: 'maroon' | 'blue' | 'amber' | 'emerald'
}

const accentStyles = {
  maroon: 'border-l-tamu-maroon',
  blue: 'border-l-blue-500',
  amber: 'border-l-amber-500',
  emerald: 'border-l-emerald-500',
}

export function StatCard({ label, value, subtext, accent = 'maroon' }: StatCardProps) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm border-l-4 ${accentStyles[accent]}`}>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  )
}

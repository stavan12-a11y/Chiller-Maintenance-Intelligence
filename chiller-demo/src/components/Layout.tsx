import {
  BarChart3,
  ClipboardList,
  Grid3x3,
  MessageSquare,
  Snowflake,
} from 'lucide-react'
import type { View } from '../types'
import { CHILLER_INFO } from '../data/workOrders'

interface LayoutProps {
  currentView: View
  onNavigate: (view: View) => void
  children: React.ReactNode
}

const navItems: { id: View; label: string; icon: typeof BarChart3 }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'work-orders', label: 'Work Orders', icon: ClipboardList },
  { id: 'browse', label: 'Browse by Component', icon: Grid3x3 },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
]

export function Layout({ currentView, onNavigate, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-tamu-maroon text-white shadow-xl">
        <div className="border-b border-white/10 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <Snowflake className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-white/70">UES TAMU</p>
              <p className="text-sm font-semibold">Chiller Intelligence</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                currentView === id
                  ? 'bg-white/15 text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-xs font-semibold text-white/90">{CHILLER_INFO.id}</p>
          <p className="mt-0.5 text-xs text-white/60">{CHILLER_INFO.name}</p>
          <p className="mt-1 text-xs text-white/50">{CHILLER_INFO.location}</p>
          <span className="mt-3 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-200">
            Demo Data
          </span>
        </div>
      </aside>

      <main className="ml-64 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-8 py-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                {navItems.find((n) => n.id === currentView)?.label}
              </h1>
              <p className="text-sm text-slate-500">
                {CHILLER_INFO.manufacturer} {CHILLER_INFO.model} · {CHILLER_INFO.capacity}
              </p>
            </div>
            <div className="text-right text-sm text-slate-500">
              <p>Pilot — Maintenance Knowledge Tool</p>
              <p className="text-xs">Data source: CMMS export (demo)</p>
            </div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}

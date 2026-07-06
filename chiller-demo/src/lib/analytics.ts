import type { FailureType, WorkOrder } from '../types'

export function countByField(workOrders: WorkOrder[], field: 'component' | 'failureType') {
  const counts = new Map<string, number>()
  for (const wo of workOrders) {
    const key = wo[field]
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}

export function countByYear(workOrders: WorkOrder[]) {
  const counts = new Map<string, number>()
  for (const wo of workOrders) {
    const year = wo.date.slice(0, 4)
    counts.set(year, (counts.get(year) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year.localeCompare(b.year))
}

export function getComponentFailureMatrix(workOrders: WorkOrder[]) {
  const matrix = new Map<string, Map<FailureType, number>>()
  for (const wo of workOrders) {
    if (!matrix.has(wo.component)) matrix.set(wo.component, new Map())
    const row = matrix.get(wo.component)!
    row.set(wo.failureType, (row.get(wo.failureType) ?? 0) + 1)
  }
  return matrix
}

export function getRepeatIssues(workOrders: WorkOrder[], windowDays = 365): WorkOrder[][] {
  const sorted = [...workOrders].sort((a, b) => a.date.localeCompare(b.date))
  const groups: WorkOrder[][] = []
  const used = new Set<string>()

  for (let i = 0; i < sorted.length; i++) {
    if (used.has(sorted[i].id)) continue
    const group = [sorted[i]]
    used.add(sorted[i].id)

    for (let j = i + 1; j < sorted.length; j++) {
      if (used.has(sorted[j].id)) continue
      if (sorted[i].component !== sorted[j].component) continue
      const days = (new Date(sorted[j].date).getTime() - new Date(sorted[i].date).getTime()) / 86400000
      if (days <= windowDays) {
        group.push(sorted[j])
        used.add(sorted[j].id)
      }
    }

    if (group.length >= 2) groups.push(group)
  }

  return groups.sort((a, b) => b.length - a.length)
}

export function getPmVsCorrective(workOrders: WorkOrder[]) {
  const pm = workOrders.filter((wo) => wo.failureType === 'PM').length
  const corrective = workOrders.length - pm
  return [
    { name: 'Preventive (PM)', count: pm },
    { name: 'Corrective', count: corrective },
  ]
}

export function getRecentByComponent(workOrders: WorkOrder[], component: string, limit = 3) {
  return workOrders
    .filter((wo) => wo.component === component)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}

export function getStats(workOrders: WorkOrder[]) {
  const corrective = workOrders.filter((wo) => wo.failureType !== 'PM')
  const components = countByField(workOrders, 'component')
  const types = countByField(workOrders, 'failureType')

  return {
    total: workOrders.length,
    corrective: corrective.length,
    pm: workOrders.length - corrective.length,
    topComponent: components[0]?.name ?? '—',
    topFailureType: types.find((t) => t.name !== 'PM')?.name ?? '—',
    dateRange: {
      from: workOrders.reduce((min, wo) => (wo.date < min ? wo.date : min), workOrders[0]?.date ?? ''),
      to: workOrders.reduce((max, wo) => (wo.date > max ? wo.date : max), workOrders[0]?.date ?? ''),
    },
  }
}

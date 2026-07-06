import type { Component, ConfidenceLevel, SearchMatch, WorkOrder } from '../types'
import { COMPONENTS } from '../data/workOrders'

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare',
  'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by',
  'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above',
  'below', 'between', 'out', 'off', 'over', 'under', 'again', 'further',
  'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
  'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  'and', 'but', 'if', 'or', 'because', 'until', 'while', 'about', 'against',
  'my', 'our', 'your', 'its', 'their', 'this', 'that', 'these', 'those',
  'i', 'we', 'you', 'he', 'she', 'it', 'they', 'what', 'which', 'who',
  'chiller', 'problem', 'issue', 'help', 'please', 'show', 'find', 'tell',
])

const SYNONYMS: Record<string, string[]> = {
  sensor: ['transducer', 'thermowell', 'probe', 'reading'],
  alarm: ['trip', 'fault', 'alert'],
  start: ['startup', 'starting', 'pull-in'],
  leak: ['leaking', 'loss', 'charge', 'refrigerant'],
  vibration: ['surge', 'noise', 'bearing'],
  temp: ['temperature', 'thermal', 'overtemp', 'overheat'],
  oil: ['lubrication', 'lube', 'viscous'],
  control: ['controls', 'bas', 'plc', 'relay', 'vfd'],
  motor: ['starter', 'contactor', 'windings', 'megger'],
  condenser: ['approach', 'fouling', 'tubes'],
  compressor: ['igv', 'guide', 'vane', 'surge'],
  electrical: ['voltage', 'fuse', 'wiring', 'power'],
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

function expandTerms(terms: string[]): Set<string> {
  const expanded = new Set(terms)
  for (const term of terms) {
    if (SYNONYMS[term]) {
      SYNONYMS[term].forEach((s) => expanded.add(s))
    }
    for (const [key, values] of Object.entries(SYNONYMS)) {
      if (values.includes(term)) expanded.add(key)
    }
  }
  return expanded
}

function detectComponent(query: string): Component | null {
  const lower = query.toLowerCase()
  for (const comp of COMPONENTS) {
    if (lower.includes(comp.toLowerCase())) return comp
  }
  const aliases: Record<string, Component> = {
    vfd: 'Motor',
    bas: 'Controls',
    plc: 'Controls',
    bearing: 'Compressor',
    transducer: 'Sensors',
    thermostat: 'Sensors',
    refrigerant: 'Refrigerant System',
    freon: 'Refrigerant System',
    'r-134a': 'Refrigerant System',
  }
  for (const [alias, comp] of Object.entries(aliases)) {
    if (lower.includes(alias)) return comp
  }
  return null
}

function scoreWorkOrder(
  wo: WorkOrder,
  queryTerms: Set<string>,
  componentFilter: Component | null,
  detectedComponent: Component | null
): SearchMatch {
  const searchable = `${wo.failureType} ${wo.component} ${wo.actionTaken} ${wo.summary}`.toLowerCase()
  const matchedTerms: string[] = []
  const matchReasons: string[] = []
  let score = 0

  for (const term of queryTerms) {
    if (searchable.includes(term)) {
      matchedTerms.push(term)
      score += term.length > 4 ? 3 : 2
    }
  }

  if (componentFilter && wo.component === componentFilter) {
    score += 15
    matchReasons.push(`Component filter: ${componentFilter}`)
  } else if (detectedComponent && wo.component === detectedComponent) {
    score += 10
    matchReasons.push(`Detected component: ${detectedComponent}`)
  }

  const uniqueMatched = [...new Set(matchedTerms)]
  if (uniqueMatched.length >= 3) {
    score += 5
    matchReasons.push(`${uniqueMatched.length} keyword matches`)
  } else if (uniqueMatched.length >= 1) {
    matchReasons.push(`${uniqueMatched.length} keyword match(es)`)
  }

  const queryPhrase = [...queryTerms].join(' ')
  if (queryPhrase.length > 5) {
    const bigrams = [...queryTerms]
    for (let i = 0; i < bigrams.length - 1; i++) {
      const phrase = `${bigrams[i]} ${bigrams[i + 1]}`
      if (searchable.includes(phrase)) {
        score += 4
        matchReasons.push(`Phrase match: "${phrase}"`)
      }
    }
  }

  return { workOrder: wo, score, matchedTerms: uniqueMatched, matchReasons }
}

export function searchWorkOrders(
  workOrders: WorkOrder[],
  query: string,
  componentFilter: Component | '' = ''
): SearchMatch[] {
  if (!query.trim() && !componentFilter) return []

  const rawTerms = tokenize(query)
  const queryTerms = expandTerms(rawTerms)
  const detectedComponent = componentFilter || detectComponent(query)

  return workOrders
    .map((wo) => scoreWorkOrder(wo, queryTerms, componentFilter || null, detectedComponent))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.workOrder.date).getTime() - new Date(a.workOrder.date).getTime())
}

export function getConfidence(matches: SearchMatch[]): ConfidenceLevel {
  if (matches.length === 0) return 'none'
  const top = matches[0].score
  if (top >= 12 && matches[0].matchedTerms.length >= 2) return 'high'
  if (top >= 6) return 'medium'
  if (top >= 3) return 'low'
  return 'none'
}

export function extractPatterns(matches: SearchMatch[]): string[] {
  if (matches.length === 0) return []

  const patterns: string[] = []
  const componentCounts = new Map<string, number>()
  const actionKeywords = new Map<string, number>()

  for (const m of matches.slice(0, 5)) {
    const comp = m.workOrder.component
    componentCounts.set(comp, (componentCounts.get(comp) ?? 0) + 1)

    const actions = m.workOrder.actionTaken.toLowerCase()
    for (const kw of ['replaced', 'repaired', 'cleaned', 'adjusted', 'tested', 'calibrated', 'inspected']) {
      if (actions.includes(kw)) {
        actionKeywords.set(kw, (actionKeywords.get(kw) ?? 0) + 1)
      }
    }
  }

  const topComponent = [...componentCounts.entries()].sort((a, b) => b[1] - a[1])[0]
  if (topComponent) {
    patterns.push(
      `${topComponent[1]} of ${matches.length} similar cases involved the **${topComponent[0]}** subsystem.`
    )
  }

  const topActions = [...actionKeywords.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([a, c]) => `${a} (${c}x)`)

  if (topActions.length > 0) {
    patterns.push(`Common past actions: ${topActions.join(', ')}.`)
  }

  const repeatComponents = [...componentCounts.entries()].filter(([, c]) => c >= 2)
  if (repeatComponents.length > 0) {
    patterns.push('This appears to be a recurring issue area for CH-401 based on historical work orders.')
  }

  return patterns
}

export function extractSuggestedActions(matches: SearchMatch[]): string[] {
  const actions = new Set<string>()
  for (const m of matches.slice(0, 3)) {
    actions.add(m.workOrder.actionTaken)
  }
  return [...actions]
}

export function generateChatResponse(
  _query: string,
  matches: SearchMatch[],
  confidence: ConfidenceLevel
): { message: string; refused: boolean } {
  if (confidence === 'none' || confidence === 'low') {
    return {
      refused: true,
      message:
        'I could not find a close historical match for this problem on CH-401. I am not able to suggest a fix without evidence from past work orders.\n\n**Recommended next steps:**\n- Escalate to maintenance supervisor\n- Consult OEM manual (Trane CVHE Series R)\n- Log a new work order in CMMS with symptoms observed\n- Perform hands-on diagnostics before replacing parts',
    }
  }

  const top = matches.slice(0, 3)
  const lines: string[] = []

  if (confidence === 'high') {
    lines.push('I found **highly similar** past cases on CH-401:')
  } else {
    lines.push('I found **moderately similar** past cases — review citations before acting:')
  }

  lines.push('')
  for (const m of top) {
    const wo = m.workOrder
    lines.push(
      `**${wo.id}** (${wo.date}) — ${wo.component} / ${wo.failureType}\n` +
        `Action taken: ${wo.actionTaken}\n` +
        `Summary: ${wo.summary}`
    )
    lines.push('')
  }

  return { message: lines.join('\n'), refused: false }
}

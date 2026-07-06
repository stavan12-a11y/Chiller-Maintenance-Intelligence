import { useRef, useState } from 'react'
import { AlertCircle, Bot, Send, User } from 'lucide-react'
import { COMPONENTS, workOrders } from '../data/workOrders'
import {
  extractPatterns,
  extractSuggestedActions,
  generateChatResponse,
  getConfidence,
  searchWorkOrders,
} from '../lib/search'
import type { ChatResponse, Component, ConfidenceLevel } from '../types'
import { WorkOrderCard } from './WorkOrderCard'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  response?: ChatResponse
}

const EXAMPLE_QUERIES = [
  'Chiller will not start, loud hum from starter',
  'CHWS temperature sensor reading erratic',
  'High condenser approach temperature',
  'Oil pressure low alarm on startup',
  'VFD communication fault',
  'Chiller short cycling overnight',
]

const confidenceBadge: Record<ConfidenceLevel, { label: string; class: string }> = {
  high: { label: 'High confidence', class: 'bg-emerald-100 text-emerald-800' },
  medium: { label: 'Medium confidence', class: 'bg-amber-100 text-amber-800' },
  low: { label: 'Low confidence', class: 'bg-orange-100 text-orange-800' },
  none: { label: 'No match', class: 'bg-red-100 text-red-800' },
}

function renderMarkdown(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    return part.split('\n').map((line, j, arr) => (
      <span key={`${i}-${j}`}>
        {line}
        {j < arr.length - 1 && <br />}
      </span>
    ))
  })
}

export function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content:
        'I can search CH-401 work order history to find similar past problems. Describe the issue you are seeing — I will cite specific work orders as evidence and refuse to guess if there is no close match.',
    },
  ])
  const [input, setInput] = useState('')
  const [componentFilter, setComponentFilter] = useState<Component | ''>('')
  const bottomRef = useRef<HTMLDivElement>(null)

  function handleSubmit(query: string) {
    if (!query.trim()) return

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: query }
    const matches = searchWorkOrders(workOrders, query, componentFilter)
    const confidence = getConfidence(matches)
    const { message, refused } = generateChatResponse(query, matches, confidence)

    const response: ChatResponse = {
      confidence,
      message,
      matches: matches.slice(0, 5),
      patterns: refused ? [] : extractPatterns(matches),
      suggestedActions: refused ? [] : extractSuggestedActions(matches),
      refused,
    }

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: message,
      response,
    }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setInput('')
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="flex h-[600px] flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    msg.role === 'user' ? 'bg-tamu-maroon text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === 'user' ? 'bg-tamu-maroon text-white' : 'bg-slate-50 text-slate-800'
                  }`}
                >
                  {msg.role === 'assistant' && msg.response && (
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${confidenceBadge[msg.response.confidence].class}`}
                      >
                        {confidenceBadge[msg.response.confidence].label}
                      </span>
                      {msg.response.refused && (
                        <span className="flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="h-3 w-3" /> No guess policy
                        </span>
                      )}
                    </div>
                  )}
                  <div className="leading-relaxed">{renderMarkdown(msg.content)}</div>

                  {msg.response && !msg.response.refused && msg.response.patterns.length > 0 && (
                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Patterns</p>
                      {msg.response.patterns.map((p, i) => (
                        <p key={i} className="text-sm text-slate-700">{renderMarkdown(p)}</p>
                      ))}
                    </div>
                  )}

                  {msg.response && !msg.response.refused && msg.response.suggestedActions.length > 0 && (
                    <div className="mt-3 border-t border-slate-200 pt-3">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Past actions (from cited WOs only)
                      </p>
                      <ul className="list-inside list-disc text-sm text-slate-700">
                        {msg.response.suggestedActions.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-200 p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSubmit(q)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 hover:border-tamu-maroon/30 hover:bg-tamu-maroon/5"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSubmit(input)
              }}
              className="flex gap-2"
            >
              <select
                value={componentFilter}
                onChange={(e) => setComponentFilter(e.target.value as Component | '')}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-tamu-maroon focus:outline-none"
              >
                <option value="">All components</option>
                {COMPONENTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe the problem (e.g. sensor reading erratic, chiller won't start)..."
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-tamu-maroon focus:outline-none focus:ring-2 focus:ring-tamu-maroon/20"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-tamu-maroon px-4 py-2 text-sm font-medium text-white hover:bg-tamu-maroon-dark"
              >
                <Send className="h-4 w-4" />
                Ask
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">How it works</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>1. Matches your query against WO summaries, actions, and components</li>
            <li>2. Ranks historical cases by relevance</li>
            <li>3. Cites specific WO IDs as evidence</li>
            <li>4. Refuses to guess when confidence is low</li>
          </ul>
        </div>

        {messages.length > 1 && messages[messages.length - 1].response?.matches.length ? (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Evidence — Matched Work Orders</h3>
            <div className="space-y-3">
              {messages[messages.length - 1].response!.matches.map((m) => (
                <WorkOrderCard
                  key={m.workOrder.id}
                  workOrder={m.workOrder}
                  highlight
                  matchScore={m.score}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

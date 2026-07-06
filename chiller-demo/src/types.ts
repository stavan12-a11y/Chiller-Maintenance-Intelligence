export type FailureType = 'PM' | 'Electrical' | 'Mechanical' | 'Controls' | 'Refrigerant'

export type Component =
  | 'Compressor'
  | 'Controls'
  | 'Sensors'
  | 'Oil System'
  | 'Condenser'
  | 'Evaporator'
  | 'Motor'
  | 'Refrigerant System'

export interface WorkOrder {
  id: string
  date: string
  failureType: FailureType
  component: Component
  actionTaken: string
  summary: string
}

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'none'

export interface SearchMatch {
  workOrder: WorkOrder
  score: number
  matchedTerms: string[]
  matchReasons: string[]
}

export interface ChatResponse {
  confidence: ConfidenceLevel
  message: string
  matches: SearchMatch[]
  patterns: string[]
  suggestedActions: string[]
  refused: boolean
}

export type View = 'dashboard' | 'work-orders' | 'browse' | 'assistant'

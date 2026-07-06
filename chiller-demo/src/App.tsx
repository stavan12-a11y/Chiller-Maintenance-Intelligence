import { useState } from 'react'
import { Layout } from './components/Layout'
import { Dashboard } from './components/Dashboard'
import { WorkOrderTable } from './components/WorkOrderTable'
import { Browse } from './components/Browse'
import { ChatAssistant } from './components/ChatAssistant'
import type { View } from './types'

function App() {
  const [view, setView] = useState<View>('dashboard')

  return (
    <Layout currentView={view} onNavigate={setView}>
      {view === 'dashboard' && <Dashboard />}
      {view === 'work-orders' && <WorkOrderTable />}
      {view === 'browse' && <Browse />}
      {view === 'assistant' && <ChatAssistant />}
    </Layout>
  )
}

export default App

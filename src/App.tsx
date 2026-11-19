import { useEffect, useState, useSyncExternalStore } from 'react'
import './App.css'
import { ChartEditor, type SaveStatus } from './components/ChartEditor'
import { ChartList } from './components/ChartList'
import { createChart, duplicateChart, type Chart } from './model'
import { loadCharts, saveCharts } from './storage'

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function useOpenChartId(): string | null {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const match = /^#\/chart\/(.+)$/.exec(hash)
  return match ? decodeURIComponent(match[1]) : null
}

function openChart(id: string | null) {
  window.location.hash = id ? `#/chart/${encodeURIComponent(id)}` : '#/'
}

export default function App() {
  const [charts, setCharts] = useState<Chart[]>(loadCharts)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')
  const openId = useOpenChartId()
  const openChartData = charts.find((c) => c.id === openId)

  useEffect(() => {
    document.title = openChartData ? `${openChartData.title} · Mandalart` : 'Mandalart'
  }, [openChartData])

  function commit(next: Chart[]) {
    setCharts(next)
    try {
      saveCharts(next)
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }

  function updateChart(next: Chart) {
    commit(charts.map((c) => (c.id === next.id ? next : c)))
  }

  function handleCreate(centralGoal?: string) {
    const chart = createChart(centralGoal)
    commit([chart, ...charts])
    openChart(chart.id)
  }

  function handleRename(id: string, title: string) {
    commit(charts.map((c) => (c.id === id ? { ...c, title, updatedAt: new Date().toISOString() } : c)))
  }

  function handleDuplicate(id: string) {
    const source = charts.find((c) => c.id === id)
    if (source) commit([duplicateChart(source), ...charts])
  }

  function handleDelete(id: string) {
    commit(charts.filter((c) => c.id !== id))
  }

  if (openChartData) {
    return <ChartEditor key={openChartData.id} chart={openChartData} saveStatus={saveStatus} onChange={updateChart} />
  }

  return (
    <ChartList
      charts={charts}
      onCreate={handleCreate}
      onRename={handleRename}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
    />
  )
}

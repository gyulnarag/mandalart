import { useState } from 'react'
import { exportChartPng } from '../exportPng'
import { CENTER, setCell, UNTITLED, type Chart } from '../model'
import { FocusView } from './FocusView'
import { FullGrid } from './FullGrid'

export type SaveStatus = 'saved' | 'error'
type View = 'grid' | 'focus'

const SMALL_SCREEN = '(max-width: 640px)'

type ChartEditorProps = {
  chart: Chart
  saveStatus: SaveStatus
  onChange: (chart: Chart) => void
}

function guidance(chart: Chart): string {
  if (!chart.centralGoal) return 'Start with your main goal in the center.'
  if (chart.subGoals.every((s) => !s)) return 'Add up to eight sub-goals around it. Each one becomes the center of its own block.'
  return 'Break each sub-goal into up to eight concrete actions in its block.'
}

export function ChartEditor({ chart, saveStatus, onChange }: ChartEditorProps) {
  const [view, setView] = useState<View>(() => (matchMedia(SMALL_SCREEN).matches ? 'focus' : 'grid'))
  const [block, setBlock] = useState(CENTER)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(false)
  // On a fresh chart, put the caret where the user should start: the goal, then sub-goal 1.
  const [autoFocusCell] = useState(() => {
    if (!chart.centralGoal) return CENTER
    return chart.subGoals.every((s) => !s) ? 0 : null
  })

  function handleCellChange(b: number, cell: number, value: string) {
    const next = setCell(chart, b, cell, value)
    // The title follows the central goal until the user gives it a name of its own.
    const titleFollowsGoal = chart.title === UNTITLED || chart.title === chart.centralGoal
    if (b === CENTER && cell === CENTER && titleFollowsGoal) next.title = next.centralGoal || UNTITLED
    onChange(next)
  }

  async function handleExport() {
    setExporting(true)
    setExportError(false)
    try {
      await exportChartPng(chart)
    } catch {
      setExportError(true)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="editor">
      <header className="editor-header">
        <a className="btn btn--ghost back-link" href="#/">
          <span aria-hidden="true">‹</span> All charts
        </a>
        <input
          className="title-input"
          value={chart.title}
          aria-label="Chart title"
          placeholder={UNTITLED}
          maxLength={80}
          onChange={(e) => onChange({ ...chart, title: e.target.value, updatedAt: new Date().toISOString() })}
          onBlur={() => {
            if (!chart.title.trim()) onChange({ ...chart, title: UNTITLED })
          }}
        />
        <div className="editor-actions">
          <span className={`save-status save-status--${saveStatus}`} role="status">
            {saveStatus === 'saved' ? 'All changes saved' : "Couldn't save. Export to keep a copy."}
          </span>
          <div className="segmented" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
              Grid
            </button>
            <button type="button" aria-pressed={view === 'focus'} onClick={() => setView('focus')}>
              Focus
            </button>
          </div>
          <button type="button" className="btn btn--primary" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Exporting…' : 'Export PNG'}
          </button>
        </div>
      </header>

      <p className="guidance">{guidance(chart)}</p>
      {exportError && (
        <p className="error" role="alert">
          The image couldn't be created. Please try again.
        </p>
      )}

      {view === 'grid' ? (
        <FullGrid
          chart={chart}
          autoFocusCell={autoFocusCell}
          onCellChange={handleCellChange}
          onBlockFocus={setBlock}
        />
      ) : (
        <FocusView
          chart={chart}
          block={block}
          autoFocusCell={autoFocusCell}
          onBlockChange={setBlock}
          onCellChange={handleCellChange}
        />
      )}
    </div>
  )
}

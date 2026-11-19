import { useState, type CSSProperties, type FormEvent } from 'react'
import { cellColors } from '../colors'
import { getCell, MAX_CELL_LENGTH, POSITIONS, UNTITLED, type Chart } from '../model'

type ChartListProps = {
  charts: Chart[]
  onCreate: (centralGoal?: string) => void
  onRename: (id: string, title: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function Thumbnail({ chart }: { chart: Chart }) {
  return (
    <div className="thumbnail" aria-hidden="true">
      {POSITIONS.map((block) => (
        <div key={block} className="thumbnail-block">
          {POSITIONS.map((cell) => (
            <span
              key={cell}
              className={getCell(chart, block, cell) ? 'is-filled' : undefined}
              style={{ '--cell-bg': cellColors(block, cell).bg } as CSSProperties}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function ChartCard({
  chart,
  onRename,
  onDuplicate,
  onDelete,
}: {
  chart: Chart
  onRename: (title: string) => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(chart.title)

  function submitRename(e: FormEvent) {
    e.preventDefault()
    onRename(draft.trim() || UNTITLED)
    setRenaming(false)
  }

  return (
    <li className="chart-card">
      <a className="chart-card-link" href={`#/chart/${chart.id}`} aria-label={`Open ${chart.title}`}>
        <Thumbnail chart={chart} />
      </a>
      <div className="chart-card-body">
        {renaming ? (
          <form onSubmit={submitRename} className="rename-form">
            <input
              autoFocus
              value={draft}
              maxLength={80}
              aria-label="Chart title"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setRenaming(false)
              }}
            />
            <button type="submit" className="btn btn--small">
              Save
            </button>
          </form>
        ) : (
          <h2 className="chart-card-title">
            <a href={`#/chart/${chart.id}`}>{chart.title}</a>
          </h2>
        )}
        <p className="chart-card-meta">Edited {dateFormat.format(new Date(chart.updatedAt))}</p>
        <div className="chart-card-actions">
          <button
            type="button"
            className="btn btn--small btn--ghost"
            onClick={() => {
              setDraft(chart.title)
              setRenaming(true)
            }}
          >
            Rename
          </button>
          <button type="button" className="btn btn--small btn--ghost" onClick={onDuplicate}>
            Duplicate
          </button>
          <button
            type="button"
            className="btn btn--small btn--ghost btn--danger"
            onClick={() => {
              if (confirm(`Delete "${chart.title}"? This can't be undone.`)) onDelete()
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  )
}

function EmptyState({ onCreate }: { onCreate: (centralGoal: string) => void }) {
  const [goal, setGoal] = useState('')

  return (
    <form
      className="empty-state"
      onSubmit={(e) => {
        e.preventDefault()
        onCreate(goal.trim())
      }}
    >
      <label htmlFor="first-goal" className="empty-state-prompt">
        What's your main goal?
      </label>
      <p className="empty-state-hint">
        It goes in the center of your chart. Next you'll add eight sub-goals around it, then eight actions for each.
      </p>
      <div className="empty-state-row">
        <input
          id="first-goal"
          autoFocus
          value={goal}
          maxLength={MAX_CELL_LENGTH}
          placeholder="e.g. Run a marathon"
          onChange={(e) => setGoal(e.target.value)}
        />
        <button type="submit" className="btn btn--primary">
          Start chart
        </button>
      </div>
    </form>
  )
}

export function ChartList({ charts, onCreate, onRename, onDuplicate, onDelete }: ChartListProps) {
  const sorted = [...charts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <main className="chart-list">
      <header className="chart-list-header">
        <h1>Mandalart</h1>
        {charts.length > 0 && (
          <button type="button" className="btn btn--primary" onClick={() => onCreate()}>
            New chart
          </button>
        )}
      </header>

      {charts.length === 0 ? (
        <EmptyState onCreate={onCreate} />
      ) : (
        <>
          <ul className="chart-grid">
            {sorted.map((chart) => (
              <ChartCard
                key={chart.id}
                chart={chart}
                onRename={(title) => onRename(chart.id, title)}
                onDuplicate={() => onDuplicate(chart.id)}
                onDelete={() => onDelete(chart.id)}
              />
            ))}
          </ul>
          <p className="storage-note">
            Charts are saved in this browser only. Export a PNG to keep a copy elsewhere.
          </p>
        </>
      )}
    </main>
  )
}

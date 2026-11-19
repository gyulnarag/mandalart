import { useEffect, useRef, type CSSProperties } from 'react'
import { cellColors } from '../colors'
import { blockLabel, blockName, CENTER, getCell, POSITIONS, slotOf, type Chart } from '../model'
import { Cell } from './Cell'
import { cellDomId, focusCell, type Direction } from './cellFocus'

const ID_PREFIX = 'focus'

/** Blocks in the order the prev/next buttons walk through them: center first, then sub-goals 1–8. */
const BLOCK_ORDER = [CENTER, 0, 1, 2, 3, 5, 6, 7, 8]

type FocusViewProps = {
  chart: Chart
  block: number
  autoFocusCell: number | null
  onBlockChange: (block: number) => void
  onCellChange: (block: number, cell: number, value: string) => void
}

function neighbor(pos: number, direction: Direction): number | null {
  const row = Math.floor(pos / 3)
  const col = pos % 3
  switch (direction) {
    case 'up':
      return row > 0 ? pos - 3 : null
    case 'down':
      return row < 2 ? pos + 3 : null
    case 'left':
      return col > 0 ? pos - 1 : null
    case 'right':
      return col < 2 ? pos + 1 : null
  }
}

/** The cell on the opposite edge, used when arrowing across into an adjacent block. */
function wrapAround(cell: number, direction: Direction): number {
  switch (direction) {
    case 'up':
      return cell + 6
    case 'down':
      return cell - 6
    case 'left':
      return cell + 2
    case 'right':
      return cell - 2
  }
}

export function FocusView({ chart, block, autoFocusCell, onBlockChange, onCellChange }: FocusViewProps) {
  const pendingFocus = useRef<number | null>(null)

  useEffect(() => {
    if (pendingFocus.current === null) return
    focusCell(cellDomId(ID_PREFIX, block, pendingFocus.current))
    pendingFocus.current = null
  }, [block])

  function move(cell: number, direction: Direction) {
    const next = neighbor(cell, direction)
    if (next !== null) {
      focusCell(cellDomId(ID_PREFIX, block, next))
      return
    }
    const nextBlock = neighbor(block, direction)
    if (nextBlock === null) return
    pendingFocus.current = wrapAround(cell, direction)
    onBlockChange(nextBlock)
  }

  const index = BLOCK_ORDER.indexOf(block)
  const prev = BLOCK_ORDER[(index + BLOCK_ORDER.length - 1) % BLOCK_ORDER.length]
  const next = BLOCK_ORDER[(index + 1) % BLOCK_ORDER.length]

  return (
    <div className="focus-view">
      <div className="focus-nav">
        <button type="button" className="btn btn--ghost" onClick={() => onBlockChange(prev)}>
          <span aria-hidden="true">‹</span> Prev
        </button>
        <h2 className="focus-title">
          <span className="focus-eyebrow">{blockLabel(block)}</span>
          <span className="focus-name">{blockName(chart, block)}</span>
        </h2>
        <button type="button" className="btn btn--ghost" onClick={() => onBlockChange(next)}>
          Next <span aria-hidden="true">›</span>
        </button>
      </div>

      <div
        role="group"
        aria-label={`${blockLabel(block)}: ${blockName(chart, block)}`}
        className={`block block--focus${block === CENTER ? ' block--center' : ''}`}
      >
        {POSITIONS.map((cell) => (
          <Cell
            key={cell}
            id={cellDomId(ID_PREFIX, block, cell)}
            block={block}
            cell={cell}
            value={getCell(chart, block, cell)}
            muted={block !== CENTER && cell !== CENTER && !chart.subGoals[slotOf(block)]}
            autoFocus={block === CENTER && cell === autoFocusCell}
            onChange={(value) => onCellChange(block, cell, value)}
            onMove={(direction) => move(cell, direction)}
          />
        ))}
      </div>

      <nav className="minimap" aria-label="Blocks">
        {POSITIONS.map((b) => (
          <button
            key={b}
            type="button"
            className="minimap-block"
            style={{ '--cell-bg': cellColors(b, CENTER).bg, '--cell-ink': cellColors(b, CENTER).ink } as CSSProperties}
            aria-label={`${blockLabel(b)}: ${blockName(chart, b)}`}
            aria-current={b === block ? 'true' : undefined}
            onClick={() => onBlockChange(b)}
          >
            <span aria-hidden="true">{b === CENTER ? '★' : slotOf(b) + 1}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

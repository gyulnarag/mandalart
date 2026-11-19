import {
  blockLabel,
  blockName,
  CENTER,
  fromGridPosition,
  getCell,
  gridPosition,
  POSITIONS,
  slotOf,
  type Chart,
} from '../model'
import { Cell } from './Cell'
import { cellDomId, focusCell, type Direction } from './cellFocus'

const ID_PREFIX = 'grid'

type FullGridProps = {
  chart: Chart
  autoFocusCell: number | null
  onCellChange: (block: number, cell: number, value: string) => void
  onBlockFocus: (block: number) => void
}

const STEP: Record<Direction, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
}

export function FullGrid({ chart, autoFocusCell, onCellChange, onBlockFocus }: FullGridProps) {
  function move(block: number, cell: number, direction: Direction) {
    const [row, col] = gridPosition(block, cell)
    const [dr, dc] = STEP[direction]
    const r = row + dr
    const c = col + dc
    if (r < 0 || r > 8 || c < 0 || c > 8) return
    const [nextBlock, nextCell] = fromGridPosition(r, c)
    focusCell(cellDomId(ID_PREFIX, nextBlock, nextCell))
  }

  return (
    <div className="full-grid-scroll">
      <div className="full-grid">
        <div className="full-grid-blocks">
          {POSITIONS.map((block) => (
            <div
              key={block}
              role="group"
              aria-label={`${blockLabel(block)}: ${blockName(chart, block)}`}
              className={`block${block === CENTER ? ' block--center' : ''}`}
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
                  onMove={(direction) => move(block, cell, direction)}
                  onFocus={() => onBlockFocus(block)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export type Chart = {
  id: string
  title: string
  centralGoal: string
  subGoals: string[]
  actions: string[][]
  createdAt: string
  updatedAt: string
}

export type CellKind = 'central' | 'subGoal' | 'mirror' | 'action'

/** Blocks and cells are both indexed 0–8 in row-major order; 4 is the middle. */
export const CENTER = 4
export const SLOTS = 8
export const MAX_CELL_LENGTH = 60
export const UNTITLED = 'Untitled chart'
export const POSITIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const

/** Maps a non-center 0–8 position to its 0–7 sub-goal/action slot. */
export function slotOf(pos: number): number {
  return pos < CENTER ? pos : pos - 1
}

export function cellKind(block: number, cell: number): CellKind {
  if (block === CENTER) return cell === CENTER ? 'central' : 'subGoal'
  return cell === CENTER ? 'mirror' : 'action'
}

export function getCell(chart: Chart, block: number, cell: number): string {
  switch (cellKind(block, cell)) {
    case 'central':
      return chart.centralGoal
    case 'subGoal':
      return chart.subGoals[slotOf(cell)]
    case 'mirror':
      return chart.subGoals[slotOf(block)]
    case 'action':
      return chart.actions[slotOf(block)][slotOf(cell)]
  }
}

export function setCell(chart: Chart, block: number, cell: number, value: string): Chart {
  const text = value.replace(/\s*\n\s*/g, ' ').slice(0, MAX_CELL_LENGTH)
  const next: Chart = { ...chart, updatedAt: new Date().toISOString() }
  switch (cellKind(block, cell)) {
    case 'central':
      next.centralGoal = text
      break
    case 'subGoal':
    case 'mirror': {
      const slot = slotOf(block === CENTER ? cell : block)
      next.subGoals = chart.subGoals.map((s, i) => (i === slot ? text : s))
      break
    }
    case 'action': {
      const slot = slotOf(block)
      const action = slotOf(cell)
      next.actions = chart.actions.map((row, i) =>
        i === slot ? row.map((a, j) => (j === action ? text : a)) : row,
      )
      break
    }
  }
  return next
}

export function cellLabel(block: number, cell: number): string {
  switch (cellKind(block, cell)) {
    case 'central':
      return 'Central goal'
    case 'subGoal':
      return `Sub-goal ${slotOf(cell) + 1}`
    case 'mirror':
      return `Block ${slotOf(block) + 1}, sub-goal`
    case 'action':
      return `Block ${slotOf(block) + 1}, action ${slotOf(cell) + 1}`
  }
}

export function cellPlaceholder(block: number, cell: number): string {
  switch (cellKind(block, cell)) {
    case 'central':
      return "What's your main goal?"
    case 'subGoal':
      return `Sub-goal ${slotOf(cell) + 1}`
    case 'mirror':
      return `Sub-goal ${slotOf(block) + 1}`
    case 'action':
      return 'Action'
  }
}

export function blockName(chart: Chart, block: number): string {
  if (block === CENTER) return chart.centralGoal || 'Main goal'
  const slot = slotOf(block)
  return chart.subGoals[slot] || `Sub-goal ${slot + 1}`
}

export function blockLabel(block: number): string {
  return block === CENTER ? 'Center block' : `Block ${slotOf(block) + 1}`
}

/** Row/column of a cell within the full 9×9 grid. */
export function gridPosition(block: number, cell: number): [number, number] {
  return [Math.floor(block / 3) * 3 + Math.floor(cell / 3), (block % 3) * 3 + (cell % 3)]
}

export function fromGridPosition(row: number, col: number): [number, number] {
  return [Math.floor(row / 3) * 3 + Math.floor(col / 3), (row % 3) * 3 + (col % 3)]
}

function emptySlots(): string[] {
  return Array.from({ length: SLOTS }, () => '')
}

export function createChart(centralGoal = ''): Chart {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: centralGoal || UNTITLED,
    centralGoal: centralGoal.slice(0, MAX_CELL_LENGTH),
    subGoals: emptySlots(),
    actions: Array.from({ length: SLOTS }, emptySlots),
    createdAt: now,
    updatedAt: now,
  }
}

export function duplicateChart(chart: Chart): Chart {
  const now = new Date().toISOString()
  return {
    ...structuredClone(chart),
    id: crypto.randomUUID(),
    title: `${chart.title} (copy)`,
    createdAt: now,
    updatedAt: now,
  }
}

function toSlots(value: unknown): string[] {
  const list = Array.isArray(value) ? value : []
  return Array.from({ length: SLOTS }, (_, i) =>
    typeof list[i] === 'string' ? list[i].slice(0, MAX_CELL_LENGTH) : '',
  )
}

/** Coerces stored data into a well-formed chart, or returns null if unusable. */
export function normalizeChart(raw: unknown): Chart | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (typeof r.id !== 'string') return null
  const now = new Date().toISOString()
  const actions = Array.isArray(r.actions) ? r.actions : []
  return {
    id: r.id,
    title: typeof r.title === 'string' ? r.title : UNTITLED,
    centralGoal: typeof r.centralGoal === 'string' ? r.centralGoal : '',
    subGoals: toSlots(r.subGoals),
    actions: Array.from({ length: SLOTS }, (_, i) => toSlots(actions[i])),
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : now,
  }
}

import { cellKind, slotOf } from './model'

export const INK = '#1f1d24'
export const ACCENT = '#3b2c85'
export const ACCENT_INK = '#ffffff'

/** One hue per sub-goal slot: a light tint for actions, a stronger shade for the sub-goal itself. */
const PALETTE: { tint: string; strong: string }[] = [
  { tint: '#fde6e4', strong: '#f6bdb7' },
  { tint: '#fdefd3', strong: '#f3d08f' },
  { tint: '#edf4d6', strong: '#cde09a' },
  { tint: '#dcf1e2', strong: '#a5d9b4' },
  { tint: '#d8eff1', strong: '#98d2d8' },
  { tint: '#dfe8fb', strong: '#aec6f1' },
  { tint: '#ebe3fa', strong: '#c8b6ef' },
  { tint: '#f9e1f1', strong: '#ebb4d8' },
]

export function cellColors(block: number, cell: number): { bg: string; ink: string } {
  switch (cellKind(block, cell)) {
    case 'central':
      return { bg: ACCENT, ink: ACCENT_INK }
    case 'subGoal':
      return { bg: PALETTE[slotOf(cell)].strong, ink: INK }
    case 'mirror':
      return { bg: PALETTE[slotOf(block)].strong, ink: INK }
    case 'action':
      return { bg: PALETTE[slotOf(block)].tint, ink: INK }
  }
}

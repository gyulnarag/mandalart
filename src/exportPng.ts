import { cellColors } from './colors'
import { cellKind, getCell, POSITIONS, type Chart } from './model'

const FONT_FAMILY = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const PADDING = 64
const HEADER = 120
const GRID = 1944
const BLOCK_GAP = 24
const CELL_GAP = 8
const CELL = (GRID - 2 * BLOCK_GAP - 6 * CELL_GAP) / 9
const CELL_PADDING = 14

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate
      continue
    }
    if (line) lines.push(line)
    line = ''
    // Hard-break words that are wider than the cell on their own.
    let rest = word
    while (ctx.measureText(rest).width > maxWidth) {
      let cut = rest.length - 1
      while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut--
      lines.push(rest.slice(0, cut))
      rest = rest.slice(cut)
    }
    line = rest
  }
  if (line) lines.push(line)
  return lines
}

function drawCellText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  weight: number,
  startSize: number,
) {
  const inner = CELL - CELL_PADDING * 2
  let size = startSize
  let lines: string[] = []
  for (;;) {
    ctx.font = `${weight} ${size}px ${FONT_FAMILY}`
    lines = wrapText(ctx, text, inner)
    if (lines.length * size * 1.2 <= inner || size <= 14) break
    size -= 2
  }
  const lineHeight = size * 1.2
  const top = y + CELL / 2 - (lines.length * lineHeight) / 2 + lineHeight / 2
  lines.forEach((l, i) => ctx.fillText(l, x + CELL / 2, top + i * lineHeight, inner))
}

function renderChart(chart: Chart): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = GRID + PADDING * 2
  canvas.height = GRID + PADDING * 2 + HEADER
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#1f1d24'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = `600 56px ${FONT_FAMILY}`
  ctx.fillText(chart.title, PADDING, PADDING + HEADER / 2 - 16, GRID)

  ctx.textAlign = 'center'
  const blockSpan = 3 * CELL + 2 * CELL_GAP + BLOCK_GAP
  for (const block of POSITIONS) {
    for (const cell of POSITIONS) {
      const x = PADDING + (block % 3) * blockSpan + (cell % 3) * (CELL + CELL_GAP)
      const y = PADDING + HEADER + Math.floor(block / 3) * blockSpan + Math.floor(cell / 3) * (CELL + CELL_GAP)
      const { bg, ink } = cellColors(block, cell)
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.roundRect(x, y, CELL, CELL, 12)
      ctx.fill()

      const text = getCell(chart, block, cell)
      if (!text) continue
      const kind = cellKind(block, cell)
      ctx.fillStyle = ink
      drawCellText(
        ctx,
        text,
        x,
        y,
        kind === 'action' ? 400 : 650,
        kind === 'central' ? 34 : kind === 'action' ? 26 : 28,
      )
    }
  }
  return canvas
}

function fileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return `${slug || 'mandalart'}.png`
}

export async function exportChartPng(chart: Chart): Promise<void> {
  const canvas = renderChart(chart)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not create the image')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName(chart.title)
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

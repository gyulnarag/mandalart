export type Direction = 'up' | 'down' | 'left' | 'right'

export function cellDomId(prefix: string, block: number, cell: number): string {
  return `${prefix}-${block}-${cell}`
}

export function focusCell(id: string) {
  const el = document.getElementById(id)
  if (!(el instanceof HTMLTextAreaElement)) return
  el.focus()
  el.setSelectionRange(el.value.length, el.value.length)
}

import { normalizeChart, type Chart } from './model'

const STORAGE_KEY = 'mandalart:charts:v1'

export function loadCharts(): Chart[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error('Unexpected chart data')
    return parsed.map(normalizeChart).filter((c): c is Chart => c !== null)
  } catch {
    // Keep unreadable data around so the next save can't silently destroy it.
    if (raw) {
      try {
        localStorage.setItem(`${STORAGE_KEY}:unreadable:${Date.now()}`, raw)
      } catch {
        // Storage unavailable; nothing more we can do.
      }
    }
    return []
  }
}

/** Throws if the browser refuses the write (quota exceeded, storage disabled). */
export function saveCharts(charts: Chart[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(charts))
}

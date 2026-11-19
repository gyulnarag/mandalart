import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { cellColors } from '../colors'
import { cellKind, cellLabel, cellPlaceholder, MAX_CELL_LENGTH } from '../model'
import type { Direction } from './cellFocus'

type CellProps = {
  id: string
  block: number
  cell: number
  value: string
  muted?: boolean
  autoFocus?: boolean
  onChange: (value: string) => void
  onMove: (direction: Direction) => void
  onFocus?: () => void
}

export function Cell({ id, block, cell, value, muted, autoFocus, onChange, onMove, onFocus }: CellProps) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const kind = cellKind(block, cell)
  const { bg, ink } = cellColors(block, cell)

  // Grow the textarea to fit its text so short entries sit vertically centered in the cell.
  useLayoutEffect(() => {
    const el = ref.current
    const box = el?.parentElement
    if (!el || !box) return
    const fit = () => {
      const style = getComputedStyle(box)
      const available = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
      el.style.height = '0px'
      // Placeholders don't count toward scrollHeight, so measure them as if they were the value.
      const measuringPlaceholder = el.value === ''
      if (measuringPlaceholder) el.value = el.placeholder
      el.style.height = `${Math.min(el.scrollHeight, available)}px`
      if (measuringPlaceholder) el.value = ''
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [value])

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing) return
    const el = e.currentTarget
    const collapsed = el.selectionStart === el.selectionEnd
    let direction: Direction | null = null
    switch (e.key) {
      case 'ArrowUp':
        direction = 'up'
        break
      case 'ArrowDown':
        direction = 'down'
        break
      case 'Enter':
        e.preventDefault()
        direction = e.shiftKey ? 'up' : 'down'
        break
      case 'ArrowLeft':
        if (collapsed && el.selectionStart === 0) direction = 'left'
        break
      case 'ArrowRight':
        if (collapsed && el.selectionEnd === el.value.length) direction = 'right'
        break
      case 'Escape':
        el.blur()
        return
    }
    if (direction && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      onMove(direction)
    }
  }

  return (
    <div
      className={`cell cell--${kind}${muted ? ' cell--muted' : ''}`}
      style={{ '--cell-bg': bg, '--cell-ink': ink } as CSSProperties}
    >
      <textarea
        ref={ref}
        id={id}
        rows={1}
        value={value}
        maxLength={MAX_CELL_LENGTH}
        placeholder={cellPlaceholder(block, cell)}
        aria-label={cellLabel(block, cell)}
        spellCheck
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
      />
    </div>
  )
}

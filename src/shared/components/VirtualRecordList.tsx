import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useLayoutEffect, useRef, useState } from 'react'
import type * as React from 'react'

import { cn } from '#/shared/utils/cn'

// 48px cover + 2 x py-3 + 1px hairline
export const RECORD_ROW_HEIGHT = 73
const OVERSCAN = 6

interface VirtualRecordListProps<TRecord> extends Omit<
  React.ComponentProps<'ul'>,
  'children'
> {
  records: TRecord[]
  recordKey: (record: TRecord) => string | number
  /** A row, inside its list item */
  renderRecord: (record: TRecord) => React.ReactNode
}

// RecordList for long lists: scrolls with the window and mounts only the rows
// near the viewport. Rows are a fixed height, so none is measured.
export const VirtualRecordList = <TRecord,>({
  records,
  recordKey,
  renderRecord,
  className,
  ...props
}: VirtualRecordListProps<TRecord>) => {
  const listRef = useRef<HTMLUListElement>(null)
  // Where the list starts in the page: the title and filters scroll above it
  const [scrollMargin, setScrollMargin] = useState(0)

  // Content above can change height after mount (chips wrapping, a font
  // loading, a banner going away): measure again when the page reflows
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current
      if (list) {
        setScrollMargin(list.getBoundingClientRect().top + window.scrollY)
      }
    }
    measure()
    window.addEventListener('resize', measure)
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(measure)
    observer?.observe(document.body)
    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [])

  const virtualizer = useWindowVirtualizer({
    count: records.length,
    estimateSize: () => RECORD_ROW_HEIGHT,
    overscan: OVERSCAN,
    scrollMargin,
    getItemKey: (index) => recordKey(records[index]),
  })

  return (
    <ul
      ref={listRef}
      className={cn(
        'relative transition-opacity duration-160 ease-fade aria-busy:opacity-50',
        className,
      )}
      style={{ height: virtualizer.getTotalSize() }}
      {...props}
    >
      {virtualizer.getVirtualItems().map((item) => (
        <li
          key={item.key}
          aria-setsize={records.length}
          aria-posinset={item.index + 1}
          className={cn(
            'absolute top-0 left-0 w-full border-b border-border',
            // Drawn outside the row so the border doesn't shrink its content
            item.index === 0 &&
              'before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-border',
          )}
          style={{
            height: item.size,
            transform: `translateY(${item.start - scrollMargin}px)`,
          }}
        >
          {renderRecord(records[item.index])}
        </li>
      ))}
    </ul>
  )
}

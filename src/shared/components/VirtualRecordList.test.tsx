// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { VirtualRecordList } from './VirtualRecordList'

const RECORDS = Array.from({ length: 1000 }, (_, i) => ({ id: i + 1 }))

const renderList = (records = RECORDS) =>
  render(
    <VirtualRecordList
      records={records}
      recordKey={(r) => r.id}
      renderRecord={(r) => `Record ${r.id}`}
    />,
  )

// jsdom has no layout: its window is 768px tall, so about ten 73px rows show
describe('VirtualRecordList', () => {
  it('mounts only the rows near the viewport', async () => {
    renderList()

    const items = await screen.findAllByRole('listitem')
    expect(items.length).toBeGreaterThan(5)
    expect(items.length).toBeLessThan(40)
    expect(items[0].textContent).toBe('Record 1')
  })

  it('gives each row its place in the whole list', async () => {
    renderList()

    const items = await screen.findAllByRole('listitem')
    expect(items[0].getAttribute('aria-setsize')).toBe('1000')
    expect(items[0].getAttribute('aria-posinset')).toBe('1')
    expect(items[2].getAttribute('aria-posinset')).toBe('3')
  })

  it('lays rows out at a fixed height, with a hairline on each', async () => {
    renderList()

    const items = await screen.findAllByRole('listitem')
    expect(items[1].style.transform).toContain('73px')
    expect(items[1].className).toMatch(/border-b/)
  })

  it('draws the top hairline outside the first row, keeping its 72px content', async () => {
    renderList()

    const items = await screen.findAllByRole('listitem')
    expect(items[0].className).not.toMatch(/(^|\s)border-t/)
    expect(items[0].className).toMatch(/before:-top-px/)
  })

  it('sizes the list for every record, mounted or not', async () => {
    renderList()

    const list = (await screen.findAllByRole('listitem'))[0].parentElement
    expect(list?.style.height).toBe(`${1000 * 73}px`)
  })
})

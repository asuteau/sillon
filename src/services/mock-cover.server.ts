/**
 * Deterministic local covers for mock mode: a colour block with the record's
 * title, as an SVG data URI. Same input, same image; no network.
 */

const hash = (text: string): number => {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619)
  return h >>> 0
}

const escapeXml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const truncate = (text: string, max: number): string =>
  Array.from(text).slice(0, max).join('')

export const mockCoverDataUri = (artist: string, title: string): string => {
  const h = hash(`${artist}\n${title}`)
  const hue = h % 360
  const hue2 = (hue + 40 + ((h >> 8) % 60)) % 360
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 55% 38%)"/><stop offset="1" stop-color="hsl(${hue2} 60% 24%)"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="420" cy="180" r="90" fill="hsl(${hue2} 70% 62%)" opacity=".55"/><text x="40" y="480" font-family="sans-serif" font-size="44" font-weight="700" fill="#fff">${escapeXml(truncate(title, 22))}</text><text x="40" y="535" font-family="sans-serif" font-size="30" fill="#fff" opacity=".8">${escapeXml(truncate(artist, 28))}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

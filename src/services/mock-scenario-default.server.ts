import type { MockCopy, MockRelease } from './mock-release.server'

/** What a scenario hands the store: the catalog and who owns / wants what */
export interface Scenario {
  releases: MockRelease[]
  copies: MockCopy[]
  wants: { releaseId: number; dateAdded: string }[]
}

const LP = [{ name: 'Vinyl', qty: '1', descriptions: ['LP', 'Album'] }]
const LP2 = [{ name: 'Vinyl', qty: '2', descriptions: ['LP', 'Album'] }]

interface Spec {
  id: number
  master?: number
  artist: string
  artistId: number
  title: string
  year: number
  country?: string
  styles: string[]
  label: string
  catno: string
  formats?: MockRelease['formats']
  anv?: string
  cover?: boolean
  barcode?: string
}

const release = (s: Spec): MockRelease => ({
  id: s.id,
  masterId: s.master,
  title: s.title,
  year: s.year,
  country: s.country ?? 'Europe',
  artists: [{ id: s.artistId, name: s.artist, anv: s.anv }],
  styles: s.styles,
  formats: s.formats ?? LP,
  labels: [{ name: s.label, catno: s.catno }],
  hasCover: s.cover ?? true,
  barcode: s.barcode,
})

// Scannable barcodes. Owned: also matches the reissue 1031, so a scan has two
// matches. Not in the Collection nor the Wantlist: 1032. Unknown: matches nothing (not found)
export const BARCODE_OWNED = '5099902761428'
export const BARCODE_NOT_IN_COLLECTION = '0602537123456'
export const BARCODE_UNKNOWN = '0000000000000'

// Hand-written, stable ids: a driver can name a Release across resets
export const defaultReleases: MockRelease[] = [
  release({
    id: 1001,
    barcode: BARCODE_OWNED,
    master: 2001,
    artist: 'Talk Talk',
    artistId: 3001,
    title: 'Spirit of Eden',
    year: 1988,
    styles: ['Art Rock', 'Post Rock'],
    label: 'Parlophone',
    catno: 'PCSD 105',
  }),
  release({
    id: 1002,
    master: 2002,
    artist: 'Talk Talk',
    artistId: 3001,
    title: 'Laughing Stock',
    year: 1991,
    styles: ['Post Rock'],
    label: 'Verve',
    catno: '849 508-1',
  }),
  release({
    id: 1003,
    master: 2003,
    artist: 'Radiohead',
    artistId: 3002,
    title: 'Kid A',
    year: 2000,
    styles: ['Experimental', 'IDM'],
    label: 'Parlophone',
    catno: 'EMD 5340',
    formats: LP2,
  }),
  release({
    id: 1004,
    master: 2004,
    artist: 'Radiohead',
    artistId: 3002,
    title: 'In Rainbows',
    year: 2007,
    styles: ['Alternative Rock'],
    label: 'XL Recordings',
    catno: 'XLLP324',
    formats: LP2,
  }),
  release({
    id: 1005,
    master: 2005,
    artist: 'Miles Davis',
    artistId: 3003,
    title: 'Kind of Blue',
    year: 1959,
    country: 'US',
    styles: ['Modal', 'Cool Jazz'],
    label: 'Columbia',
    catno: 'CL 1355',
  }),
  release({
    id: 1006,
    master: 2006,
    artist: 'John Coltrane',
    artistId: 3004,
    title: 'A Love Supreme',
    year: 1965,
    country: 'US',
    styles: ['Free Jazz', 'Modal'],
    label: 'Impulse!',
    catno: 'A-77',
  }),
  release({
    id: 1007,
    master: 2007,
    artist: 'Boards of Canada',
    artistId: 3005,
    title: 'Music Has the Right to Children',
    year: 1998,
    country: 'UK',
    styles: ['IDM', 'Ambient'],
    label: 'Warp Records',
    catno: 'WARPLP55',
    formats: LP2,
  }),
  release({
    id: 1008,
    master: 2008,
    artist: 'Aphex Twin',
    artistId: 3006,
    title: 'Selected Ambient Works 85-92',
    year: 1992,
    country: 'UK',
    styles: ['Ambient', 'Techno'],
    label: 'Apollo',
    catno: 'AMB 3922 LP',
    formats: LP2,
  }),
  release({
    id: 1009,
    master: 2009,
    artist: 'Nirvana (2)',
    artistId: 3007,
    title: 'Nevermind',
    year: 1991,
    country: 'US',
    styles: ['Grunge'],
    label: 'DGC',
    catno: 'DGC-24425',
  }),
  release({
    id: 1010,
    master: 2010,
    artist: 'Joni Mitchell',
    artistId: 3008,
    title: 'Blue',
    year: 1971,
    country: 'US',
    styles: ['Folk Rock'],
    label: 'Reprise Records',
    catno: 'MS 2038',
  }),
  release({
    id: 1011,
    master: 2011,
    artist: 'Stereolab',
    artistId: 3009,
    title: 'Dots and Loops',
    year: 1997,
    country: 'UK',
    styles: ['Indie Rock', 'Lounge'],
    label: 'Duophonic Ultra High Frequency Disks',
    catno: 'D-UHF-D14',
    formats: LP2,
  }),
  release({
    id: 1012,
    master: 2012,
    artist: 'Kraftwerk',
    artistId: 3010,
    title: 'Trans-Europe Express',
    year: 1977,
    country: 'Germany',
    styles: ['Electro', 'Synth-pop'],
    label: 'Kling Klang',
    catno: '1C 064-82 306',
  }),
  release({
    id: 1013,
    master: 2013,
    artist: 'Portishead',
    artistId: 3011,
    title: 'Dummy',
    year: 1994,
    country: 'UK',
    styles: ['Trip Hop'],
    label: 'Go! Beat',
    catno: '828 553-1',
  }),
  release({
    id: 1014,
    master: 2014,
    artist: 'Massive Attack',
    artistId: 3012,
    title: 'Mezzanine',
    year: 1998,
    country: 'UK',
    styles: ['Trip Hop'],
    label: 'Virgin',
    catno: 'WBRLP 5',
    formats: LP2,
  }),
  release({
    id: 1015,
    master: 2015,
    artist: 'Fela Kuti',
    artistId: 3013,
    title: 'Zombie',
    year: 1977,
    country: 'Nigeria',
    styles: ['Afrobeat'],
    label: 'Coconut Records',
    catno: 'CLP 6',
  }),
  release({
    id: 1016,
    master: 2016,
    artist: 'Björk',
    artistId: 3014,
    title: 'Homogenic',
    year: 1997,
    styles: ['Electronic', 'Art Pop'],
    label: 'One Little Independent Records',
    catno: 'TPLP 51',
  }),
  release({
    id: 1017,
    master: 2017,
    artist: 'My Bloody Valentine',
    artistId: 3015,
    title: 'Loveless',
    year: 1991,
    country: 'UK',
    styles: ['Shoegaze'],
    label: 'Creation Records',
    catno: 'CRELP 060',
  }),
  release({
    id: 1018,
    master: 2018,
    artist: 'Sade',
    artistId: 3016,
    title: 'Love Deluxe',
    year: 1992,
    styles: ['Smooth Jazz', 'Soul'],
    label: 'Epic',
    catno: 'EPC 471941 1',
  }),
  release({
    id: 1019,
    master: 2019,
    artist: 'Burial',
    artistId: 3017,
    title: 'Untrue',
    year: 2007,
    country: 'UK',
    styles: ['Dubstep', '2-Step'],
    label: 'Hyperdub',
    catno: 'HDBLP002',
    formats: LP2,
  }),
  release({
    id: 1020,
    master: 2020,
    artist: 'Herbie Hancock',
    artistId: 3018,
    title: 'Head Hunters',
    year: 1973,
    country: 'US',
    styles: ['Jazz-Funk'],
    label: 'Columbia',
    catno: 'KC 32731',
  }),
  release({
    id: 1021,
    master: 2021,
    artist: 'Pink Floyd',
    artistId: 3019,
    title: 'The Dark Side of the Moon',
    year: 1973,
    country: 'UK',
    styles: ['Prog Rock'],
    label: 'Harvest',
    catno: 'SHVL 804',
  }),
  release({
    id: 1022,
    master: 2022,
    artist: 'Can',
    artistId: 3020,
    title: 'Tago Mago',
    year: 1971,
    country: 'Germany',
    styles: ['Krautrock'],
    label: 'United Artists Records',
    catno: 'UAS 29 211/2',
    formats: LP2,
  }),
  release({
    id: 1023,
    master: 2023,
    artist: 'Daft Punk',
    artistId: 3021,
    title: 'Discovery',
    year: 2001,
    country: 'France',
    styles: ['House', 'Disco'],
    label: 'Virgin',
    catno: 'V 2940',
    formats: LP2,
  }),
  release({
    id: 1024,
    master: 2024,
    artist: 'Nina Simone',
    artistId: 3022,
    title: 'Pastel Blues',
    year: 1965,
    country: 'US',
    styles: ['Soul-Jazz', 'Blues'],
    label: 'Philips',
    catno: 'PHS 600-210',
  }),
  // CJK: title and artist, Japanese pressing
  release({
    id: 1025,
    master: 2025,
    artist: '坂本龍一',
    artistId: 3023,
    title: '音楽図鑑',
    year: 1984,
    country: 'Japan',
    styles: ['Synth-pop', 'Ambient'],
    label: 'Midi Inc.',
    catno: 'MIL-1002',
  }),
  release({
    id: 1026,
    master: 2026,
    artist: '久石譲',
    artistId: 3024,
    title: '風の谷のナウシカ',
    year: 1984,
    country: 'Japan',
    styles: ['Soundtrack', 'Score'],
    label: 'Tokuma Japan Communications',
    catno: 'ANL-1010',
    anv: '久石 譲',
  }),
  // No Master: a one-off pressing Discogs groups under nothing
  release({
    id: 1027,
    artist: 'Les Rita Mitsouko',
    artistId: 3025,
    title: 'Marcia Baïla (Live Bootleg)',
    year: 1984,
    country: 'France',
    styles: ['New Wave'],
    label: 'Not On Label',
    catno: 'NONE-01',
  }),
  // No cover: Discogs has no image, Deezer no match
  release({
    id: 1028,
    master: 2028,
    artist: 'Pierre Henry',
    artistId: 3026,
    title: 'Variations pour une porte et un soupir',
    year: 1963,
    country: 'France',
    styles: ['Musique Concrète'],
    label: 'Philips',
    catno: '836 898 DSY',
    cover: false,
  }),
  // Not owned: scan, search and wantlist targets for later scenarios
  release({
    id: 1029,
    master: 2029,
    artist: 'Stereolab',
    artistId: 3009,
    title: 'Emperor Tomato Ketchup',
    year: 1996,
    country: 'UK',
    styles: ['Indie Rock'],
    label: 'Duophonic Ultra High Frequency Disks',
    catno: 'D-UHF-D10',
    formats: LP2,
  }),
  release({
    id: 1030,
    master: 2030,
    artist: 'Arthur Russell',
    artistId: 3027,
    title: 'World of Echo',
    year: 1986,
    country: 'US',
    styles: ['Experimental'],
    label: 'Upside Records',
    catno: 'UPSD 1',
    formats: LP2,
  }),
  // Another pressing of 1001 (same Master): the want is not fulfilled by it
  release({
    id: 1031,
    barcode: BARCODE_OWNED,
    master: 2001,
    artist: 'Talk Talk',
    artistId: 3001,
    title: 'Spirit of Eden',
    year: 2012,
    styles: ['Art Rock', 'Post Rock'],
    label: 'Parlophone',
    catno: '50999 6 42307 1 9',
  }),
  // Neither owned nor wanted: a fresh scan to add
  release({
    id: 1032,
    master: 2032,
    artist: 'Mark Hollis',
    artistId: 3028,
    title: 'Mark Hollis',
    year: 1998,
    styles: ['Art Rock'],
    label: 'Polydor',
    catno: '559 392-1',
    barcode: BARCODE_NOT_IN_COLLECTION,
  }),
]

const owned = (
  releaseId: number,
  instanceId: number,
  dateAdded: string,
): MockCopy => ({
  instanceId,
  releaseId,
  dateAdded,
})

const OWNED_IDS = [
  1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013,
  1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026,
  1027, 1028,
]

// One Copy each, added a week apart, oldest first in the list
const singleCopies = OWNED_IDS.map((id, i) =>
  owned(
    id,
    500000 + i,
    new Date(Date.UTC(2024, 0, 6 + i * 7, 12)).toISOString(),
  ),
)

export const defaultScenario: Scenario = {
  releases: defaultReleases,
  copies: [
    ...singleCopies,
    // Two Copies of one Release
    owned(1005, 500100, '2025-09-14T10:00:00.000Z'),
    owned(1021, 500101, '2025-11-02T16:30:00.000Z'),
  ],
  wants: [
    // Fulfilled: exact Release is in the Collection
    { releaseId: 1003, dateAdded: '2025-02-01T09:00:00.000Z' },
    // Open wants
    { releaseId: 1029, dateAdded: '2025-05-20T09:00:00.000Z' },
    { releaseId: 1030, dateAdded: '2025-06-11T09:00:00.000Z' },
    // Same Master as an owned Release, other pressing: still open
    { releaseId: 1031, dateAdded: '2025-07-03T09:00:00.000Z' },
  ],
}

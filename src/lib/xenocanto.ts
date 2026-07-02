// Xeno-canto is a free, no-key crowd-sourced archive of bird sound recordings.
// We query by scientific name and return a playable recording. Results are
// cached in-memory for the session so re-selecting a bird is instant.

export interface Recording {
  id: string
  /** Direct audio URL (usually an mp3). */
  audioUrl: string
  /** e.g. "song", "call". */
  type: string
  /** Recordist name for attribution. */
  recordist: string
  /** Where it was recorded. */
  location: string
  /** License URL for attribution. */
  licenseUrl: string
  /** Xeno-canto page for this recording. */
  pageUrl: string
}

const cache = new Map<string, Recording[]>()

const API = 'https://xeno-canto.org/api/2/recordings'

interface XcApiRecording {
  id: string
  file: string
  type: string
  rec: string
  loc: string
  cnt: string
  lic: string
  url: string
  q: string // quality rating A (best) .. E
}

function normalizeUrl(url: string): string {
  if (!url) return ''
  if (url.startsWith('//')) return 'https:' + url
  return url
}

/**
 * Fetch recordings for a scientific name, best quality first.
 * Throws on network / API failure so the caller can show a friendly message.
 */
export async function fetchRecordings(scientificName: string): Promise<Recording[]> {
  const key = scientificName.toLowerCase()
  const cached = cache.get(key)
  if (cached) return cached

  // Prefer song/call recordings with a Creative Commons license.
  const query = encodeURIComponent(`${scientificName} q:A`)
  const res = await fetch(`${API}?query=${query}`)
  if (!res.ok) throw new Error(`Xeno-canto returned ${res.status}`)
  const data = (await res.json()) as { recordings?: XcApiRecording[] }

  const recordings: Recording[] = (data.recordings ?? [])
    .filter((r) => r.file)
    .slice(0, 12)
    .map((r) => ({
      id: r.id,
      audioUrl: normalizeUrl(r.file),
      type: r.type || 'call',
      recordist: r.rec || 'Unknown',
      location: [r.loc, r.cnt].filter(Boolean).join(', '),
      licenseUrl: normalizeUrl(r.lic),
      pageUrl: normalizeUrl(r.url),
    }))

  cache.set(key, recordings)
  return recordings
}

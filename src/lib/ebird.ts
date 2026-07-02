// eBird (Cornell Lab of Ornithology) recent-observations API.
//
// This gives a genuinely local, up-to-date list of what has actually been
// seen near a point. It requires a free API token (get one at
// https://ebird.org/api/keygen). When no token is set we fall back to the
// bundled region dataset, so the app is fully usable without it.

export interface EbirdSpecies {
  speciesCode: string
  commonName: string
  scientificName: string
}

const API = 'https://api.ebird.org/v2/data/obs/geo/recent'

const TOKEN_KEY = 'birdcall.ebirdToken'

export function getToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setToken(token: string): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token.trim())
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore storage errors */
  }
}

export function hasToken(): boolean {
  return getToken().length > 0
}

interface EbirdObs {
  speciesCode: string
  comName: string
  sciName: string
}

/**
 * Recent species observed within `dist` km of a coordinate (last `back` days).
 * De-duplicated by species. Throws if no token or on API error.
 */
export async function recentNearby(
  lat: number,
  lng: number,
  opts: { dist?: number; back?: number } = {},
): Promise<EbirdSpecies[]> {
  const token = getToken()
  if (!token) throw new Error('No eBird API token set')

  const dist = opts.dist ?? 25
  const back = opts.back ?? 14
  const url = `${API}?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}&dist=${dist}&back=${back}`

  const res = await fetch(url, { headers: { 'X-eBirdApiToken': token } })
  if (!res.ok) throw new Error(`eBird returned ${res.status}`)
  const data = (await res.json()) as EbirdObs[]

  const seen = new Set<string>()
  const out: EbirdSpecies[] = []
  for (const o of data) {
    if (seen.has(o.speciesCode)) continue
    seen.add(o.speciesCode)
    out.push({
      speciesCode: o.speciesCode,
      commonName: o.comName,
      scientificName: o.sciName,
    })
  }
  return out
}

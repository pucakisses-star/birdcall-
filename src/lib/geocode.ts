// Geocoding helpers using free, no-key services.
//  - Zippopotam.us: ZIP / postal code -> coordinates (many countries)
//  - OpenStreetMap Nominatim: free-text place -> coordinates

export interface Place {
  lat: number
  lng: number
  label: string
}

/** Resolve a postal code to a coordinate. `country` is an ISO code (default US). */
export async function geocodeZip(zip: string, country = 'us'): Promise<Place> {
  const code = zip.trim()
  const res = await fetch(`https://api.zippopotam.us/${country.toLowerCase()}/${encodeURIComponent(code)}`)
  if (!res.ok) throw new Error(`Couldn't find postal code "${code}"`)
  const data = (await res.json()) as {
    places?: Array<{ latitude: string; longitude: string; 'place name': string; state?: string }>
    country?: string
  }
  const place = data.places?.[0]
  if (!place) throw new Error(`No location found for "${code}"`)
  return {
    lat: parseFloat(place.latitude),
    lng: parseFloat(place.longitude),
    label: [place['place name'], place.state, data.country].filter(Boolean).join(', '),
  }
}

/** Free-text place search via Nominatim (city, address, landmark…). */
export async function geocodePlace(query: string): Promise<Place> {
  const q = query.trim()
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Search failed (${res.status})`)
  const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>
  const hit = data[0]
  if (!hit) throw new Error(`No place found for "${q}"`)
  return { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon), label: hit.display_name }
}

/** Reverse geocode a coordinate to a human label (best effort). */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error()
    const data = (await res.json()) as { display_name?: string; address?: Record<string, string> }
    const a = data.address
    if (a) {
      const parts = [a.city || a.town || a.village || a.county, a.state, a.country].filter(Boolean)
      if (parts.length) return parts.join(', ')
    }
    return data.display_name ?? `${lat.toFixed(2)}, ${lng.toFixed(2)}`
  } catch {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`
  }
}

import { useMemo, useState } from 'react'
import { BIRDS, REGION_LABELS, birdsForRegions, regionForCoords, type Bird } from './data/birds'
import { searchBirds } from './lib/search'
import { useAudioPlayer } from './lib/useAudioPlayer'
import { geocodePlace, geocodeZip, reverseGeocode, type Place } from './lib/geocode'
import { hasToken, recentNearby, type EbirdSpecies } from './lib/ebird'
import { SearchBar } from './components/SearchBar'
import { BirdCard } from './components/BirdCard'
import { BirdDetail } from './components/BirdDetail'
import { MapPicker } from './components/MapPicker'
import { EbirdTokenModal } from './components/EbirdTokenModal'

type Tab = 'browse' | 'nearby'
type Source = 'ebird' | 'region'

interface NearbyState {
  place: Place | null
  birds: Bird[]
  source: Source
  loading: boolean
  error: string | null
}

const EMOJI_POOL = ['🐦', '🐤', '🪶', '🕊️', '🦜', '🦉', '🐥']

// Turn an eBird species into a Bird, reusing bundled metadata when we have it.
function speciesToBird(sp: EbirdSpecies): Bird {
  const known = BIRDS.find(
    (b) => b.id === sp.speciesCode || b.scientificName.toLowerCase() === sp.scientificName.toLowerCase(),
  )
  if (known) return known
  const emoji = EMOJI_POOL[Math.abs(hashCode(sp.speciesCode)) % EMOJI_POOL.length]
  return {
    id: sp.speciesCode,
    commonName: sp.commonName,
    scientificName: sp.scientificName,
    family: 'Seen nearby',
    soundHint: 'Reported near your location recently. Tap play to hear its calls.',
    emoji,
    regions: [],
  }
}

function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)
  return h
}

export default function App() {
  const player = useAudioPlayer()
  const [tab, setTab] = useState<Tab>('browse')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Bird | null>(null)
  const [showToken, setShowToken] = useState(false)
  const [tokenSet, setTokenSet] = useState(hasToken())

  // Location / nearby state
  const [center, setCenter] = useState<[number, number]>([39.5, -98.35]) // continental US
  const [marker, setMarker] = useState<[number, number] | null>(null)
  const [zip, setZip] = useState('')
  const [placeQuery, setPlaceQuery] = useState('')
  const [nearby, setNearby] = useState<NearbyState>({
    place: null,
    birds: [],
    source: 'region',
    loading: false,
    error: null,
  })

  const browseResults = useMemo(() => searchBirds(BIRDS, query), [query])

  async function resolveLocation(lat: number, lng: number, label: string) {
    setMarker([lat, lng])
    setCenter([lat, lng])
    setNearby((s) => ({ ...s, loading: true, error: null, place: { lat, lng, label } }))

    // Prefer live eBird data when a token is present.
    if (hasToken()) {
      try {
        const species = await recentNearby(lat, lng)
        const birds = dedupeBirds(species.map(speciesToBird))
        setNearby({
          place: { lat, lng, label },
          birds,
          source: 'ebird',
          loading: false,
          error: birds.length ? null : 'No recent sightings found here — try a wider area or a different spot.',
        })
        return
      } catch {
        // fall through to region fallback
      }
    }

    const regions = regionForCoords(lat, lng)
    const birds = birdsForRegions(regions)
    setNearby({
      place: { lat, lng, label },
      birds,
      source: 'region',
      loading: false,
      error: birds.length ? null : 'No species in the offline set for this area.',
    })
  }

  async function onPickMap(lat: number, lng: number) {
    const label = await reverseGeocode(lat, lng)
    void resolveLocation(lat, lng, label)
  }

  async function onSubmitZip(e: React.FormEvent) {
    e.preventDefault()
    if (!zip.trim()) return
    setNearby((s) => ({ ...s, loading: true, error: null }))
    try {
      const place = await geocodeZip(zip)
      await resolveLocation(place.lat, place.lng, place.label)
    } catch (err) {
      setNearby((s) => ({ ...s, loading: false, error: (err as Error).message }))
    }
  }

  async function onSubmitPlace(e: React.FormEvent) {
    e.preventDefault()
    if (!placeQuery.trim()) return
    setNearby((s) => ({ ...s, loading: true, error: null }))
    try {
      const place = await geocodePlace(placeQuery)
      await resolveLocation(place.lat, place.lng, place.label)
    } catch (err) {
      setNearby((s) => ({ ...s, loading: false, error: (err as Error).message }))
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setNearby((s) => ({ ...s, error: 'Geolocation is not available in this browser.' }))
      return
    }
    setNearby((s) => ({ ...s, loading: true, error: null }))
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        const label = await reverseGeocode(latitude, longitude)
        void resolveLocation(latitude, longitude, label)
      },
      () => setNearby((s) => ({ ...s, loading: false, error: 'Could not get your location.' })),
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }

  return (
    <div className="app">
      <header className="header">
        <img className="logo" src="/bird.svg" alt="" />
        <div>
          <h1>BirdCall</h1>
          <p className="tagline">Play bird calls through your Bluetooth speaker</p>
        </div>
        <div className="spacer" />
        <div className={`speaker${player.state.playing ? ' playing' : ''}`}>
          <span className="dot" />
          <span className="text">
            {player.state.playing ? 'Playing to your speaker' : 'Audio → paired speaker'}
          </span>
        </div>
        <button className="icon-btn" title="Settings" onClick={() => setShowToken(true)} aria-label="Settings">
          ⚙️
        </button>
      </header>

      <div className="tabs" role="tablist">
        <button className={tab === 'browse' ? 'active' : ''} onClick={() => setTab('browse')} role="tab">
          Browse & search
        </button>
        <button className={tab === 'nearby' ? 'active' : ''} onClick={() => setTab('nearby')} role="tab">
          Find near me
        </button>
      </div>

      {tab === 'browse' && (
        <>
          <SearchBar value={query} onChange={setQuery} />
          <ResultsHead title="All birds" count={browseResults.length} />
          <BirdGrid birds={browseResults} selected={selected} onOpen={setSelected} />
        </>
      )}

      {tab === 'nearby' && (
        <div className="locpanel">
          <div className="locforms">
            <form className="locform" onSubmit={onSubmitZip}>
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="ZIP / postal code"
                inputMode="numeric"
                aria-label="ZIP or postal code"
              />
              <button className="btn" type="submit">
                Go
              </button>
            </form>
            <form className="locform" onSubmit={onSubmitPlace}>
              <input
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="City or place name"
                aria-label="City or place name"
              />
              <button className="btn" type="submit">
                Search
              </button>
            </form>
            <button className="btn ghost" onClick={useMyLocation} type="button">
              📍 Use my location
            </button>
          </div>

          <MapPicker center={center} marker={marker} onPick={onPickMap} />
          <p className="status" style={{ padding: 0 }}>
            Tip: click anywhere on the map to drop a pin and list that area's birds.
          </p>

          {nearby.place && (
            <div className="loc-result">
              <span>
                Birds near <strong>{nearby.place.label}</strong>
              </span>
              {nearby.source === 'ebird' ? (
                <span className="badge">Live · eBird, last 14 days</span>
              ) : (
                <span className="badge warn">
                  Regional estimate ({regionLabelFor(nearby.place)}) ·{' '}
                  <button className="link" onClick={() => setShowToken(true)} style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline' }}>
                    enable live data
                  </button>
                </span>
              )}
            </div>
          )}

          {nearby.loading && <div className="status">Finding birds…</div>}
          {nearby.error && <div className="status error">{nearby.error}</div>}

          {!nearby.loading && nearby.birds.length > 0 && (
            <>
              <ResultsHead title="Species here" count={nearby.birds.length} />
              <BirdGrid birds={nearby.birds} selected={selected} onOpen={setSelected} />
            </>
          )}

          {!nearby.place && !nearby.loading && (
            <div className="empty">
              Enter a ZIP code, search a place, use your location, or tap the map to see which birds are around —
              then play their calls.
            </div>
          )}
        </div>
      )}

      {selected && <BirdDetail bird={selected} player={player} onClose={() => setSelected(null)} />}

      {showToken && (
        <EbirdTokenModal onClose={() => setShowToken(false)} onSaved={() => setTokenSet(hasToken())} />
      )}

      <footer className="footer">
        BirdCall plays through whatever audio output your device is set to — pair a Bluetooth speaker in your
        system settings and it just works. Species data from{' '}
        <a href="https://ebird.org" target="_blank" rel="noreferrer">
          eBird
        </a>{' '}
        {tokenSet ? '(live)' : '(regional fallback)'} · recordings from{' '}
        <a href="https://xeno-canto.org" target="_blank" rel="noreferrer">
          Xeno-canto
        </a>{' '}
        · maps ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
        . Please play calls responsibly and sparingly around wild birds.
      </footer>
    </div>
  )
}

function ResultsHead({ title, count }: { title: string; count: number }) {
  return (
    <div className="results-head">
      <h2>{title}</h2>
      <span className="count">
        {count} {count === 1 ? 'species' : 'species'}
      </span>
    </div>
  )
}

function BirdGrid({
  birds,
  selected,
  onOpen,
}: {
  birds: Bird[]
  selected: Bird | null
  onOpen: (b: Bird) => void
}) {
  if (birds.length === 0) {
    return <div className="empty">No birds match. Try a different search.</div>
  }
  return (
    <div className="grid">
      {birds.map((bird) => (
        <BirdCard key={bird.id} bird={bird} selected={selected?.id === bird.id} onOpen={onOpen} />
      ))}
    </div>
  )
}

function dedupeBirds(birds: Bird[]): Bird[] {
  const seen = new Set<string>()
  const out: Bird[] = []
  for (const b of birds) {
    if (seen.has(b.id)) continue
    seen.add(b.id)
    out.push(b)
  }
  return out
}

function regionLabelFor(place: Place): string {
  const regions = regionForCoords(place.lat, place.lng).filter((r) => r !== 'global')
  const primary = regions[regions.length - 1]
  return primary ? REGION_LABELS[primary] : 'Worldwide'
}

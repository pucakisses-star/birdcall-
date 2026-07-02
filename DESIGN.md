# BirdCall — Design

A single-page app for playing bird calls through a Bluetooth speaker, with four
complementary ways to find a bird: browse, search, location (ZIP / place /
geolocation), and an interactive world map.

## 1. Goals

- **Intuitive discovery.** Four low-friction entry points that suit different
  users: someone who knows the bird's name (search), someone browsing (list),
  and someone who only knows *where* they are (ZIP code or map).
- **Real audio, real data.** Play genuine field recordings and, when possible,
  show the species actually being seen near the user right now.
- **Zero-setup, progressive enhancement.** Works out of the box with a bundled
  dataset; gets better (live sightings) if the user opts in with a free token.
- **Plays to any speaker.** Reliable audio output to a paired Bluetooth speaker.

## 2. The Bluetooth speaker question (important)

The requested feature is "connect to a Bluetooth speaker and play bird calls."
The key design insight:

- **Web Bluetooth (BLE/GATT) cannot stream audio.** It's a data protocol for
  things like heart-rate monitors and IoT devices.
- **Bluetooth *audio* uses the A2DP profile**, which is owned by the operating
  system, not the browser. When a speaker is paired at the OS level, *all* app
  audio — including a plain HTML `<audio>` element — is routed to it.

So the correct, most compatible design is: **play standard audio and let the OS
route it to the paired speaker.** The app makes this obvious with:

- A persistent header indicator ("Audio → paired speaker" / "Playing to your
  speaker") that pulses during playback.
- Copy in the footer and player explaining the pair-in-settings step.

### If this becomes a native app

A native iOS/Android or desktop build could go further:

- Enumerate and *select* output devices (`AVAudioSession` route picker on iOS,
  `AudioManager` / media-router on Android, `setSinkId()` on desktop Chrome).
- Trigger the system Bluetooth pairing sheet directly.
- Cache recordings for offline playback in the field (where cell service is
  poor — exactly where birding happens).

The web app is structured so this is an isolated concern: all playback goes
through one `useAudioPlayer` hook, so a native output-selection layer would slot
in behind it without touching the UI.

## 3. Finding a bird — four paths

| Path | How | Data source |
|------|-----|-------------|
| Browse | Scroll the curated grid | Bundled dataset |
| Search | Type name / family in the search bar (scored fuzzy match) | Bundled dataset |
| Location | ZIP/postal code, place name, or "use my location" | Zippopotam.us, Nominatim, Geolocation API |
| Map | Pan/zoom the world map and tap to drop a pin | Leaflet + OpenStreetMap tiles |

Any location path resolves to a coordinate, which drives the species list:

- **With an eBird token:** live "recent nearby observations" (last 14 days,
  25 km) — a genuinely local, current list.
- **Without a token:** the coordinate maps to broad regions
  (`regionForCoords`) and the bundled dataset is filtered accordingly, so the
  feature is still useful offline / key-free. The UI clearly labels which mode
  is active ("Live · eBird" vs. "Regional estimate").

## 4. Playing calls

Selecting a bird opens a detail drawer that queries **Xeno-canto** by scientific
name for high-quality recordings, plays the top result, and lists alternates
(song vs. call, different regions) with recordist attribution and a link back to
the source. Recordings are cached per session.

Because playback keys off the scientific name, *any* species eBird returns —
even ones not in the bundled set — gets real audio.

## 5. Architecture

```
src/
  data/birds.ts          bundled dataset + region mapping (offline fallback)
  lib/
    xenocanto.ts         recordings by scientific name (no key)
    ebird.ts             recent nearby species (optional token, localStorage)
    geocode.ts           ZIP / place / reverse geocoding (no key)
    search.ts            scored search over the dataset
    useAudioPlayer.ts    single shared <audio> element + state
  components/
    SearchBar, BirdCard, BirdGrid
    MapPicker            react-leaflet map with click-to-pin + fly-to
    BirdDetail           drawer: recordings + player + attribution
    EbirdTokenModal      opt-in live-data setup
  App.tsx                orchestration + two tabs (Browse / Near me)
```

Design principles: one audio pipeline, graceful degradation (every network
feature has a working fallback or a clear error), and no required API keys.

## 6. Data sources & ethics

- **Xeno-canto** — crowd-sourced recordings; attribution shown, licenses linked.
- **eBird** (Cornell Lab) — recent observations; free token, stored client-side.
- **Zippopotam.us / Nominatim / OpenStreetMap** — free geocoding and tiles.

The app reminds users to play calls **sparingly** and avoid disturbing nesting
birds, which is a real ethical concern with call playback in the field.

## 7. Possible next steps

- Photos (e.g. Macaulay Library / Wikimedia) on cards and in the drawer.
- A "favorites" / recently-played list.
- Sonogram display alongside playback.
- Offline recording cache + installable PWA for field use.
- Native output-device picker as described in §2.

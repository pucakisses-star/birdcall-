# 🐦 BirdCall

Play bird calls through a Bluetooth speaker. Find birds four ways — **browse the
list**, **search by name**, **enter a ZIP/postal code**, or **zoom the world map
into your area** — then tap a species to hear its calls.

![Browse, search, and a zoomable map to discover local species, then play their calls.](public/bird.svg)

## What it does

- **Browse & search** a curated list of common birds with sound-ID hints.
- **Find birds near you** by:
  - ZIP / postal code (worldwide, via Zippopotam.us)
  - city / place name (via OpenStreetMap Nominatim)
  - your device location (browser geolocation)
  - **tapping or zooming the interactive world map**
- **Play real recordings** streamed on demand from
  [Xeno-canto](https://xeno-canto.org) (song, calls, etc.), with attribution.
- **Live local species** from [eBird](https://ebird.org)'s recent-sightings API
  when you add a free token — otherwise it falls back to a built-in regional
  dataset so it works with zero setup.

## About "connecting to a Bluetooth speaker"

A web/mobile app does **not** need custom Bluetooth code to play through a
Bluetooth speaker. Web Bluetooth (BLE/GATT) is for exchanging *data*, not for
streaming *audio* — audio (A2DP) is handled by the operating system. So the
right design is:

1. Pair your Bluetooth speaker in your phone/computer's system settings.
2. Open BirdCall and hit play — the OS routes the audio to that speaker
   automatically.

The header shows a live "playing to your speaker" indicator so you always know
sound is going out. This is the same approach every music/streaming web app
uses, and it's the most reliable way to reach any speaker the device supports.

> See [`DESIGN.md`](DESIGN.md) for the full design write-up, including the
> Bluetooth rationale, data sources, and how a native app would extend this.

## Run it

```bash
npm install
npm run dev      # start the dev server (Vite)
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Open the printed local URL. Everything works immediately; to switch on live
local sightings, click ⚙️ and paste a free token from
[ebird.org/api/keygen](https://ebird.org/api/keygen) (stored only in your
browser).

## Tech

- **React + TypeScript + Vite**
- **Leaflet / react-leaflet** for the zoomable OpenStreetMap world map
- No API keys required to start; all data sources are free
  - Xeno-canto (recordings), eBird (optional live sightings),
    Zippopotam.us + Nominatim (geocoding)

## Responsible playback

Please use call playback sparingly and avoid it near nesting or breeding birds —
repeated playback can stress wildlife. BirdCall surfaces reminders in the UI.

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Leaflet's default marker images don't resolve under bundlers; use an inline
// SVG divIcon instead so we have no asset dependencies.
const pinIcon = L.divIcon({
  className: 'birdcall-pin',
  html:
    '<div style="font-size:28px;line-height:1;transform:translate(-50%,-100%);filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))">📍</div>',
  iconSize: [0, 0],
})

interface Props {
  center: [number, number]
  marker: [number, number] | null
  onPick: (lat: number, lng: number) => void
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, Math.max(map.getZoom(), 9), { duration: 0.8 })
  }, [center, map])
  return null
}

export function MapPicker({ center, marker, onPick }: Props) {
  return (
    <MapContainer center={center} zoom={4} scrollWheelZoom className="map" worldCopyJump>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onPick} />
      <Recenter center={center} />
      {marker && <Marker position={marker} icon={pinIcon} />}
    </MapContainer>
  )
}

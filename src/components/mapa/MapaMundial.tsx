import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import type{ ViajeResumen } from '../../types'

// Fix icono por defecto de Leaflet con Vite
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const ESTADO_COLORS: Record<string, string> = {
  planificando: '#6c757d',
  reservado:    '#0d6efd',
  en_curso:     '#198754',
  completado:   '#6f42c1',
  cancelado:    '#dc3545',
}

function crearIcono(color: string) {
  return L.divIcon({
    className: '',
    html: `
      <div style="
        width: 16px; height: 16px;
        background-color: ${color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })
}

function FitBounds({ viajes }: { viajes: ViajeResumen[] }) {
  const map = useMap()
  useEffect(() => {
    const conCoords = viajes.filter(v => v.latitud && v.longitud)
    if (conCoords.length > 0) {
      const bounds = L.latLngBounds(conCoords.map(v => [v.latitud!, v.longitud!]))
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 })
    }
  }, [viajes, map])
  return null
}

interface Props {
  viajes: ViajeResumen[]
}

export default function MapaMundial({ viajes }: Props) {
  const viajesConCoords = viajes.filter(v => v.latitud && v.longitud)

  if (viajesConCoords.length === 0) return (
    <div
      className="d-flex align-items-center justify-content-center text-muted"
      style={{ height: 300, backgroundColor: '#f8f9fa', borderRadius: 8 }}
    >
      <div className="text-center">
        <span style={{ fontSize: 36 }}>🗺️</span>
        <p className="mt-2 mb-0 small">
          Añade coordenadas a tus viajes para verlos en el mapa
        </p>
      </div>
    </div>
  )

  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: 400, borderRadius: 8 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds viajes={viajesConCoords} />
      {viajesConCoords.map(viaje => (
        <Marker
          key={viaje.id}
          position={[viaje.latitud!, viaje.longitud!]}
          icon={crearIcono(ESTADO_COLORS[viaje.estado])}
        >
          <Popup>
            <div style={{ minWidth: 150 }}>
              <div className="fw-bold">{viaje.nombre}</div>
              <div className="small text-muted">{viaje.destinoPrincipal}</div>
              {viaje.pais && (
                <div className="small d-flex align-items-center gap-1 mt-1">
                  {viaje.codigoPais && (
                    <img
                      src={`https://flagcdn.com/16x12/${viaje.codigoPais.toLowerCase()}.png`}
                      alt={viaje.pais}
                    />
                  )}
                  {viaje.pais}
                </div>
              )}
              <div className="small mt-1">
                <span
                  className="badge"
                  style={{ backgroundColor: ESTADO_COLORS[viaje.estado], fontSize: 10 }}
                >
                  {viaje.estado}
                </span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
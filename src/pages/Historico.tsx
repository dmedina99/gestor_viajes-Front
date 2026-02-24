import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaStar, FaMapMarkerAlt, FaCalendarAlt, FaEuroSign, FaSearch, FaFilter } from 'react-icons/fa'
import { viajeService } from '../services/viajeService'
import { valoracionService, type ValoracionResponse } from '../services/valoracionService'
import type{ ViajeResumen, TipoViaje } from '../types'

const TIPO_EMOJIS: Record<TipoViaje, string> = {
  vacaciones: '🏖️', trabajo: '💼', escapada: '🚗',
  aventura: '🧗', cultural: '🏛️', playa: '🌊', otro: '✈️'
}

function Estrellas({ puntuacion, size = 14 }: { puntuacion: number; size?: number }) {
  return (
    <div className="d-flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <FaStar
          key={i}
          size={size}
          style={{ color: i <= puntuacion ? '#ffc107' : '#dee2e6' }}
        />
      ))}
    </div>
  )
}

export default function Historico() {
  const navigate = useNavigate()
  const [viajes, setViajes] = useState<ViajeResumen[]>([])
  const [valoraciones, setValoraciones] = useState<Record<number, ValoracionResponse>>({})
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtroPais, setFiltroPais] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<TipoViaje | 'todos'>('todos')
  const [filtroAnio, setFiltroAnio] = useState<string>('todos')
  const [orden, setOrden] = useState<'fecha' | 'valoracion' | 'gasto'>('fecha')

  useEffect(() => {
    const cargar = async () => {
      try {
        const todos = await viajeService.listar()
        const completados = todos.filter(v => v.estado === 'completado')
        setViajes(completados)

        // Cargar valoraciones de cada viaje completado
        const vals: Record<number, ValoracionResponse> = {}
        await Promise.allSettled(
          completados.map(async v => {
            try {
              const val = await valoracionService.obtener(v.id)
              vals[v.id] = val
            } catch {
              // Sin valoración, ignorar
            }
          })
        )
        setValoraciones(vals)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [])

  const aniosDisponibles = [...new Set(viajes.map(v => new Date(v.fechaInicio).getFullYear().toString()))].sort().reverse()
  const paisesDisponibles = [...new Set(viajes.filter(v => v.pais).map(v => v.pais!))].sort()

  const viajesFiltrados = viajes
    .filter(v => {
      if (busqueda && !v.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
          !v.destinoPrincipal.toLowerCase().includes(busqueda.toLowerCase())) return false
      if (filtroPais && v.pais !== filtroPais) return false
      if (filtroTipo !== 'todos' && v.tipo !== filtroTipo) return false
      if (filtroAnio !== 'todos' && new Date(v.fechaInicio).getFullYear().toString() !== filtroAnio) return false
      return true
    })
    .sort((a, b) => {
      if (orden === 'fecha')     return b.fechaInicio.localeCompare(a.fechaInicio)
      if (orden === 'gasto')     return (b.gastoTotal ?? 0) - (a.gastoTotal ?? 0)
      if (orden === 'valoracion') {
        const va = valoraciones[a.id]?.puntuacion ?? 0
        const vb = valoraciones[b.id]?.puntuacion ?? 0
        return vb - va
      }
      return 0
    })

  const formatFecha = (f: string) =>
    new Date(f + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary" style={{ width: 48, height: 48 }} />
    </div>
  )

  return (
    <div className="container-fluid px-4 py-4">

      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Histórico de Viajes</h2>
          <p className="text-muted mb-0">{viajes.length} viaje{viajes.length !== 1 ? 's' : ''} completado{viajes.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="card border-0 shadow-sm mb-4 p-3">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              <FaSearch size={12} className="me-1" />Buscar
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Nombre o destino..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">País</label>
            <select
              className="form-select form-select-sm"
              value={filtroPais}
              onChange={e => setFiltroPais(e.target.value)}
            >
              <option value="">Todos</option>
              {paisesDisponibles.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Tipo</label>
            <select
              className="form-select form-select-sm"
              value={filtroTipo}
              onChange={e => setFiltroTipo(e.target.value as TipoViaje | 'todos')}
            >
              <option value="todos">Todos</option>
              {(Object.keys(TIPO_EMOJIS) as TipoViaje[]).map(t => (
                <option key={t} value={t}>{TIPO_EMOJIS[t]} {t}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Año</label>
            <select
              className="form-select form-select-sm"
              value={filtroAnio}
              onChange={e => setFiltroAnio(e.target.value)}
            >
              <option value="todos">Todos</option>
              {aniosDisponibles.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">
              <FaFilter size={12} className="me-1" />Ordenar
            </label>
            <select
              className="form-select form-select-sm"
              value={orden}
              onChange={e => setOrden(e.target.value as 'fecha' | 'valoracion' | 'gasto')}
            >
              <option value="fecha">Por fecha</option>
              <option value="valoracion">Por valoración</option>
              <option value="gasto">Por gasto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sin resultados */}
      {viajesFiltrados.length === 0 && (
        <div className="text-center py-5 text-muted">
          <span style={{ fontSize: 48 }}>🗺️</span>
          <p className="mt-3">
            {viajes.length === 0
              ? 'Aún no tienes viajes completados'
              : 'No hay viajes con estos filtros'
            }
          </p>
        </div>
      )}

      {/* Lista de viajes */}
      <div className="d-flex flex-column gap-3">
        {viajesFiltrados.map(viaje => {
          const valoracion = valoraciones[viaje.id]
          const totalDias = Math.round(
            (new Date(viaje.fechaFin).getTime() - new Date(viaje.fechaInicio).getTime()) / 86400000
          ) + 1

          return (
            <div
              key={viaje.id}
              className="card border-0 shadow-sm"
              style={{ cursor: 'pointer', transition: 'transform 0.15s' }}
              onClick={() => navigate(`/viajes/${viaje.id}`)}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
            >
              <div className="card-body">
                <div className="row align-items-center g-3">

                  {/* Info principal */}
                  <div className="col-md-5">
                    <div className="d-flex align-items-center gap-3">
                      {viaje.codigoPais && (
                        <img
                          src={`https://flagcdn.com/32x24/${viaje.codigoPais.toLowerCase()}.png`}
                          alt={viaje.pais}
                          style={{ borderRadius: 3, flexShrink: 0 }}
                        />
                      )}
                      <div>
                        <h6 className="fw-bold mb-1">
                          {TIPO_EMOJIS[viaje.tipo]} {viaje.nombre}
                        </h6>
                        <div className="text-muted small d-flex align-items-center gap-1">
                          <FaMapMarkerAlt size={11} />
                          {viaje.destinoPrincipal}{viaje.pais ? `, ${viaje.pais}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fechas y duración */}
                  <div className="col-md-3">
                    <div className="small text-muted d-flex align-items-center gap-1 mb-1">
                      <FaCalendarAlt size={11} />
                      {formatFecha(viaje.fechaInicio)} → {formatFecha(viaje.fechaFin)}
                    </div>
                    <div className="small text-muted">
                      🗓️ {totalDias} días · 👥 {viaje.numViajeros} viajero{viaje.numViajeros !== 1 ? 's' : ''}
                    </div>
                  </div>

                  {/* Gasto */}
                  <div className="col-md-2 text-center">
                    <div className="d-flex align-items-center justify-content-center gap-1 text-success fw-semibold">
                      <FaEuroSign size={12} />
                      {(viaje.gastoTotal ?? 0).toFixed(0)}
                    </div>
                    <div className="small text-muted">gasto total</div>
                  </div>

                  {/* Valoración */}
                  <div className="col-md-2 text-center">
                    {valoracion ? (
                      <div>
                        <Estrellas puntuacion={valoracion.puntuacion} />
                        {valoracion.volveria !== undefined && (
                          <div className="small mt-1">
                            {valoracion.volveria
                              ? <span className="text-success">✓ Volvería</span>
                              : <span className="text-muted">✗ No volvería</span>
                            }
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        className="btn btn-outline-warning btn-sm"
                        onClick={e => { e.stopPropagation(); navigate(`/viajes/${viaje.id}`) }}
                      >
                        <FaStar size={11} className="me-1" />Valorar
                      </button>
                    )}
                  </div>

                </div>

                {/* Reseña si existe */}
                {valoracion?.resena && (
                  <div className="mt-2 pt-2 border-top small text-muted fst-italic">
                    "{valoracion.resena}"
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}
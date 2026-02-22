import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaPlus, FaPlane, FaCalendarAlt, FaUsers, FaEuroSign, FaSearch } from 'react-icons/fa'
import { viajeService } from '../services/viajeService'
import type{ ViajeResumen, EstadoViaje, TipoViaje } from '../types'

const ESTADO_COLORS: Record<EstadoViaje, string> = {
  planificando: '#6c757d',
  reservado:    '#0d6efd',
  en_curso:     '#198754',
  completado:   '#6f42c1',
  cancelado:    '#dc3545'
}

const ESTADO_LABELS: Record<EstadoViaje, string> = {
  planificando: 'Planificando',
  reservado:    'Reservado',
  en_curso:     'En curso',
  completado:   'Completado',
  cancelado:    'Cancelado'
}

const TIPO_EMOJIS: Record<TipoViaje, string> = {
  vacaciones: '🏖️',
  trabajo:    '💼',
  escapada:   '🚗',
  aventura:   '🧗',
  cultural:   '🏛️',
  playa:      '🌊',
  otro:       '✈️'
}

export default function Viajes() {
  const navigate = useNavigate()
  const [viajes, setViajes] = useState<ViajeResumen[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtroEstado, setFiltroEstado] = useState<EstadoViaje | 'todos'>('todos')
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    cargarViajes()
  }, [])

  const cargarViajes = async () => {
    try {
      setLoading(true)
      const data = await viajeService.listar()
      setViajes(data)
    } catch {
      setError('Error al cargar los viajes')
    } finally {
      setLoading(false)
    }
  }

  const viajesFiltrados = viajes.filter(v => {
    const coincideEstado = filtroEstado === 'todos' || v.estado === filtroEstado
    const coincideBusqueda = v.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                             v.destinoPrincipal.toLowerCase().includes(busqueda.toLowerCase())
    return coincideEstado && coincideBusqueda
  })

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: 48, height: 48 }} />
        <p className="text-muted">Cargando viajes...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="container py-4">
      <div className="alert alert-danger">{error}</div>
    </div>
  )

  return (
    <div className="container-fluid px-4 py-4">

      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Mis Viajes</h2>
          <p className="text-muted mb-0">{viajes.length} viaje{viajes.length !== 1 ? 's' : ''} en total</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2"
                onClick={() => navigate('/viajes/nuevo')}>
          <FaPlus /> Nuevo Viaje
        </button>
      </div>

      {/* Filtros */}
      <div className="d-flex flex-wrap gap-3 mb-4 align-items-center">
        <div className="input-group" style={{ maxWidth: 280 }}>
          <span className="input-group-text bg-white">
            <FaSearch className="text-muted" />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar viaje o destino..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {(['todos', 'planificando', 'reservado', 'en_curso', 'completado', 'cancelado'] as const).map(estado => (
            <button
              key={estado}
              onClick={() => setFiltroEstado(estado)}
              className={`btn btn-sm ${filtroEstado === estado ? 'btn-dark' : 'btn-outline-secondary'}`}
            >
              {estado === 'todos' ? 'Todos' : ESTADO_LABELS[estado]}
            </button>
          ))}
        </div>
      </div>

      {/* Lista vacía */}
      {viajesFiltrados.length === 0 && (
        <div className="text-center py-5">
          <FaPlane size={48} className="text-muted mb-3" />
          <h5 className="text-muted">
            {viajes.length === 0 ? 'Aún no tienes viajes' : 'No hay viajes con estos filtros'}
          </h5>
          {viajes.length === 0 && (
            <button className="btn btn-primary mt-3" onClick={() => navigate('/viajes/nuevo')}>
              Crear primer viaje
            </button>
          )}
        </div>
      )}

      {/* Grid de tarjetas */}
      <div className="row g-3">
        {viajesFiltrados.map(viaje => (
          <div key={viaje.id} className="col-12 col-sm-6 col-xl-4">
            <div
              className="card h-100 border-0 shadow-sm"
              style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onClick={() => navigate(`/viajes/${viaje.id}`)}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = ''
              }}
            >
              {/* Cabecera coloreada */}
              <div className="card-header border-0 d-flex justify-content-between align-items-center py-3"
                   style={{ backgroundColor: ESTADO_COLORS[viaje.estado], borderRadius: '8px 8px 0 0' }}>
                <span className="text-white fw-semibold small">
                  {TIPO_EMOJIS[viaje.tipo]} {ESTADO_LABELS[viaje.estado]}
                </span>
                {viaje.codigoPais && (
                  <img
                    src={`https://flagcdn.com/24x18/${viaje.codigoPais.toLowerCase()}.png`}
                    alt={viaje.pais}
                    style={{ borderRadius: 3 }}
                  />
                )}
              </div>

              <div className="card-body">
                <h5 className="card-title fw-bold mb-1">{viaje.nombre}</h5>
                <p className="text-muted mb-3 d-flex align-items-center gap-1">
                  <FaPlane size={12} /> {viaje.destinoPrincipal}
                  {viaje.pais && <span className="ms-1 text-muted">· {viaje.pais}</span>}
                </p>

                <div className="d-flex flex-column gap-2 small text-muted">
                  <div className="d-flex align-items-center gap-2">
                    <FaCalendarAlt size={12} />
                    <span>{formatFecha(viaje.fechaInicio)} → {formatFecha(viaje.fechaFin)}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <FaUsers size={12} />
                    <span>{viaje.numViajeros} viajero{viaje.numViajeros !== 1 ? 's' : ''} · {viaje.totalDias} día{viaje.totalDias !== 1 ? 's' : ''}</span>
                  </div>
                  {viaje.presupuestoEstimado && (
                    <div className="d-flex align-items-center gap-2">
                      <FaEuroSign size={12} />
                      <span>
                        {viaje.gastoTotal.toFixed(2)} / {viaje.presupuestoEstimado.toFixed(2)} {viaje.moneda}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Barra de presupuesto */}
              {viaje.presupuestoEstimado && viaje.presupuestoEstimado > 0 && (
                <div className="card-footer bg-white border-0 pt-0 pb-3 px-3">
                  <div className="d-flex justify-content-between small text-muted mb-1">
                    <span>Gasto</span>
                    <span>{Math.round((viaje.gastoTotal / viaje.presupuestoEstimado) * 100)}%</span>
                  </div>
                  <div className="progress" style={{ height: 6 }}>
                    <div
                      className={`progress-bar ${viaje.gastoTotal > viaje.presupuestoEstimado ? 'bg-danger' : 'bg-success'}`}
                      style={{ width: `${Math.min((viaje.gastoTotal / viaje.presupuestoEstimado) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
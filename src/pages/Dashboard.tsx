import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaPlane, FaCheckCircle, FaSpinner, FaClock,
  FaGlobe, FaEuroSign, FaArrowRight, FaPlus, FaMapMarkerAlt
} from 'react-icons/fa'
import { estadisticasService, type DashboardStats } from '../services/estadisticasService'
import type{ ViajeResumen, EstadoViaje, TipoViaje } from '../types'

const ESTADO_COLORS: Record<EstadoViaje, string> = {
  planificando: '#6c757d',
  reservado:    '#0d6efd',
  en_curso:     '#198754',
  completado:   '#6f42c1',
  cancelado:    '#dc3545'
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

function diasHasta(fecha: string): number {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const objetivo = new Date(fecha + 'T00:00:00')
  return Math.round((objetivo.getTime() - hoy.getTime()) / 86400000)
}

function TarjetaViaje({ viaje, onClick }: { viaje: ViajeResumen; onClick: () => void }) {
  const formatFecha = (f: string) =>
    new Date(f + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div
      className="card border-0 shadow-sm h-100"
      style={{ cursor: 'pointer', transition: 'transform 0.15s' }}
      onClick={onClick}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
    >
      <div
        className="card-header border-0 py-2 px-3 d-flex justify-content-between align-items-center"
        style={{ backgroundColor: ESTADO_COLORS[viaje.estado], borderRadius: '8px 8px 0 0' }}
      >
        <span className="text-white small fw-semibold">
          {TIPO_EMOJIS[viaje.tipo]} {viaje.tipo}
        </span>
        {viaje.codigoPais && (
          <img
            src={`https://flagcdn.com/24x18/${viaje.codigoPais.toLowerCase()}.png`}
            alt={viaje.pais}
            style={{ borderRadius: 2 }}
          />
        )}
      </div>
      <div className="card-body py-3">
        <h6 className="fw-bold mb-1">{viaje.nombre}</h6>
        <p className="text-muted small mb-2 d-flex align-items-center gap-1">
          <FaMapMarkerAlt size={11} /> {viaje.destinoPrincipal}
        </p>
        <div className="small text-muted">
          📅 {formatFecha(viaje.fechaInicio)} → {formatFecha(viaje.fechaFin)}
        </div>
        <div className="small text-muted">
          🗓️ {viaje.totalDias} días · 👥 {viaje.numViajeros} viajero{viaje.numViajeros !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await estadisticasService.getDashboard()
        setStats(data)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [])

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: 48, height: 48 }} />
        <p className="text-muted">Cargando dashboard...</p>
      </div>
    </div>
  )

  if (!stats) return null

  const diasParaProximo = stats.proximoViaje ? diasHasta(stats.proximoViaje.fechaInicio) : null

  return (
    <div className="container-fluid px-4 py-4">

      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Dashboard</h2>
          <p className="text-muted mb-0">Resumen de tus viajes</p>
        </div>
        <button
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => navigate('/viajes/nuevo')}
        >
          <FaPlus /> Nuevo Viaje
        </button>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaPlane size={24} className="mx-auto mb-2 text-primary" />
            <div className="fs-3 fw-bold">{stats.totalViajes}</div>
            <div className="text-muted small">Total viajes</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaCheckCircle size={24} className="mx-auto mb-2 text-success" />
            <div className="fs-3 fw-bold text-success">{stats.viajesCompletados}</div>
            <div className="text-muted small">Completados</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaSpinner size={24} className="mx-auto mb-2 text-warning" />
            <div className="fs-3 fw-bold text-warning">{stats.viajesPlanificando}</div>
            <div className="text-muted small">Planificando</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaClock size={24} className="mx-auto mb-2 text-info" />
            <div className="fs-3 fw-bold text-info">{stats.viajesEnCurso}</div>
            <div className="text-muted small">En curso</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaGlobe size={24} className="mx-auto mb-2 text-purple" style={{ color: '#6f42c1' }} />
            <div className="fs-3 fw-bold" style={{ color: '#6f42c1' }}>{stats.totalPaisesVisitados}</div>
            <div className="text-muted small">Países</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
            <FaEuroSign size={24} className="mx-auto mb-2 text-danger" />
            <div className="fs-3 fw-bold text-danger">{stats.gastoTotalAcumulado.toFixed(0)}</div>
            <div className="text-muted small">Gasto total €</div>
          </div>
        </div>
      </div>

      {/* Viaje en curso */}
      {stats.viajeEnCurso && (
        <div
          className="card border-0 shadow mb-4"
          style={{ background: 'linear-gradient(135deg, #198754, #20c997)', cursor: 'pointer' }}
          onClick={() => navigate(`/viajes/${stats.viajeEnCurso!.id}`)}
        >
          <div className="card-body text-white py-4 px-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small fw-semibold opacity-75 mb-1">✈️ VIAJE EN CURSO</div>
                <h4 className="fw-bold mb-1">{stats.viajeEnCurso.nombre}</h4>
                <p className="mb-0 opacity-75">
                  <FaMapMarkerAlt size={12} className="me-1" />
                  {stats.viajeEnCurso.destinoPrincipal}
                  {stats.viajeEnCurso.pais && `, ${stats.viajeEnCurso.pais}`}
                </p>
              </div>
              <div className="text-end">
                <FaArrowRight size={24} className="opacity-75" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Próximo viaje */}
      {stats.proximoViaje && !stats.viajeEnCurso && (
        <div
          className="card border-0 shadow mb-4"
          style={{ background: 'linear-gradient(135deg, #1a1a2e, #0d6efd)', cursor: 'pointer' }}
          onClick={() => navigate(`/viajes/${stats.proximoViaje!.id}`)}
        >
          <div className="card-body text-white py-4 px-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small fw-semibold opacity-75 mb-1">🗓️ PRÓXIMO VIAJE</div>
                <h4 className="fw-bold mb-1">{stats.proximoViaje.nombre}</h4>
                <p className="mb-0 opacity-75">
                  <FaMapMarkerAlt size={12} className="me-1" />
                  {stats.proximoViaje.destinoPrincipal}
                  {stats.proximoViaje.pais && `, ${stats.proximoViaje.pais}`}
                </p>
              </div>
              <div className="text-end">
                {diasParaProximo !== null && (
                  <div>
                    <div className="display-6 fw-bold">{diasParaProximo}</div>
                    <div className="small opacity-75">días restantes</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sin viajes */}
      {stats.totalViajes === 0 && (
        <div className="text-center py-5">
          <FaPlane size={48} className="text-muted mb-3 opacity-25" />
          <h5 className="text-muted">Aún no tienes viajes</h5>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/viajes/nuevo')}>
            Crear primer viaje
          </button>
        </div>
      )}

      {/* Viaje en curso + próximo */}
      <div className="row g-4">
        {stats.viajeEnCurso && (
          <div className="col-md-6">
            <h5 className="fw-bold mb-3">✈️ En curso</h5>
            <TarjetaViaje
              viaje={stats.viajeEnCurso}
              onClick={() => navigate(`/viajes/${stats.viajeEnCurso!.id}`)}
            />
          </div>
        )}
        {stats.proximoViaje && (
          <div className="col-md-6">
            <h5 className="fw-bold mb-3">🗓️ Próximo viaje</h5>
            <TarjetaViaje
              viaje={stats.proximoViaje}
              onClick={() => navigate(`/viajes/${stats.proximoViaje!.id}`)}
            />
          </div>
        )}
        {stats.ultimoViaje && (
          <div className="col-md-6">
            <h5 className="fw-bold mb-3">🏆 Último viaje completado</h5>
            <TarjetaViaje
              viaje={stats.ultimoViaje}
              onClick={() => navigate(`/viajes/${stats.ultimoViaje!.id}`)}
            />
          </div>
        )}
      </div>

    </div>
  )
}
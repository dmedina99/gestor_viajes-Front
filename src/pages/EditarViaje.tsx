import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FaPlane, FaArrowLeft, FaMapMarkerAlt } from 'react-icons/fa'
import { viajeService } from '../services/viajeService'
import type { ViajeRequest, ViajeDetalle, EstadoViaje, TipoViaje } from '../types'
import { geocodificar } from '../utils/geocoding'

const TIPOS: { value: TipoViaje; label: string; emoji: string }[] = [
  { value: 'vacaciones', label: 'Vacaciones', emoji: '🏖️' },
  { value: 'trabajo',    label: 'Trabajo',    emoji: '💼' },
  { value: 'escapada',   label: 'Escapada',   emoji: '🚗' },
  { value: 'aventura',   label: 'Aventura',   emoji: '🧗' },
  { value: 'cultural',   label: 'Cultural',   emoji: '🏛️' },
  { value: 'playa',      label: 'Playa',      emoji: '🌊' },
  { value: 'otro',       label: 'Otro',       emoji: '✈️' },
]

const ESTADOS: { value: EstadoViaje; label: string }[] = [
  { value: 'planificando', label: 'Planificando' },
  { value: 'reservado',    label: 'Reservado'    },
  { value: 'en_curso',     label: 'En curso'     },
  { value: 'completado',   label: 'Completado'   },
  { value: 'cancelado',    label: 'Cancelado'    },
]

const MONEDAS = ['EUR', 'USD', 'GBP', 'JPY', 'MXN', 'ARS', 'CLP', 'COP']

export default function EditarViaje() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [geocodificando, setGeocodificando] = useState(false)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [form, setForm] = useState<ViajeRequest>({
    nombre:              '',
    descripcion:         '',
    destinoPrincipal:    '',
    destinosSecundarios: '',
    pais:                '',
    codigoPais:          '',
    fechaInicio:         '',
    fechaFin:            '',
    presupuestoEstimado: undefined,
    moneda:              'EUR',
    estado:              'planificando',
    tipo:                'vacaciones',
    numViajeros:         1,
    notas:               '',
    imagenUrl:           '',
    latitud:             undefined,
    longitud:            undefined,
  })

  const cargarViaje = useCallback(async () => {
    try {
      const viaje: ViajeDetalle = await viajeService.obtener(Number(id))
      setForm({
        nombre:              viaje.nombre,
        descripcion:         viaje.descripcion ?? '',
        destinoPrincipal:    viaje.destinoPrincipal,
        destinosSecundarios: viaje.destinosSecundarios ?? '',
        pais:                viaje.pais ?? '',
        codigoPais:          viaje.codigoPais ?? '',
        fechaInicio:         viaje.fechaInicio,
        fechaFin:            viaje.fechaFin,
        presupuestoEstimado: viaje.presupuestoEstimado,
        moneda:              viaje.moneda,
        estado:              viaje.estado,
        tipo:                viaje.tipo,
        numViajeros:         viaje.numViajeros,
        notas:               viaje.notas ?? '',
        imagenUrl:           viaje.imagenUrl ?? '',
        latitud:             viaje.latitud,
        longitud:            viaje.longitud,
      })
    } catch {
      navigate('/viajes')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    cargarViaje()
  }, [cargarViaje])

  const set = (campo: keyof ViajeRequest, valor: string | number | undefined) => {
    setForm(prev => ({ ...prev, [campo]: valor }))
    setErrores(prev => ({ ...prev, [campo]: '' }))
  }

  const handleGeocodificar = async () => {
    if (!form.destinoPrincipal.trim()) return
    try {
      setGeocodificando(true)
      const coords = await geocodificar(
        form.pais ? `${form.destinoPrincipal}, ${form.pais}` : form.destinoPrincipal
      )
      if (coords) {
        setForm(prev => ({ ...prev, latitud: coords.latitud, longitud: coords.longitud }))
      } else {
        alert('No se encontraron coordenadas para este destino')
      }
    } finally {
      setGeocodificando(false)
    }
  }

  const validar = (): boolean => {
    const nuevos: Record<string, string> = {}
    if (!form.nombre.trim())           nuevos.nombre           = 'El nombre es obligatorio'
    if (!form.destinoPrincipal.trim()) nuevos.destinoPrincipal = 'El destino es obligatorio'
    if (!form.fechaInicio)             nuevos.fechaInicio      = 'La fecha de inicio es obligatoria'
    if (!form.fechaFin)                nuevos.fechaFin         = 'La fecha de fin es obligatoria'
    if (form.fechaInicio && form.fechaFin && form.fechaFin < form.fechaInicio)
      nuevos.fechaFin = 'La fecha de fin no puede ser anterior a la de inicio'
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validar()) return
    try {
      setGuardando(true)
      await viajeService.actualizar(Number(id), form)
      navigate(`/viajes/${id}`)
    } catch {
      setErrores({ general: 'Error al guardar los cambios. Inténtalo de nuevo.' })
    } finally {
      setGuardando(false)
    }
  }

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: 48, height: 48 }} />
        <p className="text-muted">Cargando viaje...</p>
      </div>
    </div>
  )

  return (
    <div className="container py-4" style={{ maxWidth: 760 }}>

      {/* Cabecera */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate(`/viajes/${id}`)}>
          <FaArrowLeft />
        </button>
        <div>
          <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <FaPlane /> Editar Viaje
          </h2>
          <p className="text-muted mb-0 small">{form.nombre}</p>
        </div>
      </div>

      {errores.general && <div className="alert alert-danger">{errores.general}</div>}

      <form onSubmit={handleSubmit}>

        {/* Información básica */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">📋 Información básica</div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label fw-semibold">Nombre del viaje <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control ${errores.nombre ? 'is-invalid' : ''}`}
                value={form.nombre}
                onChange={e => set('nombre', e.target.value)}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Descripción</label>
              <textarea
                className="form-control"
                rows={2}
                value={form.descripcion}
                onChange={e => set('descripcion', e.target.value)}
              />
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Tipo de viaje</label>
                <div className="d-flex flex-wrap gap-2">
                  {TIPOS.map(t => (
                    <button
                      key={t.value}
                      type="button"
                      className={`btn btn-sm ${form.tipo === t.value ? 'btn-primary' : 'btn-outline-secondary'}`}
                      onClick={() => set('tipo', t.value)}
                    >
                      {t.emoji} {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Estado</label>
                <select
                  className="form-select"
                  value={form.estado}
                  onChange={e => set('estado', e.target.value as EstadoViaje)}
                >
                  {ESTADOS.map(e => (
                    <option key={e.value} value={e.value}>{e.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Destino */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">📍 Destino</div>
          <div className="card-body">
            <div className="row g-3 mb-3">
              <div className="col-md-8">
                <label className="form-label fw-semibold">Destino principal <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className={`form-control ${errores.destinoPrincipal ? 'is-invalid' : ''}`}
                  value={form.destinoPrincipal}
                  onChange={e => set('destinoPrincipal', e.target.value)}
                />
                {errores.destinoPrincipal && <div className="invalid-feedback">{errores.destinoPrincipal}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">País</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.pais}
                  onChange={e => set('pais', e.target.value)}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label fw-semibold">
                  Código país
                  <span className="text-muted fw-normal ms-1 small">(ISO: IT, FR...)</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  maxLength={2}
                  value={form.codigoPais}
                  onChange={e => set('codigoPais', e.target.value.toUpperCase())}
                />
              </div>
              <div className="col-md-8">
                <label className="form-label fw-semibold">Destinos secundarios</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.destinosSecundarios}
                  onChange={e => set('destinosSecundarios', e.target.value)}
                />
              </div>
            </div>

            {/* Coordenadas */}
            <div className="row g-3">
              <div className="col-12">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                  onClick={handleGeocodificar}
                  disabled={geocodificando || !form.destinoPrincipal.trim()}
                >
                  {geocodificando
                    ? <><span className="spinner-border spinner-border-sm" /> Buscando coordenadas...</>
                    : <><FaMapMarkerAlt /> Obtener coordenadas automáticamente</>
                  }
                </button>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Latitud
                  <span className="text-muted fw-normal ms-1 small">(ej: 41.9028)</span>
                </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="41.9028"
                  step="any"
                  value={form.latitud ?? ''}
                  onChange={e => set('latitud', e.target.value ? parseFloat(e.target.value) : undefined)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Longitud
                  <span className="text-muted fw-normal ms-1 small">(ej: 12.4964)</span>
                </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="12.4964"
                  step="any"
                  value={form.longitud ?? ''}
                  onChange={e => set('longitud', e.target.value ? parseFloat(e.target.value) : undefined)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Fechas */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">📅 Fechas</div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Fecha de inicio <span className="text-danger">*</span></label>
                <input
                  type="date"
                  className={`form-control ${errores.fechaInicio ? 'is-invalid' : ''}`}
                  value={form.fechaInicio}
                  onChange={e => set('fechaInicio', e.target.value)}
                />
                {errores.fechaInicio && <div className="invalid-feedback">{errores.fechaInicio}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Fecha de fin <span className="text-danger">*</span></label>
                <input
                  type="date"
                  className={`form-control ${errores.fechaFin ? 'is-invalid' : ''}`}
                  value={form.fechaFin}
                  onChange={e => set('fechaFin', e.target.value)}
                />
                {errores.fechaFin && <div className="invalid-feedback">{errores.fechaFin}</div>}
              </div>
            </div>
            {form.fechaInicio && form.fechaFin && form.fechaFin >= form.fechaInicio && (
              <div className="alert alert-info mt-3 mb-0 py-2 small">
                🗓️ <strong>
                  {Math.round((new Date(form.fechaFin).getTime() - new Date(form.fechaInicio).getTime()) / 86400000) + 1} días
                </strong> de viaje · Si cambias las fechas se regenerarán los días del itinerario
              </div>
            )}
          </div>
        </div>

        {/* Presupuesto */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">💶 Presupuesto y viajeros</div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label fw-semibold">Presupuesto estimado</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="0.00"
                  min={0}
                  step={0.01}
                  value={form.presupuestoEstimado ?? ''}
                  onChange={e => set('presupuestoEstimado', e.target.value ? parseFloat(e.target.value) : undefined)}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Moneda</label>
                <select
                  className="form-select"
                  value={form.moneda}
                  onChange={e => set('moneda', e.target.value)}
                >
                  {MONEDAS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Número de viajeros</label>
                <input
                  type="number"
                  className="form-control"
                  min={1}
                  max={99}
                  value={form.numViajeros}
                  onChange={e => set('numViajeros', parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notas */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">📝 Notas adicionales</div>
          <div className="card-body">
            <textarea
              className="form-control"
              rows={3}
              value={form.notas}
              onChange={e => set('notas', e.target.value)}
            />
          </div>
        </div>

        {/* Botones */}
        <div className="d-flex gap-3 justify-content-end">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate(`/viajes/${id}`)}
            disabled={guardando}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary px-4" disabled={guardando}>
            {guardando
              ? <><span className="spinner-border spinner-border-sm me-2" />Guardando...</>
              : <><FaPlane className="me-2" />Guardar cambios</>
            }
          </button>
        </div>

      </form>
    </div>
  )
}
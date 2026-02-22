import { useEffect, useState } from 'react'
import { FaPlus, FaChevronDown, FaChevronUp, FaCheck, FaClock, FaMapMarkerAlt, FaEdit, FaTrash } from 'react-icons/fa'
import { itinerarioService, type ActividadRequest } from '../../services/itinerarioService'
import type { DiaItinerario, Actividad, TipoActividad } from '../../types'

const TIPO_COLORES: Record<TipoActividad, string> = {
  visita:       '#0d6efd',
  comida:       '#fd7e14',
  transporte:   '#6c757d',
  alojamiento:  '#20c997',
  compras:      '#e83e8c',
  ocio:         '#6f42c1',
  descanso:     '#17a2b8',
  otro:         '#adb5bd',
}

const TIPO_EMOJIS: Record<TipoActividad, string> = {
  visita:       '🏛️',
  comida:       '🍽️',
  transporte:   '🚌',
  alojamiento:  '🏨',
  compras:      '🛍️',
  ocio:         '🎭',
  descanso:     '😴',
  otro:         '📌',
}

const TIPOS_ACTIVIDAD: TipoActividad[] = [
  'visita', 'comida', 'transporte', 'alojamiento', 'compras', 'ocio', 'descanso', 'otro'
]

const FORM_VACIO: ActividadRequest = {
  nombre: '', tipo: 'visita', horaInicio: '', horaFin: '',
  ubicacion: '', costeEstimado: undefined, reservaNecesaria: false,
  reservaConfirmada: false, urlReserva: '', notas: '', orden: 0
}

interface Props {
  viajeId: number
}

export default function VistaItinerario({ viajeId }: Props) {
  const [dias, setDias] = useState<DiaItinerario[]>([])
  const [loading, setLoading] = useState(true)
  const [diaAbierto, setDiaAbierto] = useState<number | null>(null)
  const [formDiaId, setFormDiaId] = useState<number | null>(null)
  const [form, setForm] = useState<ActividadRequest>(FORM_VACIO)
  const [editandoActividad, setEditandoActividad] = useState<number | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await itinerarioService.obtener(viajeId)
        setDias(data)
        if (data.length > 0) setDiaAbierto(data[0].id)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [viajeId])

  const toggleDia = (diaId: number) =>
    setDiaAbierto(prev => prev === diaId ? null : diaId)

  const abrirFormActividad = (diaId: number, actividad?: Actividad) => {
    setFormDiaId(diaId)
    if (actividad) {
      setEditandoActividad(actividad.id)
      setForm({
        nombre:           actividad.nombre,
        tipo:             actividad.tipo,
        horaInicio:       actividad.horaInicio ?? '',
        horaFin:          actividad.horaFin ?? '',
        ubicacion:        actividad.ubicacion ?? '',
        costeEstimado:    actividad.costeEstimado,
        reservaNecesaria: actividad.reservaNecesaria,
        reservaConfirmada:actividad.reservaConfirmada,
        urlReserva:       actividad.urlReserva ?? '',
        notas:            actividad.notas ?? '',
        orden:            actividad.orden,
      })
    } else {
      setEditandoActividad(null)
      setForm(FORM_VACIO)
    }
  }

  const cerrarForm = () => {
    setFormDiaId(null)
    setEditandoActividad(null)
    setForm(FORM_VACIO)
  }

  const handleGuardar = async () => {
    if (!form.nombre.trim() || !formDiaId) return
    try {
      setGuardando(true)
      if (editandoActividad) {
        const actualizada = await itinerarioService.actualizarActividad(viajeId, editandoActividad, form)
        setDias(prev => prev.map(d => ({
          ...d,
          actividades: d.actividades.map(a => a.id === editandoActividad ? actualizada : a)
        })))
      } else {
        const nueva = await itinerarioService.crearActividad(viajeId, formDiaId, form)
        setDias(prev => prev.map(d =>
          d.id === formDiaId ? { ...d, actividades: [...d.actividades, nueva] } : d
        ))
      }
      cerrarForm()
    } finally {
      setGuardando(false)
    }
  }

  const handleToggle = async (viajeId: number, actividad: Actividad) => {
    const actualizada = await itinerarioService.toggleActividad(viajeId, actividad.id)
    setDias(prev => prev.map(d => ({
      ...d,
      actividades: d.actividades.map(a => a.id === actividad.id ? actualizada : a)
    })))
  }

  const handleEliminar = async (actividadId: number) => {
    await itinerarioService.eliminarActividad(viajeId, actividadId)
    setDias(prev => prev.map(d => ({
      ...d,
      actividades: d.actividades.filter(a => a.id !== actividadId)
    })))
  }

  const formatFecha = (fecha: string) =>
    new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" />
    </div>
  )

  if (dias.length === 0) return (
    <div className="text-center py-5 text-muted">
      <p>No hay días en el itinerario</p>
    </div>
  )

  return (
    <div>
      {dias.map(dia => {
        const abierto = diaAbierto === dia.id
        const completadas = dia.actividades.filter(a => a.completada).length
        const total = dia.actividades.length

        return (
          <div key={dia.id} className="card border-0 shadow-sm mb-3">

            {/* Cabecera del día */}
            <div
              className="card-header bg-white d-flex justify-content-between align-items-center py-3"
              style={{ cursor: 'pointer', borderRadius: abierto ? '8px 8px 0 0' : 8 }}
              onClick={() => toggleDia(dia.id)}
            >
              <div className="d-flex align-items-center gap-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-circle text-white fw-bold"
                  style={{ width: 36, height: 36, backgroundColor: '#1a1a2e', fontSize: 14 }}
                >
                  {dia.numeroDia}
                </div>
                <div>
                  <div className="fw-semibold">
                    {dia.titulo || `Día ${dia.numeroDia}`}
                    {dia.ciudad && <span className="text-muted fw-normal ms-2 small">· {dia.ciudad}</span>}
                  </div>
                  <div className="text-muted small">{formatFecha(dia.fecha)}</div>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                {total > 0 && (
                  <span className="small text-muted">
                    {completadas}/{total} completadas
                  </span>
                )}
                {abierto ? <FaChevronUp className="text-muted" /> : <FaChevronDown className="text-muted" />}
              </div>
            </div>

            {/* Contenido del día */}
            {abierto && (
              <div className="card-body pt-2">

                {/* Actividades */}
                {dia.actividades.length === 0 && formDiaId !== dia.id && (
                  <p className="text-muted small text-center py-3 mb-0">
                    Sin actividades. Añade la primera.
                  </p>
                )}

                {dia.actividades.map(actividad => (
                  <div
                    key={actividad.id}
                    className={`d-flex align-items-start gap-3 py-2 px-3 rounded mb-2 ${actividad.completada ? 'opacity-50' : ''}`}
                    style={{ backgroundColor: '#f8f9fa', borderLeft: `4px solid ${TIPO_COLORES[actividad.tipo]}` }}
                  >
                    {/* Checkbox */}
                    <button
                      className={`btn btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center mt-1 flex-shrink-0 ${actividad.completada ? 'btn-success' : 'btn-outline-secondary'}`}
                      style={{ width: 26, height: 26 }}
                      onClick={() => handleToggle(viajeId, actividad)}
                    >
                      {actividad.completada && <FaCheck size={10} />}
                    </button>

                    {/* Info */}
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center gap-2">
                        <span>{TIPO_EMOJIS[actividad.tipo]}</span>
                        <span className={`fw-semibold ${actividad.completada ? 'text-decoration-line-through' : ''}`}>
                          {actividad.nombre}
                        </span>
                        {actividad.reservaConfirmada && (
                          <span className="badge bg-success" style={{ fontSize: 10 }}>Reservado</span>
                        )}
                        {actividad.reservaNecesaria && !actividad.reservaConfirmada && (
                          <span className="badge bg-warning text-dark" style={{ fontSize: 10 }}>Pendiente reserva</span>
                        )}
                      </div>
                      <div className="d-flex flex-wrap gap-3 mt-1 small text-muted">
                        {(actividad.horaInicio || actividad.horaFin) && (
                          <span className="d-flex align-items-center gap-1">
                            <FaClock size={10} />
                            {actividad.horaInicio}{actividad.horaFin ? ` → ${actividad.horaFin}` : ''}
                          </span>
                        )}
                        {actividad.ubicacion && (
                          <span className="d-flex align-items-center gap-1">
                            <FaMapMarkerAlt size={10} /> {actividad.ubicacion}
                          </span>
                        )}
                        {actividad.costeEstimado && (
                          <span>💶 {actividad.costeEstimado}€</span>
                        )}
                      </div>
                      {actividad.notas && (
                        <div className="small text-muted mt-1 fst-italic">{actividad.notas}</div>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="d-flex gap-1 flex-shrink-0">
                      <button
                        className="btn btn-sm btn-outline-secondary py-0 px-2"
                        onClick={() => abrirFormActividad(dia.id, actividad)}
                      >
                        <FaEdit size={11} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        onClick={() => handleEliminar(actividad.id)}
                      >
                        <FaTrash size={11} />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Formulario nueva/editar actividad */}
                {formDiaId === dia.id ? (
                  <div className="border rounded p-3 mt-2" style={{ backgroundColor: '#f0f4ff' }}>
                    <h6 className="fw-semibold mb-3">
                      {editandoActividad ? '✏️ Editar actividad' : '➕ Nueva actividad'}
                    </h6>

                    <div className="row g-2 mb-2">
                      <div className="col-md-8">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Nombre de la actividad *"
                          value={form.nombre}
                          onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-4">
                        <select
                          className="form-select form-select-sm"
                          value={form.tipo}
                          onChange={e => setForm(p => ({ ...p, tipo: e.target.value as TipoActividad }))}
                        >
                          {TIPOS_ACTIVIDAD.map(t => (
                            <option key={t} value={t}>{TIPO_EMOJIS[t]} {t}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="row g-2 mb-2">
                      <div className="col-md-3">
                        <input
                          type="time"
                          className="form-control form-control-sm"
                          placeholder="Hora inicio"
                          value={form.horaInicio ?? ''}
                          onChange={e => setForm(p => ({ ...p, horaInicio: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-3">
                        <input
                          type="time"
                          className="form-control form-control-sm"
                          placeholder="Hora fin"
                          value={form.horaFin ?? ''}
                          onChange={e => setForm(p => ({ ...p, horaFin: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Ubicación"
                          value={form.ubicacion ?? ''}
                          onChange={e => setForm(p => ({ ...p, ubicacion: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-2">
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          placeholder="Coste €"
                          value={form.costeEstimado ?? ''}
                          onChange={e => setForm(p => ({ ...p, costeEstimado: e.target.value ? parseFloat(e.target.value) : undefined }))}
                        />
                      </div>
                    </div>

                    <div className="row g-2 mb-2">
                      <div className="col-md-8">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="URL reserva"
                          value={form.urlReserva ?? ''}
                          onChange={e => setForm(p => ({ ...p, urlReserva: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-4 d-flex gap-3 align-items-center">
                        <div className="form-check form-check-sm mb-0">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={form.reservaNecesaria ?? false}
                            onChange={e => setForm(p => ({ ...p, reservaNecesaria: e.target.checked }))}
                            id="reservaNecesaria"
                          />
                          <label className="form-check-label small" htmlFor="reservaNecesaria">Reserva necesaria</label>
                        </div>
                        <div className="form-check form-check-sm mb-0">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={form.reservaConfirmada ?? false}
                            onChange={e => setForm(p => ({ ...p, reservaConfirmada: e.target.checked }))}
                            id="reservaConfirmada"
                          />
                          <label className="form-check-label small" htmlFor="reservaConfirmada">Confirmada</label>
                        </div>
                      </div>
                    </div>

                    <textarea
                      className="form-control form-control-sm mb-3"
                      rows={2}
                      placeholder="Notas..."
                      value={form.notas ?? ''}
                      onChange={e => setForm(p => ({ ...p, notas: e.target.value }))}
                    />

                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn btn-sm btn-outline-secondary" onClick={cerrarForm}>
                        Cancelar
                      </button>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={handleGuardar}
                        disabled={guardando || !form.nombre.trim()}
                      >
                        {guardando
                          ? <span className="spinner-border spinner-border-sm" />
                          : editandoActividad ? 'Guardar cambios' : 'Añadir actividad'
                        }
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="btn btn-outline-primary btn-sm mt-2 d-flex align-items-center gap-1"
                    onClick={() => abrirFormActividad(dia.id)}
                  >
                    <FaPlus size={11} /> Añadir actividad
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
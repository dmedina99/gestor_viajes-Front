import { useEffect, useState } from 'react'
import { FaStar, FaCheck } from 'react-icons/fa'
import { valoracionService, type ValoracionRequest, type ValoracionResponse } from '../../services/valoracionService'

interface Props {
  viajeId: number
}

export default function FormularioValoracion({ viajeId }: Props) {
  const [valoracion, setValoracion] = useState<ValoracionResponse | null>(null)
  const [form, setForm] = useState<ValoracionRequest>({
    puntuacion: 0,
    titulo: '',
    resena: '',
    loMejor: '',
    loPeor: '',
    volveria: undefined,
  })
  const [hover, setHover] = useState(0)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      try {
        const val = await valoracionService.obtener(viajeId)
        setValoracion(val)
        setForm({
          puntuacion: val.puntuacion,
          titulo:     val.titulo ?? '',
          resena:     val.resena ?? '',
          loMejor:    val.loMejor ?? '',
          loPeor:     val.loPeor ?? '',
          volveria:   val.volveria,
        })
      } catch {
        // Sin valoración aún
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [viajeId])

  const handleGuardar = async () => {
    if (!form.puntuacion || form.puntuacion === 0) return
    try {
      setGuardando(true)
      const result = await valoracionService.crearOActualizar(viajeId, form)
      setValoracion(result)
      setGuardado(true)
      setTimeout(() => setGuardado(false), 3000)
    } finally {
      setGuardando(false)
    }
  }

  if (loading) return null

  return (
    <div className="card border-0 shadow-sm mt-4">
      <div className="card-header bg-white fw-semibold border-bottom">
        ⭐ Valoración del viaje
      </div>
      <div className="card-body">

        {/* Estrellas */}
        <div className="mb-4 text-center">
          <p className="text-muted small mb-2">¿Cómo valorarías este viaje?</p>
          <div className="d-flex justify-content-center gap-2">
            {[1, 2, 3, 4, 5].map(i => (
              <FaStar
                key={i}
                size={36}
                style={{
                  cursor: 'pointer',
                  color: i <= (hover || form.puntuacion) ? '#ffc107' : '#dee2e6',
                  transition: 'color 0.15s'
                }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setForm(p => ({ ...p, puntuacion: i }))}
              />
            ))}
          </div>
          {form.puntuacion > 0 && (
            <div className="small text-muted mt-1">
              {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][form.puntuacion]}
            </div>
          )}
        </div>

        <div className="row g-3 mb-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Título de la valoración</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Ej: Una experiencia inolvidable"
              value={form.titulo}
              onChange={e => setForm(p => ({ ...p, titulo: e.target.value }))}
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Reseña</label>
            <textarea
              className="form-control form-control-sm"
              rows={3}
              placeholder="Cuenta cómo fue el viaje..."
              value={form.resena}
              onChange={e => setForm(p => ({ ...p, resena: e.target.value }))}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">👍 Lo mejor</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Lo que más te gustó..."
              value={form.loMejor}
              onChange={e => setForm(p => ({ ...p, loMejor: e.target.value }))}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">👎 Lo peor</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Lo que menos te gustó..."
              value={form.loPeor}
              onChange={e => setForm(p => ({ ...p, loPeor: e.target.value }))}
            />
          </div>
        </div>

        {/* ¿Volverías? */}
        <div className="mb-4">
          <label className="form-label small fw-semibold">¿Volverías a este destino?</label>
          <div className="d-flex gap-3">
            <button
              type="button"
              className={`btn btn-sm ${form.volveria === true ? 'btn-success' : 'btn-outline-success'}`}
              onClick={() => setForm(p => ({ ...p, volveria: true }))}
            >
              ✓ Sí, volvería
            </button>
            <button
              type="button"
              className={`btn btn-sm ${form.volveria === false ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setForm(p => ({ ...p, volveria: false }))}
            >
              ✗ No volvería
            </button>
          </div>
        </div>

        {/* Botón guardar */}
        <div className="d-flex justify-content-end">
          <button
            className="btn btn-primary px-4"
            onClick={handleGuardar}
            disabled={guardando || form.puntuacion === 0}
          >
            {guardando ? (
              <span className="spinner-border spinner-border-sm me-2" />
            ) : guardado ? (
              <><FaCheck className="me-2" />¡Guardado!</>
            ) : (
              <><FaStar className="me-2" />{valoracion ? 'Actualizar valoración' : 'Guardar valoración'}</>
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
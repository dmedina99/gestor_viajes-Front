import { useEffect, useState } from 'react'
import { FaPlus, FaTrash, FaCheck } from 'react-icons/fa'
import { checklistService } from '../../services/checklistService'
import type{ ChecklistItem, ChecklistRequest, CategoriaChecklist } from '../../types'

const CATEGORIA_CONFIG: Record<CategoriaChecklist, { label: string; emoji: string; color: string }> = {
  documentos: { label: 'Documentos',  emoji: '📄', color: '#0d6efd' },
  electronica:{ label: 'Electrónica', emoji: '💻', color: '#6f42c1' },
  higiene:    { label: 'Higiene',     emoji: '🧴', color: '#20c997' },
  ropa:       { label: 'Ropa',        emoji: '👕', color: '#fd7e14' },
  medicinas:  { label: 'Medicinas',   emoji: '💊', color: '#dc3545' },
  varios:     { label: 'Varios',      emoji: '📦', color: '#6c757d' },
}

const CATEGORIAS: CategoriaChecklist[] = [
  'documentos', 'electronica', 'higiene', 'ropa', 'medicinas', 'varios'
]

interface Props {
  viajeId: number
}

export default function VistaChecklist({ viajeId }: Props) {
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState<ChecklistRequest>({ nombre: '', categoria: 'varios' })
  const [guardando, setGuardando] = useState(false)
  const [categoriaAbierta, setCategoriaAbierta] = useState<CategoriaChecklist | null>(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await checklistService.listar(viajeId)
        setItems(data)
        // Abrir la primera categoría que tenga items
        const primeraConItems = CATEGORIAS.find(c => data.some(i => i.categoria === c))
        if (primeraConItems) setCategoriaAbierta(primeraConItems)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [viajeId])

  const handleGuardar = async () => {
    if (!form.nombre.trim()) return
    try {
      setGuardando(true)
      const nuevo = await checklistService.crear(viajeId, form)
      setItems(prev => [...prev, nuevo])
      setForm({ nombre: '', categoria: form.categoria })
      setMostrarForm(false)
      setCategoriaAbierta(nuevo.categoria)
    } finally {
      setGuardando(false)
    }
  }

  const handleToggle = async (item: ChecklistItem) => {
    const actualizado = await checklistService.toggle(viajeId, item.id)
    setItems(prev => prev.map(i => i.id === item.id ? actualizado : i))
  }

  const handleEliminar = async (itemId: number) => {
    await checklistService.eliminar(viajeId, itemId)
    setItems(prev => prev.filter(i => i.id !== itemId))
  }

  const totalItems = items.length
  const completados = items.filter(i => i.completado).length
  const porcentaje = totalItems > 0 ? Math.round((completados / totalItems) * 100) : 0

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" />
    </div>
  )

  return (
    <div>

      {/* Cabecera con progreso */}
      <div className="card border-0 shadow-sm mb-4 p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-0">Checklist pre-viaje</h5>
            <p className="text-muted small mb-0">
              {completados} de {totalItems} items completados
            </p>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className={`fs-4 fw-bold ${porcentaje === 100 ? 'text-success' : 'text-primary'}`}>
              {porcentaje}%
            </span>
            <button
              className="btn btn-primary btn-sm d-flex align-items-center gap-1"
              onClick={() => setMostrarForm(p => !p)}
            >
              <FaPlus size={11} /> Añadir item
            </button>
          </div>
        </div>

        <div className="progress" style={{ height: 12, borderRadius: 6 }}>
          <div
            className={`progress-bar ${porcentaje === 100 ? 'bg-success' : 'bg-primary'}`}
            style={{ width: `${porcentaje}%`, transition: 'width 0.4s ease', borderRadius: 6 }}
          />
        </div>

        {porcentaje === 100 && totalItems > 0 && (
          <div className="alert alert-success mb-0 mt-3 py-2 text-center">
            🎉 ¡Todo listo para el viaje!
          </div>
        )}
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div className="card border-0 shadow-sm mb-4 p-3" style={{ backgroundColor: '#f0f4ff' }}>
          <h6 className="fw-semibold mb-3">➕ Nuevo item</h6>
          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Nombre del item *"
                value={form.nombre}
                onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleGuardar()}
                autoFocus
              />
            </div>
            <div className="col-md-4">
              <select
                className="form-select form-select-sm"
                value={form.categoria}
                onChange={e => setForm(p => ({ ...p, categoria: e.target.value as CategoriaChecklist }))}
              >
                {CATEGORIAS.map(c => (
                  <option key={c} value={c}>
                    {CATEGORIA_CONFIG[c].emoji} {CATEGORIA_CONFIG[c].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setMostrarForm(false)}
            >
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-primary"
              onClick={handleGuardar}
              disabled={guardando || !form.nombre.trim()}
            >
              {guardando
                ? <span className="spinner-border spinner-border-sm" />
                : 'Añadir'
              }
            </button>
          </div>
        </div>
      )}

      {/* Sin items */}
      {totalItems === 0 && (
        <div className="text-center py-5 text-muted">
          <span style={{ fontSize: 48 }}>✅</span>
          <p className="mt-3">No hay items en el checklist</p>
        </div>
      )}

      {/* Items agrupados por categoría */}
      {CATEGORIAS.map(categoria => {
        const itemsCategoria = items.filter(i => i.categoria === categoria)
        if (itemsCategoria.length === 0) return null

        const completadosCategoria = itemsCategoria.filter(i => i.completado).length
        const abierta = categoriaAbierta === categoria

        return (
          <div key={categoria} className="card border-0 shadow-sm mb-3">

            {/* Cabecera categoría */}
            <div
              className="card-header bg-white d-flex justify-content-between align-items-center py-3"
              style={{ cursor: 'pointer', borderRadius: abierta ? '8px 8px 0 0' : 8 }}
              onClick={() => setCategoriaAbierta(abierta ? null : categoria)}
            >
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-flex align-items-center justify-content-center rounded"
                  style={{
                    width: 32, height: 32,
                    backgroundColor: CATEGORIA_CONFIG[categoria].color + '20',
                    fontSize: 16
                  }}
                >
                  {CATEGORIA_CONFIG[categoria].emoji}
                </span>
                <span className="fw-semibold">{CATEGORIA_CONFIG[categoria].label}</span>
                <span className="badge bg-light text-muted border" style={{ fontSize: 11 }}>
                  {completadosCategoria}/{itemsCategoria.length}
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                {completadosCategoria === itemsCategoria.length && (
                  <span className="badge bg-success" style={{ fontSize: 10 }}>✓ Completo</span>
                )}
                <div
                  className="progress"
                  style={{ width: 60, height: 6 }}
                >
                  <div
                    className="progress-bar"
                    style={{
                      width: `${(completadosCategoria / itemsCategoria.length) * 100}%`,
                      backgroundColor: CATEGORIA_CONFIG[categoria].color
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Items de la categoría */}
            {abierta && (
              <div className="card-body pt-2 pb-2">
                {itemsCategoria.map(item => (
                  <div
                    key={item.id}
                    className="d-flex align-items-center gap-3 py-2 px-2 rounded mb-1"
                    style={{
                      backgroundColor: item.completado ? '#f8fff8' : 'transparent',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    {/* Checkbox */}
                    <button
                      className={`btn btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center flex-shrink-0 ${
                        item.completado ? 'btn-success' : 'btn-outline-secondary'
                      }`}
                      style={{ width: 28, height: 28 }}
                      onClick={() => handleToggle(item)}
                    >
                      {item.completado && <FaCheck size={11} />}
                    </button>

                    {/* Nombre */}
                    <span
                      className={`flex-grow-1 ${item.completado ? 'text-decoration-line-through text-muted' : ''}`}
                    >
                      {item.nombre}
                    </span>

                    {/* Eliminar */}
                    <button
                      className="btn btn-sm btn-outline-danger py-0 px-2 opacity-0"
                      style={{ transition: 'opacity 0.2s' }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                      onClick={() => handleEliminar(item.id)}
                    >
                      <FaTrash size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}

    </div>
  )
}
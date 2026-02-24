import { useEffect, useState } from 'react'
import { FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaListUl } from 'react-icons/fa'
import { plantillaService, type Plantilla, type PlantillaRequest } from '../services/plantillaService'

const CATEGORIA_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  documentos:  { label: 'Documentos',  emoji: '📄', color: '#0d6efd' },
  electronica: { label: 'Electrónica', emoji: '💻', color: '#6f42c1' },
  higiene:     { label: 'Higiene',     emoji: '🧴', color: '#20c997' },
  ropa:        { label: 'Ropa',        emoji: '👕', color: '#fd7e14' },
  medicinas:   { label: 'Medicinas',   emoji: '💊', color: '#dc3545' },
  varios:      { label: 'Varios',      emoji: '📦', color: '#6c757d' },
}

const CATEGORIAS = Object.keys(CATEGORIA_CONFIG)

const FORM_VACIO: PlantillaRequest = { nombre: '', categoria: 'varios', orden: 0, activa: true }

export default function PlantillasChecklist() {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<number | null>(null)
  const [form, setForm] = useState<PlantillaRequest>(FORM_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todas')
  const [soloActivas, setSoloActivas] = useState(false)

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await plantillaService.listar()
        setPlantillas(data)
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [])

  const abrirEdicion = (p: Plantilla) => {
    setEditando(p.id)
    setForm({ nombre: p.nombre, categoria: p.categoria, orden: p.orden, activa: p.activa })
    setMostrarForm(true)
  }

  const cerrarForm = () => {
    setMostrarForm(false)
    setEditando(null)
    setForm(FORM_VACIO)
  }

  const handleGuardar = async () => {
    if (!form.nombre.trim()) return
    try {
      setGuardando(true)
      if (editando) {
        const actualizada = await plantillaService.actualizar(editando, form)
        setPlantillas(prev => prev.map(p => p.id === editando ? actualizada : p))
      } else {
        const nueva = await plantillaService.crear(form)
        setPlantillas(prev => [...prev, nueva])
      }
      cerrarForm()
    } finally {
      setGuardando(false)
    }
  }

  const handleEliminar = async (id: number) => {
    await plantillaService.eliminar(id)
    setPlantillas(prev => prev.filter(p => p.id !== id))
  }

  const handleToggleActiva = async (p: Plantilla) => {
    const actualizada = await plantillaService.actualizar(p.id, { ...p, activa: !p.activa })
    setPlantillas(prev => prev.map(x => x.id === p.id ? actualizada : x))
  }

  const plantillasFiltradas = plantillas
    .filter(p => filtroCategoria === 'todas' || p.categoria === filtroCategoria)
    .filter(p => !soloActivas || p.activa)

  const totalActivas = plantillas.filter(p => p.activa).length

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
          <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <FaListUl /> Plantillas de Checklist
          </h2>
          <p className="text-muted mb-0">
            {plantillas.length} plantillas · {totalActivas} activas ·
            Se copian automáticamente al crear un viaje
          </p>
        </div>
        <button
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => { setMostrarForm(true); setEditando(null); setForm(FORM_VACIO) }}
        >
          <FaPlus /> Nueva plantilla
        </button>
      </div>

      {/* Filtros */}
      <div className="card border-0 shadow-sm mb-4 p-3">
        <div className="d-flex flex-wrap align-items-center gap-3">
          <div className="d-flex flex-wrap gap-2">
            <button
              className={`btn btn-sm ${filtroCategoria === 'todas' ? 'btn-dark' : 'btn-outline-secondary'}`}
              onClick={() => setFiltroCategoria('todas')}
            >
              Todas
            </button>
            {CATEGORIAS.map(c => (
              <button
                key={c}
                className={`btn btn-sm ${filtroCategoria === c ? 'btn-dark' : 'btn-outline-secondary'}`}
                onClick={() => setFiltroCategoria(c)}
              >
                {CATEGORIA_CONFIG[c].emoji} {CATEGORIA_CONFIG[c].label}
              </button>
            ))}
          </div>
          <div className="ms-auto form-check form-switch mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="soloActivas"
              checked={soloActivas}
              onChange={e => setSoloActivas(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="soloActivas">
              Solo activas
            </label>
          </div>
        </div>
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div className="card border-0 shadow-sm mb-4 p-3" style={{ backgroundColor: '#f0f4ff' }}>
          <h6 className="fw-semibold mb-3">
            {editando ? '✏️ Editar plantilla' : '➕ Nueva plantilla'}
          </h6>
          <div className="row g-2 mb-3">
            <div className="col-md-5">
              <label className="form-label small fw-semibold mb-1">Nombre *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Pasaporte"
                value={form.nombre}
                onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleGuardar()}
                autoFocus
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Categoría</label>
              <select
                className="form-select form-select-sm"
                value={form.categoria}
                onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))}
              >
                {CATEGORIAS.map(c => (
                  <option key={c} value={c}>
                    {CATEGORIA_CONFIG[c].emoji} {CATEGORIA_CONFIG[c].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold mb-1">Orden</label>
              <input
                type="number"
                className="form-control form-control-sm"
                min={0}
                value={form.orden ?? 0}
                onChange={e => setForm(p => ({ ...p, orden: parseInt(e.target.value) }))}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <div className="form-check form-switch mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="activaForm"
                  checked={form.activa ?? true}
                  onChange={e => setForm(p => ({ ...p, activa: e.target.checked }))}
                />
                <label className="form-check-label small" htmlFor="activaForm">Activa</label>
              </div>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2">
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
                : editando ? 'Guardar cambios' : 'Crear plantilla'
              }
            </button>
          </div>
        </div>
      )}

      {/* Sin plantillas */}
      {plantillasFiltradas.length === 0 && (
        <div className="text-center py-5 text-muted">
          <span style={{ fontSize: 48 }}>✅</span>
          <p className="mt-3">No hay plantillas{filtroCategoria !== 'todas' ? ' en esta categoría' : ''}</p>
        </div>
      )}

      {/* Plantillas agrupadas por categoría */}
      {CATEGORIAS.map(categoria => {
        const items = plantillasFiltradas.filter(p => p.categoria === categoria)
        if (items.length === 0) return null

        return (
          <div key={categoria} className="card border-0 shadow-sm mb-4">
            <div
              className="card-header bg-white d-flex align-items-center gap-2 py-3"
              style={{ borderRadius: '8px 8px 0 0' }}
            >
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
              <span className="badge bg-light text-muted border ms-1" style={{ fontSize: 11 }}>
                {items.length} items · {items.filter(p => p.activa).length} activos
              </span>
            </div>
            <div className="card-body p-0">
              <table className="table table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="small text-muted fw-semibold ps-4">Nombre</th>
                    <th className="small text-muted fw-semibold text-center">Orden</th>
                    <th className="small text-muted fw-semibold text-center">Estado</th>
                    <th className="small text-muted fw-semibold text-end pe-4">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.sort((a, b) => a.orden - b.orden).map(p => (
                    <tr key={p.id} className={!p.activa ? 'opacity-50' : ''}>
                      <td className="ps-4">
                        <span className={!p.activa ? 'text-decoration-line-through text-muted' : ''}>
                          {p.nombre}
                        </span>
                      </td>
                      <td className="text-center text-muted small">{p.orden}</td>
                      <td className="text-center">
                        <button
                          className={`btn btn-sm py-0 px-2 ${p.activa ? 'btn-success' : 'btn-outline-secondary'}`}
                          onClick={() => handleToggleActiva(p)}
                          title={p.activa ? 'Desactivar' : 'Activar'}
                        >
                          {p.activa
                            ? <><FaCheck size={10} className="me-1" />Activa</>
                            : <><FaTimes size={10} className="me-1" />Inactiva</>
                          }
                        </button>
                      </td>
                      <td className="text-end pe-4">
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            className="btn btn-sm btn-outline-secondary py-0 px-2"
                            onClick={() => abrirEdicion(p)}
                          >
                            <FaEdit size={11} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger py-0 px-2"
                            onClick={() => handleEliminar(p.id)}
                          >
                            <FaTrash size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

    </div>
  )
}
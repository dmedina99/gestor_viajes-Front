import { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaExternalLinkAlt, FaCheck, FaTimes, FaClock, FaEdit } from 'react-icons/fa'
import { documentoService } from "../../services/documentoService";
import type {
  DocumentoViaje,
  DocumentoRequest,
  TipoDocumento,
  EstadoDocumento,
} from "../../types";

const TIPO_EMOJIS: Record<TipoDocumento, string> = {
  vuelo: "✈️",
  hotel: "🏨",
  alquiler_coche: "🚗",
  seguro: "🛡️",
  actividad: "🎭",
  tren: "🚂",
  bus: "🚌",
  ferry: "⛴️",
  otro: "📄",
};

const TIPO_LABELS: Record<TipoDocumento, string> = {
  vuelo: "Vuelo",
  hotel: "Hotel",
  alquiler_coche: "Alquiler coche",
  seguro: "Seguro",
  actividad: "Actividad",
  tren: "Tren",
  bus: "Bus",
  ferry: "Ferry",
  otro: "Otro",
};

const ESTADO_CONFIG: Record<
  EstadoDocumento,
  { label: string; color: string; icon: React.ReactNode }
> = {
  pendiente: {
    label: "Pendiente",
    color: "#ffc107",
    icon: <FaClock size={11} />,
  },
  confirmado: {
    label: "Confirmado",
    color: "#198754",
    icon: <FaCheck size={11} />,
  },
  cancelado: {
    label: "Cancelado",
    color: "#dc3545",
    icon: <FaTimes size={11} />,
  },
};

const TIPOS: TipoDocumento[] = [
  "vuelo",
  "hotel",
  "alquiler_coche",
  "seguro",
  "actividad",
  "tren",
  "bus",
  "ferry",
  "otro",
];

const FORM_VACIO: DocumentoRequest = {
  tipo: "vuelo",
  titulo: "",
  numeroConfirmacion: "",
  proveedor: "",
  fechaInicio: "",
  fechaFin: "",
  ubicacion: "",
  coste: undefined,
  urlReserva: "",
  notas: "",
  estado: "pendiente",
};

interface Props {
  viajeId: number;
  moneda: string;
}

export default function VistaDocumentos({ viajeId, moneda }: Props) {
  const [documentos, setDocumentos] = useState<DocumentoViaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState<DocumentoRequest>(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState<TipoDocumento | "todos">(
    "todos",
  );
  const [editandoDoc, setEditandoDoc] = useState<number | null>(null);
  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await documentoService.listar(viajeId);
        setDocumentos(data);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [viajeId]);

  const handleGuardar = async () => {
    if (!form.titulo.trim()) return;
    try {
      setGuardando(true);
      if (editandoDoc) {
        const actualizado = await documentoService.actualizar(
          viajeId,
          editandoDoc,
          form,
        );
        setDocumentos((prev) =>
          prev.map((d) => (d.id === editandoDoc ? actualizado : d)),
        );
        setEditandoDoc(null);
      } else {
        const nuevo = await documentoService.crear(viajeId, form);
        setDocumentos((prev) => [...prev, nuevo]);
      }
      setForm(FORM_VACIO);
      setMostrarForm(false);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (docId: number) => {
    await documentoService.eliminar(viajeId, docId);
    setDocumentos((prev) => prev.filter((d) => d.id !== docId));
  };
  const abrirEdicion = (doc: DocumentoViaje) => {
    setEditandoDoc(doc.id);
    setForm({
      tipo: doc.tipo,
      titulo: doc.titulo,
      numeroConfirmacion: doc.numeroConfirmacion ?? "",
      proveedor: doc.proveedor ?? "",
      fechaInicio: doc.fechaInicio ? doc.fechaInicio.slice(0, 16) : "",
      fechaFin: doc.fechaFin ? doc.fechaFin.slice(0, 16) : "",
      ubicacion: doc.ubicacion ?? "",
      coste: doc.coste,
      urlReserva: doc.urlReserva ?? "",
      notas: doc.notas ?? "",
      estado: doc.estado,
    });
    setMostrarForm(true);
  };

  const documentosFiltrados =
    filtroTipo === "todos"
      ? documentos
      : documentos.filter((d) => d.tipo === filtroTipo);

  const formatFechaHora = (fecha?: string) => {
    if (!fecha) return "—";
    return new Date(fecha).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );

  return (
    <div>
      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="fw-bold mb-0">Documentos y reservas</h5>
          <p className="text-muted small mb-0">
            {documentos.length} documento{documentos.length !== 1 ? "s" : ""} ·{" "}
            {documentos.filter((d) => d.estado === "confirmado").length}{" "}
            confirmados ·{" "}
            {documentos.filter((d) => d.estado === "pendiente").length}{" "}
            pendientes
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm d-flex align-items-center gap-1"
          onClick={() => setMostrarForm((p) => !p)}
        >
          <FaPlus size={11} /> Nuevo documento
        </button>
      </div>

      {/* Filtro por tipo */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          className={`btn btn-sm ${filtroTipo === "todos" ? "btn-dark" : "btn-outline-secondary"}`}
          onClick={() => setFiltroTipo("todos")}
        >
          Todos
        </button>
        {TIPOS.map((t) => (
          <button
            key={t}
            className={`btn btn-sm ${filtroTipo === t ? "btn-dark" : "btn-outline-secondary"}`}
            onClick={() => setFiltroTipo(t)}
          >
            {TIPO_EMOJIS[t]} {TIPO_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div
          className="card border-0 shadow-sm mb-4 p-3"
          style={{ backgroundColor: "#f0f4ff" }}
        >
          <h6 className="fw-semibold mb-3">
            {editandoDoc ? "✏️ Editar documento" : "➕ Añadir documento"}
          </h6>

          <div className="row g-2 mb-2">
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Tipo</label>
              <select
                className="form-select form-select-sm"
                value={form.tipo}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    tipo: e.target.value as TipoDocumento,
                  }))
                }
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {TIPO_EMOJIS[t]} {TIPO_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-semibold mb-1">
                Título *
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Vuelo Madrid - Roma"
                value={form.titulo}
                onChange={(e) =>
                  setForm((p) => ({ ...p, titulo: e.target.value }))
                }
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold mb-1">
                Estado
              </label>
              <select
                className="form-select form-select-sm"
                value={form.estado}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    estado: e.target.value as EstadoDocumento,
                  }))
                }
              >
                <option value="pendiente">Pendiente</option>
                <option value="confirmado">Confirmado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold mb-1">Coste</label>
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder={`0.00 ${moneda}`}
                min={0}
                step={0.01}
                value={form.coste ?? ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    coste: e.target.value
                      ? parseFloat(e.target.value)
                      : undefined,
                  }))
                }
              />
            </div>
          </div>

          <div className="row g-2 mb-2">
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">
                Proveedor
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Iberia, Booking..."
                value={form.proveedor}
                onChange={(e) =>
                  setForm((p) => ({ ...p, proveedor: e.target.value }))
                }
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">
                Nº Confirmación
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: ABC123"
                value={form.numeroConfirmacion}
                onChange={(e) =>
                  setForm((p) => ({ ...p, numeroConfirmacion: e.target.value }))
                }
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">
                Ubicación
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Terminal 4, Madrid"
                value={form.ubicacion}
                onChange={(e) =>
                  setForm((p) => ({ ...p, ubicacion: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="row g-2 mb-2">
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">
                Fecha inicio
              </label>
              <input
                type="datetime-local"
                className="form-control form-control-sm"
                value={form.fechaInicio}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fechaInicio: e.target.value }))
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">
                Fecha fin
              </label>
              <input
                type="datetime-local"
                className="form-control form-control-sm"
                value={form.fechaFin}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fechaFin: e.target.value }))
                }
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">
                URL reserva
              </label>
              <input
                type="url"
                className="form-control form-control-sm"
                placeholder="https://..."
                value={form.urlReserva}
                onChange={(e) =>
                  setForm((p) => ({ ...p, urlReserva: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold mb-1">Notas</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              placeholder="Notas adicionales..."
              value={form.notas}
              onChange={(e) =>
                setForm((p) => ({ ...p, notas: e.target.value }))
              }
            />
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                setMostrarForm(false);
                setEditandoDoc(null);
                setForm(FORM_VACIO);
              }}
            >
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-primary"
              onClick={handleGuardar}
              disabled={guardando || !form.titulo.trim()}
            >
              {guardando ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                "Guardar documento"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Sin documentos */}
      {documentosFiltrados.length === 0 && (
        <div className="text-center py-5 text-muted">
          <span style={{ fontSize: 48 }}>📄</span>
          <p className="mt-3">
            No hay documentos{filtroTipo !== "todos" ? " de este tipo" : ""}
          </p>
        </div>
      )}

      {/* Lista de documentos */}
      <div className="d-flex flex-column gap-3">
        {documentosFiltrados.map((doc) => (
          <div key={doc.id} className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div className="d-flex gap-3 align-items-start">
                  <span style={{ fontSize: 28 }}>{TIPO_EMOJIS[doc.tipo]}</span>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="fw-semibold">{doc.titulo}</span>
                      <span
                        className="badge d-flex align-items-center gap-1"
                        style={{
                          backgroundColor: ESTADO_CONFIG[doc.estado].color,
                          fontSize: 10,
                          color: doc.estado === "pendiente" ? "#000" : "#fff",
                        }}
                      >
                        {ESTADO_CONFIG[doc.estado].icon}
                        {ESTADO_CONFIG[doc.estado].label}
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-3 small text-muted">
                      {doc.proveedor && <span>🏢 {doc.proveedor}</span>}
                      {doc.numeroConfirmacion && (
                        <span>🔑 {doc.numeroConfirmacion}</span>
                      )}
                      {doc.ubicacion && <span>📍 {doc.ubicacion}</span>}
                      {doc.coste && (
                        <span>
                          💶 {doc.coste.toFixed(2)} {moneda}
                        </span>
                      )}
                    </div>

                    {(doc.fechaInicio || doc.fechaFin) && (
                      <div className="small text-muted mt-1">
                        📅 {formatFechaHora(doc.fechaInicio)}
                        {doc.fechaFin && ` → ${formatFechaHora(doc.fechaFin)}`}
                      </div>
                    )}

                    {doc.notas && (
                      <div className="small text-muted fst-italic mt-1">
                        {doc.notas}
                      </div>
                    )}
                  </div>
                </div>

                <div className="d-flex gap-2 align-items-center">
                  {doc.urlReserva && (
                    <a
                      href={doc.urlReserva}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary py-0 px-2"
                    >
                      <FaExternalLinkAlt size={11} />
                    </a>
                  )}
                  <button
                    className="btn btn-sm btn-outline-secondary py-0 px-2"
                    onClick={() => abrirEdicion(doc)}
                  >
                    <FaEdit size={11} />
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger py-0 px-2"
                    onClick={() => handleEliminar(doc.id)}
                  >
                    <FaTrash size={11} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

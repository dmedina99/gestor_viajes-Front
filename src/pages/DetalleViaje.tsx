import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
  FaPlane,
  FaCalendarAlt,
  FaUsers,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { viajeService } from "../services/viajeService";
import type { ViajeDetalle, EstadoViaje } from "../types";
import VistaItinerario from "../components/itinerario/VistaItinerario";
import VistaGastos from "../components/gastos/VistaGastos";
import VistaDocumentos from "../components/documentos/VistaDocumentos";
import VistaChecklist from "../components/checklist/VistaChecklist";
import FormularioValoracion from "../components/valoracion/FormularioValoracion";
import BotonMaleta from "../components/vestuario/BotonMaleta";

type Pestana = "itinerario" | "gastos" | "documentos" | "checklist" | "info";

const ESTADO_COLORS: Record<EstadoViaje, string> = {
  planificando: "#6c757d",
  reservado: "#0d6efd",
  en_curso: "#198754",
  completado: "#6f42c1",
  cancelado: "#dc3545",
};

const ESTADO_LABELS: Record<EstadoViaje, string> = {
  planificando: "Planificando",
  reservado: "Reservado",
  en_curso: "En curso",
  completado: "Completado",
  cancelado: "Cancelado",
};

export default function DetalleViaje() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [viaje, setViaje] = useState<ViajeDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [pestana, setPestana] = useState<Pestana>("itinerario");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cargarViaje = useCallback(async () => {
    try {
      setLoading(true);
      const data = await viajeService.obtener(Number(id));
      setViaje(data);
    } catch {
      navigate("/viajes");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    cargarViaje();
  }, [cargarViaje]);

  const handleEliminar = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await viajeService.eliminar(Number(id));
    navigate("/viajes");
  };

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const totalDias = viaje
    ? Math.round(
        (new Date(viaje.fechaFin).getTime() -
          new Date(viaje.fechaInicio).getTime()) /
          86400000,
      ) + 1
    : 0;

  if (loading)
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <div className="text-center">
          <div
            className="spinner-border text-primary mb-3"
            style={{ width: 48, height: 48 }}
          />
          <p className="text-muted">Cargando viaje...</p>
        </div>
      </div>
    );

  if (!viaje) return null;

  const porcentajeGasto =
    viaje.presupuestoEstimado && viaje.presupuestoEstimado > 0
      ? Math.min((viaje.gastoTotal / viaje.presupuestoEstimado) * 100, 100)
      : 0;

  return (
    <div className="container-fluid px-4 py-4">
      {/* Cabecera */}
      <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate("/viajes")}
          >
            <FaArrowLeft />
          </button>
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h2 className="fw-bold mb-0">{viaje.nombre}</h2>
              {viaje.codigoPais && (
                <img
                  src={`https://flagcdn.com/24x18/${viaje.codigoPais.toLowerCase()}.png`}
                  alt={viaje.pais}
                  style={{ borderRadius: 3 }}
                />
              )}
              <span
                className="badge"
                style={{
                  backgroundColor: ESTADO_COLORS[viaje.estado],
                  fontSize: "0.75rem",
                }}
              >
                {ESTADO_LABELS[viaje.estado]}
              </span>
            </div>
            <div className="d-flex align-items-center gap-3 text-muted small">
              <span className="d-flex align-items-center gap-1">
                <FaMapMarkerAlt size={12} /> {viaje.destinoPrincipal}
                {viaje.pais ? `, ${viaje.pais}` : ""}
              </span>
              <span className="d-flex align-items-center gap-1">
                <FaCalendarAlt size={12} /> {formatFecha(viaje.fechaInicio)} →{" "}
                {formatFecha(viaje.fechaFin)}
              </span>
              <span className="d-flex align-items-center gap-1">
                <FaUsers size={12} /> {viaje.numViajeros} viajero
                {viaje.numViajeros !== 1 ? "s" : ""}
              </span>
              <span className="d-flex align-items-center gap-1">
                <FaPlane size={12} /> {totalDias} días
              </span>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2">
          <BotonMaleta viajeId={Number(id)} nombreViaje={viaje.nombre} />
          <button
            className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
            onClick={() => navigate(`/viajes/${id}/editar`)}
          >
            <FaEdit /> Editar
          </button>
          <button
            className={`btn btn-sm d-flex align-items-center gap-1 ${confirmDelete ? "btn-danger" : "btn-outline-danger"}`}
            onClick={handleEliminar}
            onBlur={() => setConfirmDelete(false)}
          >
            <FaTrash /> {confirmDelete ? "¿Confirmar?" : "Eliminar"}
          </button>
        </div>
      </div>

      {/* Tarjetas resumen */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-3 fw-bold text-primary">{totalDias}</div>
            <div className="text-muted small">Días de viaje</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-3 fw-bold text-success">{viaje.numViajeros}</div>
            <div className="text-muted small">Viajeros</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-3 fw-bold text-warning">
              {viaje.gastoTotal.toFixed(0)}
              <span className="fs-6 ms-1">{viaje.moneda}</span>
            </div>
            <div className="text-muted small">Gasto total</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-3 fw-bold text-info">
              {viaje.presupuestoEstimado
                ? `${viaje.presupuestoEstimado.toFixed(0)} ${viaje.moneda}`
                : "—"}
            </div>
            <div className="text-muted small">Presupuesto</div>
          </div>
        </div>
      </div>

      {/* Barra de presupuesto */}
      {viaje.presupuestoEstimado && viaje.presupuestoEstimado > 0 && (
        <div className="card border-0 shadow-sm mb-4 px-4 py-3">
          <div className="d-flex justify-content-between small mb-2">
            <span className="fw-semibold">Presupuesto consumido</span>
            <span
              className={
                viaje.gastoTotal > viaje.presupuestoEstimado
                  ? "text-danger fw-bold"
                  : "text-muted"
              }
            >
              {viaje.gastoTotal.toFixed(2)} /{" "}
              {viaje.presupuestoEstimado.toFixed(2)} {viaje.moneda} (
              {Math.round(porcentajeGasto)}%)
            </span>
          </div>
          <div className="progress" style={{ height: 10 }}>
            <div
              className={`progress-bar ${viaje.gastoTotal > viaje.presupuestoEstimado ? "bg-danger" : "bg-success"}`}
              style={{ width: `${porcentajeGasto}%`, transition: "width 0.5s" }}
            />
          </div>
        </div>
      )}

      {/* Pestañas */}
      <ul className="nav nav-tabs mb-4">
        {(
          [
            { key: "itinerario", label: "🗓️ Itinerario" },
            { key: "gastos", label: "💶 Gastos" },
            { key: "documentos", label: "📄 Documentos" },
            { key: "checklist", label: "✅ Checklist" },
            { key: "info", label: "ℹ️ Info" },
          ] as { key: Pestana; label: string }[]
        ).map((p) => (
          <li key={p.key} className="nav-item">
            <button
              className={`nav-link ${pestana === p.key ? "active fw-semibold" : ""}`}
              onClick={() => setPestana(p.key)}
            >
              {p.label}
            </button>
          </li>
        ))}
      </ul>

      {/* Contenido pestañas */}
      <div>
        {pestana === "itinerario" && <VistaItinerario viajeId={Number(id)} />}
        {pestana === "gastos" && (
          <VistaGastos
            viajeId={Number(id)}
            moneda={viaje.moneda}
            onGastoChange={cargarViaje}
          />
        )}
        {pestana === "documentos" && (
          <VistaDocumentos viajeId={Number(id)} moneda={viaje.moneda} />
        )}
        {pestana === "checklist" && <VistaChecklist viajeId={Number(id)} />}
        {pestana === "info" && (
          <div>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold border-bottom">
                    Información general
                  </div>
                  <div className="card-body">
                    <table className="table table-sm table-borderless mb-0">
                      <tbody>
                        <tr>
                          <td className="text-muted">Nombre</td>
                          <td className="fw-semibold">{viaje.nombre}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Destino</td>
                          <td>{viaje.destinoPrincipal}</td>
                        </tr>
                        {viaje.destinosSecundarios && (
                          <tr>
                            <td className="text-muted">Otros destinos</td>
                            <td>{viaje.destinosSecundarios}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="text-muted">País</td>
                          <td>{viaje.pais || "—"}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Tipo</td>
                          <td>{viaje.tipo}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Estado</td>
                          <td>
                            <span
                              className="badge"
                              style={{
                                backgroundColor: ESTADO_COLORS[viaje.estado],
                              }}
                            >
                              {ESTADO_LABELS[viaje.estado]}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="text-muted">Viajeros</td>
                          <td>{viaje.numViajeros}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Moneda</td>
                          <td>{viaje.moneda}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold border-bottom">
                    Fechas y presupuesto
                  </div>
                  <div className="card-body">
                    <table className="table table-sm table-borderless mb-0">
                      <tbody>
                        <tr>
                          <td className="text-muted">Inicio</td>
                          <td>{formatFecha(viaje.fechaInicio)}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Fin</td>
                          <td>{formatFecha(viaje.fechaFin)}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Duración</td>
                          <td>{totalDias} días</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Presupuesto</td>
                          <td>
                            {viaje.presupuestoEstimado
                              ? `${viaje.presupuestoEstimado} ${viaje.moneda}`
                              : "—"}
                          </td>
                        </tr>
                        <tr>
                          <td className="text-muted">Gasto real</td>
                          <td>
                            {viaje.gastoTotal} {viaje.moneda}
                          </td>
                        </tr>
                        <tr>
                          <td className="text-muted">Creado</td>
                          <td>{formatFecha(viaje.fechaCreacion)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                {viaje.notas && (
                  <div className="card border-0 shadow-sm mt-3">
                    <div className="card-header bg-white fw-semibold border-bottom">
                      Notas
                    </div>
                    <div className="card-body">
                      <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                        {viaje.notas}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {viaje.estado === "completado" && (
              <FormularioValoracion viajeId={Number(id)} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlane,
  FaCheckCircle,
  FaSpinner,
  FaClock,
  FaGlobe,
  FaEuroSign,
  FaArrowRight,
  FaPlus,
  FaMapMarkerAlt,
} from "react-icons/fa";
import {
  estadisticasService,
  type DashboardStats,
} from "../services/estadisticasService";
import { viajeService } from "../services/viajeService";
import type { ViajeResumen, EstadoViaje, TipoViaje } from "../types";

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

const TIPO_EMOJIS: Record<TipoViaje, string> = {
  vacaciones: "🏖️",
  trabajo: "💼",
  escapada: "🚗",
  aventura: "🧗",
  cultural: "🏛️",
  playa: "🌊",
  otro: "✈️",
};

function diasHasta(fecha: string): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const objetivo = new Date(fecha + "T00:00:00");
  return Math.round((objetivo.getTime() - hoy.getTime()) / 86400000);
}

function TarjetaViaje({
  viaje,
  onClick,
}: {
  viaje: ViajeResumen;
  onClick: () => void;
}) {
  const formatFecha = (f: string) =>
    new Date(f + "T00:00:00").toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div
      className="card border-0 shadow-sm h-100"
      style={{ cursor: "pointer", transition: "transform 0.15s" }}
      onClick={onClick}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLElement).style.transform = "translateY(-2px)")
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLElement).style.transform = "translateY(0)")
      }
    >
      <div
        className="card-header border-0 py-2 px-3 d-flex justify-content-between align-items-center"
        style={{
          backgroundColor: ESTADO_COLORS[viaje.estado],
          borderRadius: "8px 8px 0 0",
        }}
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
          {viaje.pais ? `, ${viaje.pais}` : ""}
        </p>
        <div className="small text-muted mb-1">
          📅 {formatFecha(viaje.fechaInicio)} → {formatFecha(viaje.fechaFin)}
        </div>
        <div className="small text-muted d-flex justify-content-between align-items-center">
          <span>
            🗓️ {viaje.totalDias} días · 👥 {viaje.numViajeros} viajero
            {viaje.numViajeros !== 1 ? "s" : ""}
          </span>
          <span
            className="badge"
            style={{
              backgroundColor: ESTADO_COLORS[viaje.estado],
              fontSize: 10,
            }}
          >
            {ESTADO_LABELS[viaje.estado]}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todosViajes, setTodosViajes] = useState<ViajeResumen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [data, viajes] = await Promise.all([
          estadisticasService.getDashboard(),
          viajeService.listar(),
        ]);
        setStats(data);
        setTodosViajes(viajes);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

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
          <p className="text-muted">Cargando dashboard...</p>
        </div>
      </div>
    );

  if (!stats) return null;

  const diasParaProximo = stats.proximoViaje
    ? diasHasta(stats.proximoViaje.fechaInicio)
    : null;

  // Viajes recientes: los últimos 6 ordenados por fecha inicio desc
  const viajesRecientes = [...todosViajes]
    .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio))
    .slice(0, 6);

  // Viajes destacados (en curso + próximo + último completado)
  const viajesDestacados: { label: string; viaje: ViajeResumen }[] = [];
  if (stats.viajeEnCurso)
    viajesDestacados.push({ label: "✈️ En curso", viaje: stats.viajeEnCurso });
  if (stats.proximoViaje)
    viajesDestacados.push({
      label: "🗓️ Próximo viaje",
      viaje: stats.proximoViaje,
    });
  if (stats.ultimoViaje)
    viajesDestacados.push({
      label: "🏆 Último completado",
      viaje: stats.ultimoViaje,
    });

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
          onClick={() => navigate("/viajes/nuevo")}
        >
          <FaPlus /> Nuevo Viaje
        </button>
      </div>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        {[
          {
            icon: <FaPlane size={24} className="text-primary" />,
            valor: stats.totalViajes,
            label: "Total viajes",
            color: "",
          },
          {
            icon: <FaCheckCircle size={24} className="text-success" />,
            valor: stats.viajesCompletados,
            label: "Completados",
            color: "text-success",
          },
          {
            icon: <FaSpinner size={24} className="text-warning" />,
            valor: stats.viajesPlanificando,
            label: "Planificando",
            color: "text-warning",
          },
          {
            icon: <FaClock size={24} className="text-info" />,
            valor: stats.viajesEnCurso,
            label: "En curso",
            color: "text-info",
          },
          {
            icon: <FaGlobe size={24} style={{ color: "#6f42c1" }} />,
            valor: stats.totalPaisesVisitados,
            label: "Países",
            color: "",
          },
          {
            icon: <FaEuroSign size={24} className="text-danger" />,
            valor: stats.gastoTotalAcumulado.toFixed(0),
            label: "Gasto total €",
            color: "text-danger",
          },
        ].map((kpi, i) => (
          <div key={i} className="col-6 col-md-4 col-lg-2">
            <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
              <div className="mx-auto mb-2">{kpi.icon}</div>
              <div
                className={`fs-3 fw-bold ${kpi.color}`}
                style={i === 4 ? { color: "#6f42c1" } : {}}
              >
                {kpi.valor}
              </div>
              <div className="text-muted small">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Banner viaje en curso */}
      {stats.viajeEnCurso && (
        <div
          className="card border-0 shadow mb-4"
          style={{
            background: "linear-gradient(135deg, #198754, #20c997)",
            cursor: "pointer",
          }}
          onClick={() => navigate(`/viajes/${stats.viajeEnCurso!.id}`)}
        >
          <div className="card-body text-white py-4 px-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small fw-semibold opacity-75 mb-1">
                  ✈️ VIAJE EN CURSO
                </div>
                <h4 className="fw-bold mb-1">{stats.viajeEnCurso.nombre}</h4>
                <p className="mb-0 opacity-75">
                  <FaMapMarkerAlt size={12} className="me-1" />
                  {stats.viajeEnCurso.destinoPrincipal}
                  {stats.viajeEnCurso.pais && `, ${stats.viajeEnCurso.pais}`}
                </p>
              </div>
              <FaArrowRight size={24} className="opacity-75" />
            </div>
          </div>
        </div>
      )}

      {/* Banner próximo viaje */}
      {stats.proximoViaje && !stats.viajeEnCurso && (
        <div
          className="card border-0 shadow mb-4"
          style={{
            background: "linear-gradient(135deg, #1a1a2e, #0d6efd)",
            cursor: "pointer",
          }}
          onClick={() => navigate(`/viajes/${stats.proximoViaje!.id}`)}
        >
          <div className="card-body text-white py-4 px-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small fw-semibold opacity-75 mb-1">
                  🗓️ PRÓXIMO VIAJE
                </div>
                <h4 className="fw-bold mb-1">{stats.proximoViaje.nombre}</h4>
                <p className="mb-0 opacity-75">
                  <FaMapMarkerAlt size={12} className="me-1" />
                  {stats.proximoViaje.destinoPrincipal}
                  {stats.proximoViaje.pais && `, ${stats.proximoViaje.pais}`}
                </p>
              </div>
              {diasParaProximo !== null && (
                <div className="text-end">
                  <div className="display-6 fw-bold">{diasParaProximo}</div>
                  <div className="small opacity-75">días restantes</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
{/* Viajes destacados */}
{viajesDestacados.length > 0 && (
  <div className="mb-5">
    <div className="d-flex flex-wrap gap-4">
      {viajesDestacados.map(({ label, viaje }) => (
        <div key={viaje.id} style={{ width: 320, minWidth: 280 }}>
          <h5 className="fw-bold mb-3">{label}</h5>
          <TarjetaViaje
            viaje={viaje}
            onClick={() => navigate(`/viajes/${viaje.id}`)}
          />
        </div>
      ))}
    </div>
  </div>
)}

      {/* Todos los viajes recientes */}
      {viajesRecientes.length > 0 && (
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">🕐 Viajes recientes</h5>
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => navigate("/viajes")}
            >
              Ver todos
            </button>
          </div>
          <div className="row g-3">
         {viajesRecientes
  .filter(v =>
    v.id !== stats.viajeEnCurso?.id &&
    v.id !== stats.proximoViaje?.id &&
    v.id !== stats.ultimoViaje?.id
  )
  .map(viaje => (
    <div key={viaje.id} style={{ width: 320, minWidth: 280 }}>
      <TarjetaViaje
        viaje={viaje}
        onClick={() => navigate(`/viajes/${viaje.id}`)}
      />
    </div>
  ))
}
          </div>
        </div>
      )}
      {/* Sin viajes */}
      {stats.totalViajes === 0 && (
        <div className="text-center py-5">
          <FaPlane size={48} className="text-muted mb-3 opacity-25" />
          <h5 className="text-muted">Aún no tienes viajes</h5>
          <p className="text-muted small">
            Crea tu primer viaje para empezar a planificar
          </p>
          <button
            className="btn btn-primary mt-2"
            onClick={() => navigate("/viajes/nuevo")}
          >
            <FaPlus className="me-2" />
            Crear primer viaje
          </button>
        </div>
      )}
    </div>
  );
}

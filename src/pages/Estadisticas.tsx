import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { viajeService } from "../services/viajeService";
import { valoracionService } from "../services/valoracionService";
import type { ViajeResumen, TipoViaje } from "../types";
import MapaMundial from "../components/mapa/MapaMundial";

const TIPO_EMOJIS: Record<TipoViaje, string> = {
  vacaciones: "🏖️",
  trabajo: "💼",
  escapada: "🚗",
  aventura: "🧗",
  cultural: "🏛️",
  playa: "🌊",
  otro: "✈️",
};

const COLORES = [
  "#0d6efd",
  "#198754",
  "#ffc107",
  "#dc3545",
  "#6f42c1",
  "#20c997",
  "#fd7e14",
];

export default function Estadisticas() {
  const navigate = useNavigate();
  const [viajes, setViajes] = useState<ViajeResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [valoracionMedia, setValoracionMedia] = useState<number>(0);

  useEffect(() => {
    const cargar = async () => {
      try {
        const todos = await viajeService.listar();
        setViajes(todos);

        const completados = todos.filter((v) => v.estado === "completado");
        let totalPuntuacion = 0;
        let conValoracion = 0;
        await Promise.allSettled(
          completados.map(async (v) => {
            try {
              const val = await valoracionService.obtener(v.id);
              totalPuntuacion += val.puntuacion;
              conValoracion++;
            } catch {
              /* sin valoración */
            }
          }),
        );
        if (conValoracion > 0)
          setValoracionMedia(totalPuntuacion / conValoracion);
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
        <div
          className="spinner-border text-primary"
          style={{ width: 48, height: 48 }}
        />
      </div>
    );

  const completados = viajes.filter((v) => v.estado === "completado");
  const totalGasto = viajes.reduce((s, v) => s + (v.gastoTotal ?? 0), 0);
  const totalDias = viajes.reduce((s, v) => s + (v.totalDias ?? 0), 0);
  const paises = new Set(completados.filter((v) => v.pais).map((v) => v.pais!));

  // Viajes por año
  const porAnio = viajes.reduce(
    (acc, v) => {
      const anio = new Date(v.fechaInicio).getFullYear().toString();
      acc[anio] = (acc[anio] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const datosAnio = Object.entries(porAnio)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([anio, total]) => ({ anio, total }));

  // Gasto por año
  const gastoPorAnio = viajes.reduce(
    (acc, v) => {
      const anio = new Date(v.fechaInicio).getFullYear().toString();
      acc[anio] = (acc[anio] ?? 0) + (v.gastoTotal ?? 0);
      return acc;
    },
    {} as Record<string, number>,
  );
  const datosGastoAnio = Object.entries(gastoPorAnio)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([anio, gasto]) => ({ anio, gasto: Math.round(gasto) }));

  // Viajes por tipo
  const porTipo = viajes.reduce(
    (acc, v) => {
      acc[v.tipo] = (acc[v.tipo] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const datosTipo = Object.entries(porTipo).map(([tipo, total], i) => ({
    name: `${TIPO_EMOJIS[tipo as TipoViaje]} ${tipo}`,
    value: total,
    color: COLORES[i % COLORES.length],
  }));

  // Viajes por mes
  const porMes = viajes.reduce(
    (acc, v) => {
      const mes = new Date(v.fechaInicio + "T00:00:00").toLocaleDateString(
        "es-ES",
        { month: "short" },
      );
      acc[mes] = (acc[mes] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const MESES = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const datosMes = MESES.map((mes) => ({ mes, total: porMes[mes] ?? 0 }));

  // Top destinos
  const porDestino = completados.reduce(
    (acc, v) => {
      const key = v.destinoPrincipal;
      if (!acc[key])
        acc[key] = { destino: key, pais: v.pais ?? "", veces: 0, gasto: 0 };
      acc[key].veces++;
      acc[key].gasto += v.gastoTotal ?? 0;
      return acc;
    },
    {} as Record<
      string,
      { destino: string; pais: string; veces: number; gasto: number }
    >,
  );
  const topDestinos = Object.values(porDestino)
    .sort((a, b) => b.veces - a.veces)
    .slice(0, 5);

  if (viajes.length === 0)
    return (
      <div className="container-fluid px-4 py-4 text-center py-5">
        <span style={{ fontSize: 48 }}>📊</span>
        <h5 className="text-muted mt-3">
          Aún no tienes viajes para mostrar estadísticas
        </h5>
        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/viajes/nuevo")}
        >
          Crear primer viaje
        </button>
      </div>
    );

  return (
    <div className="container-fluid px-4 py-4">
      {/* Cabecera */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Estadísticas</h2>
        <p className="text-muted mb-0">Resumen completo de todos tus viajes</p>
      </div>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        {[
          {
            label: "Total viajes",
            valor: viajes.length,
            color: "primary",
            emoji: "✈️",
          },
          {
            label: "Países visitados",
            valor: paises.size,
            color: "success",
            emoji: "🌍",
          },
          {
            label: "Días viajados",
            valor: totalDias,
            color: "info",
            emoji: "🗓️",
          },
          {
            label: "Gasto total €",
            valor: Math.round(totalGasto),
            color: "warning",
            emoji: "💶",
          },
          {
            label: "Valoración media",
            valor: valoracionMedia.toFixed(1),
            color: "danger",
            emoji: "⭐",
          },
          {
            label: "Viajes completados",
            valor: completados.length,
            color: "purple",
            emoji: "🏆",
          },
        ].map((kpi, i) => (
          <div key={i} className="col-6 col-md-4 col-lg-2">
            <div className="card border-0 shadow-sm text-center py-3 px-2 h-100">
              <div className="fs-4 mb-1">{kpi.emoji}</div>
              <div
                className={`fs-3 fw-bold text-${kpi.color}`}
                style={kpi.color === "purple" ? { color: "#6f42c1" } : {}}
              >
                {kpi.valor}
              </div>
              <div className="text-muted small">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Mapa mundial */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold border-bottom d-flex justify-content-between align-items-center">
          <span>🗺️ Mapa de destinos</span>
          <span className="small text-muted fw-normal">
            {viajes.filter((v) => v.latitud && v.longitud).length} destinos con
            coordenadas
          </span>
        </div>
        <div className="card-body p-3">
          <MapaMundial viajes={viajes} />
          {viajes.filter((v) => v.latitud && v.longitud).length === 0 && (
            <div className="alert alert-info mt-3 mb-0 small">
              💡 Para ver tus viajes en el mapa, edita cada viaje y añade las
              coordenadas del destino en los campos <strong>Latitud</strong> y{" "}
              <strong>Longitud</strong>.
            </div>
          )}
        </div>
      </div>
      <div className="row g-4 mb-4">
        {/* Viajes por año */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-semibold border-bottom">
              📅 Viajes por año
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={datosAnio}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="anio" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="total"
                    fill="#0d6efd"
                    radius={[4, 4, 0, 0]}
                    name="Viajes"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Viajes por tipo */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-semibold border-bottom">
              🗂️ Viajes por tipo
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={datosTipo}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {datosTipo.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Gasto por año */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-semibold border-bottom">
              💶 Gasto por año (€)
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={datosGastoAnio}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="anio" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(v: number | undefined) => [
                      `${v ?? 0} €`,
                      "Gasto",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="gasto"
                    stroke="#198754"
                    strokeWidth={2}
                    dot={{ fill: "#198754", r: 4 }}
                    name="Gasto"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Viajes por mes */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-semibold border-bottom">
              📆 Meses más viajados
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={datosMes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="total"
                    fill="#6f42c1"
                    radius={[4, 4, 0, 0]}
                    name="Viajes"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Top destinos */}
      {topDestinos.length > 0 && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold border-bottom">
            🏆 Top destinos visitados
          </div>
          <div className="card-body p-0">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th className="ps-4 small text-muted fw-semibold">#</th>
                  <th className="small text-muted fw-semibold">Destino</th>
                  <th className="small text-muted fw-semibold">País</th>
                  <th className="small text-muted fw-semibold text-center">
                    Veces visitado
                  </th>
                  <th className="small text-muted fw-semibold text-end pe-4">
                    Gasto total
                  </th>
                </tr>
              </thead>
              <tbody>
                {topDestinos.map((d, i) => (
                  <tr key={d.destino}>
                    <td className="ps-4 fw-bold text-muted">{i + 1}</td>
                    <td className="fw-semibold">{d.destino}</td>
                    <td className="text-muted">{d.pais || "—"}</td>
                    <td className="text-center">
                      <span className="badge bg-primary rounded-pill">
                        {d.veces}
                      </span>
                    </td>
                    <td className="text-end pe-4 fw-semibold">
                      {Math.round(d.gasto)} €
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Insights */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-semibold border-bottom">
          💡 Insights
        </div>
        <div className="card-body">
          <div className="row g-3">
            {totalDias > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#f0f4ff" }}
                >
                  <div className="fw-semibold mb-1">📊 Gasto medio por día</div>
                  <div className="fs-4 fw-bold text-primary">
                    {Math.round(totalGasto / totalDias)} €
                  </div>
                </div>
              </div>
            )}
            {viajes.length > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#f0fff4" }}
                >
                  <div className="fw-semibold mb-1">
                    ✈️ Duración media por viaje
                  </div>
                  <div className="fs-4 fw-bold text-success">
                    {Math.round(totalDias / viajes.length)} días
                  </div>
                </div>
              </div>
            )}
            {viajes.length > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#fff8f0" }}
                >
                  <div className="fw-semibold mb-1">
                    💶 Gasto medio por viaje
                  </div>
                  <div className="fs-4 fw-bold text-warning">
                    {Math.round(totalGasto / viajes.length)} €
                  </div>
                </div>
              </div>
            )}
            {Object.keys(porTipo).length > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#fff0f8" }}
                >
                  <div className="fw-semibold mb-1">🗂️ Tipo más frecuente</div>
                  <div className="fs-4 fw-bold" style={{ color: "#e83e8c" }}>
                    {
                      TIPO_EMOJIS[
                        Object.entries(porTipo).sort(
                          ([, a], [, b]) => b - a,
                        )[0][0] as TipoViaje
                      ]
                    }{" "}
                    {
                      Object.entries(porTipo).sort(
                        ([, a], [, b]) => b - a,
                      )[0][0]
                    }
                  </div>
                </div>
              </div>
            )}
            {topDestinos.length > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#f0fff8" }}
                >
                  <div className="fw-semibold mb-1">
                    📍 Destino más visitado
                  </div>
                  <div className="fs-4 fw-bold text-success">
                    {topDestinos[0].destino}
                  </div>
                </div>
              </div>
            )}
            {paises.size > 0 && (
              <div className="col-md-4">
                <div
                  className="p-3 rounded"
                  style={{ backgroundColor: "#f8f0ff" }}
                >
                  <div className="fw-semibold mb-1">🌍 Países distintos</div>
                  <div className="fs-4 fw-bold" style={{ color: "#6f42c1" }}>
                    {paises.size}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

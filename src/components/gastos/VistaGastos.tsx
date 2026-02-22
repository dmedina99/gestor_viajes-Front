import { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaEuroSign, FaChartPie } from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { gastoService } from "../../services/gastoService";
import type {
  GastoViaje,
  GastoRequest,
  CategoriaGasto,
  MetodoPago,
} from "../../types";

const METODOS_PAGO: MetodoPago[] = ["tarjeta", "efectivo", "bizum", "otro"];

const FORM_VACIO: GastoRequest = {
  categoriaId: 0,
  cantidad: 0,
  moneda: "EUR",
  descripcion: "",
  fecha: new Date().toISOString().split("T")[0],
  metodoPago: "tarjeta",
  notas: "",
};

interface Props {
  viajeId: number;
  moneda: string;
  onGastoChange: () => void;
}

export default function VistaGastos({ viajeId, moneda, onGastoChange }: Props) {
  const [gastos, setGastos] = useState<GastoViaje[]>([]);
  const [categorias, setCategorias] = useState<CategoriaGasto[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState<GastoRequest>(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [vistaActiva, setVistaActiva] = useState<"lista" | "grafico">("lista");

  useEffect(() => {
    const cargar = async () => {
      try {
        const [g, c] = await Promise.all([
          gastoService.listar(viajeId),
          gastoService.listarCategorias(),
        ]);
        setGastos(g);
        setCategorias(c);
        if (c.length > 0) setForm((p) => ({ ...p, categoriaId: c[0].id }));
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [viajeId]);

  const handleGuardar = async () => {
    if (!form.categoriaId || !form.cantidad || form.cantidad <= 0) return;
    try {
      setGuardando(true);
      const nuevo = await gastoService.crear(viajeId, form);
      setGastos((prev) => [nuevo, ...prev]);
      setForm({ ...FORM_VACIO, categoriaId: categorias[0]?.id ?? 0 });
      setMostrarForm(false);
      onGastoChange();
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (gastoId: number) => {
    await gastoService.eliminar(viajeId, gastoId);
    setGastos((prev) => prev.filter((g) => g.id !== gastoId));
    onGastoChange();
  };

  const total = gastos.reduce((sum, g) => sum + g.cantidad, 0);

  const datosPorCategoria = Object.values(
    gastos.reduce(
      (acc, g) => {
        const key = g.categoriaNombre;
        if (!acc[key])
          acc[key] = {
            name: key,
            value: 0,
            color: g.categoriaColor ?? "#adb5bd",
          };
        acc[key].value += g.cantidad;
        return acc;
      },
      {} as Record<string, { name: string; value: number; color: string }>,
    ),
  );

  const formatFecha = (fecha: string) =>
    new Date(fecha + "T00:00:00").toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
    });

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
          <h5 className="fw-bold mb-0">Gastos del viaje</h5>
          <p className="text-muted small mb-0">
            Total:{" "}
            <strong>
              {total.toFixed(2)} {moneda}
            </strong>{" "}
            · {gastos.length} gasto{gastos.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="d-flex gap-2">
          <div className="btn-group btn-group-sm">
            <button
              className={`btn ${vistaActiva === "lista" ? "btn-dark" : "btn-outline-secondary"}`}
              onClick={() => setVistaActiva("lista")}
            >
              Lista
            </button>
            <button
              className={`btn ${vistaActiva === "grafico" ? "btn-dark" : "btn-outline-secondary"}`}
              onClick={() => setVistaActiva("grafico")}
            >
              <FaChartPie size={12} className="me-1" />
              Gráfico
            </button>
          </div>
          <button
            className="btn btn-primary btn-sm d-flex align-items-center gap-1"
            onClick={() => setMostrarForm((p) => !p)}
          >
            <FaPlus size={11} /> Nuevo gasto
          </button>
        </div>
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div
          className="card border-0 shadow-sm mb-4 p-3"
          style={{ backgroundColor: "#f0f4ff" }}
        >
          <h6 className="fw-semibold mb-3">➕ Añadir gasto</h6>
          <div className="row g-2 mb-2">
            <div className="col-md-4">
              <select
                className="form-select form-select-sm"
                value={form.categoriaId}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    categoriaId: Number(e.target.value),
                  }))
                }
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="Cantidad *"
                min={0}
                step={0.01}
                value={form.cantidad || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    cantidad: parseFloat(e.target.value),
                  }))
                }
              />
            </div>
            <div className="col-md-2">
              <input
                type="date"
                className="form-control form-control-sm"
                value={form.fecha}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fecha: e.target.value }))
                }
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={form.metodoPago}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    metodoPago: e.target.value as MetodoPago,
                  }))
                }
              >
                {METODOS_PAGO.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Moneda"
                value={form.moneda}
                onChange={(e) =>
                  setForm((p) => ({ ...p, moneda: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="row g-2 mb-3">
            <div className="col-md-8">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Descripción"
                value={form.descripcion}
                onChange={(e) =>
                  setForm((p) => ({ ...p, descripcion: e.target.value }))
                }
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Notas"
                value={form.notas}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notas: e.target.value }))
                }
              />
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
              disabled={guardando || !form.cantidad || form.cantidad <= 0}
            >
              {guardando ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                <>
                  <FaEuroSign size={11} className="me-1" />
                  Guardar gasto
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Sin gastos */}
      {gastos.length === 0 && (
        <div className="text-center py-5 text-muted">
          <FaEuroSign size={36} className="mb-3 opacity-25" />
          <p>No hay gastos registrados</p>
        </div>
      )}

      {/* Vista lista */}
      {vistaActiva === "lista" && gastos.length > 0 && (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th className="small text-muted fw-semibold">Categoría</th>
                  <th className="small text-muted fw-semibold">Descripción</th>
                  <th className="small text-muted fw-semibold">Fecha</th>
                  <th className="small text-muted fw-semibold">Método</th>
                  <th className="small text-muted fw-semibold text-end">
                    Cantidad
                  </th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {gastos.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <span
                        className="badge rounded-pill"
                        style={{
                          backgroundColor: g.categoriaColor ?? "#adb5bd",
                          fontSize: 11,
                        }}
                      >
                        {g.categoriaNombre}
                      </span>
                    </td>
                    <td className="small">{g.descripcion || "—"}</td>
                    <td className="small text-muted">{formatFecha(g.fecha)}</td>
                    <td className="small text-muted">{g.metodoPago}</td>
                    <td className="text-end fw-semibold">
                      {g.cantidad.toFixed(2)}{" "}
                      <span className="text-muted small">{g.moneda}</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        onClick={() => handleEliminar(g.id)}
                      >
                        <FaTrash size={11} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="table-light">
                <tr>
                  <td colSpan={4} className="fw-semibold">
                    Total
                  </td>
                  <td className="text-end fw-bold">
                    {total.toFixed(2)} {moneda}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Vista gráfico */}
      {vistaActiva === "grafico" && gastos.length > 0 && (
        <div className="card border-0 shadow-sm p-4">
          <h6 className="fw-semibold mb-4 text-center">
            Distribución por categoría
          </h6>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={datosPorCategoria}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {datosPorCategoria.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number | undefined) => [
                  `${(value ?? 0).toFixed(2)} ${moneda}`,
                  "",
                ]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

          {/* Tabla resumen */}
          <div className="mt-3">
            {datosPorCategoria.map((cat) => (
              <div
                key={cat.name}
                className="d-flex justify-content-between align-items-center py-2 border-bottom"
              >
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle"
                    style={{
                      width: 12,
                      height: 12,
                      backgroundColor: cat.color,
                    }}
                  />
                  <span className="small">{cat.name}</span>
                </div>
                <div className="d-flex gap-3 small">
                  <span className="text-muted">
                    {((cat.value / total) * 100).toFixed(0)}%
                  </span>
                  <span className="fw-semibold">
                    {cat.value.toFixed(2)} {moneda}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

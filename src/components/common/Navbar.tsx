import { NavLink } from "react-router-dom";
import {
  FaPlane,
  FaCalendarAlt,
  FaPlus,
  FaTachometerAlt,
  FaHistory,
  FaChartBar,
  FaListUl,
} from "react-icons/fa";

export default function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link d-flex align-items-center gap-2 ${isActive ? "active fw-semibold" : ""}`;

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark"
      style={{ backgroundColor: "#1a1a2e" }}
    >
      <div className="container-fluid px-4">
        {/* Logo */}
        <NavLink
          className="navbar-brand d-flex align-items-center gap-2 fw-bold fs-5"
          to="/dashboard"
        >
          <FaPlane size={20} />
          <span>Gestor de Viajes</span>
        </NavLink>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav me-auto gap-1 ms-3">
            <li className="nav-item">
              <NavLink className={linkClass} to="/dashboard">
                <FaTachometerAlt size={14} /> Dashboard
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/viajes">
                <FaPlane size={14} /> Mis Viajes
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/calendario">
                <FaCalendarAlt size={14} /> Calendario
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/historico">
                <FaHistory size={14} /> Histórico
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/estadisticas">
                <FaChartBar size={14} /> Estadísticas
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/plantillas-checklist">
                <FaListUl size={14} /> Plantillas
              </NavLink>
            </li>
          </ul>

          <NavLink
            className="btn btn-primary btn-sm d-flex align-items-center gap-2 px-3"
            to="/viajes/nuevo"
          >
            <FaPlus size={12} /> Nuevo Viaje
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

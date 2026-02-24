import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import Viajes from "./pages/Viajes";
import DetalleViaje from "./pages/DetalleViaje";
import NuevoViaje from "./pages/NuevoViaje";
import EditarViaje from "./pages/EditarViaje";
import Calendario from "./pages/Calendario";
import Dashboard from "./pages/Dashboard";
import Historico from "./pages/Historico";
import Estadisticas from "./pages/Estadisticas";
import PlantillasChecklist from './pages/PlantillasChecklist'
function App() {
  return (
    <div
      style={{ width: "100%", minHeight: "100vh", backgroundColor: "#f8f9fa" }}
    >
      <Navbar />
      <main style={{ width: "100%" }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/viajes" element={<Viajes />} />
          <Route path="/viajes/nuevo" element={<NuevoViaje />} />
          <Route path="/viajes/:id" element={<DetalleViaje />} />
          <Route path="/viajes/:id/editar" element={<EditarViaje />} />
          <Route path="/calendario" element={<Calendario />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/estadisticas" element={<Estadisticas />} />
          <Route path="/plantillas-checklist" element={<PlantillasChecklist />} />
        </Routes>
      </main>
      <footer className="text-center text-muted py-3 small border-top">
        Gestor de Viajes © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export default App;

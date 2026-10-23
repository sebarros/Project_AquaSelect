import { useMemo, useState } from "react";
import { Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
import AppNavbar from "./components/AppNavbar";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CandidatesPage from "./pages/CandidatesPage";
import CandidateFormPage from "./pages/CandidateFormPage";
import RequestsPage from "./pages/RequestsPage";
import RequestFormPage from "./pages/RequestFormPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import EvaluationPage from "./pages/EvaluationPage";
import IndicatorsPage from "./pages/IndicatorsPage";
import AdminPage from "./pages/AdminPage";

const usuarios = [
  { nombre: "Ana Torres", rol: "Analista de Reclutamiento" },
  { nombre: "Carlos Muñoz", rol: "Profesional Evaluador" },
  { nombre: "Daniela Rojas", rol: "Administrador académico" },
  { nombre: "Felipe Soto", rol: "Jefatura / Contraparte" }
];

const initialCandidates = [
  { id: 1, nombre: "Valentina Soto", correo: "valentina.soto@demo.cl", telefono: "+56 9 5555 1001", cargo: "Analista de Datos", familia: "Tecnología" },
  { id: 2, nombre: "Martín Rojas", correo: "martin.rojas@demo.cl", telefono: "+56 9 5555 1002", cargo: "Supervisor de Operaciones", familia: "Operaciones" },
  { id: 3, nombre: "Camila Fuentes", correo: "camila.fuentes@demo.cl", telefono: "+56 9 5555 1003", cargo: "Analista de Personas", familia: "Administración" },
  { id: 4, nombre: "Tomás Pérez", correo: "tomas.perez@demo.cl", telefono: "+56 9 5555 1004", cargo: "Desarrollador de Software", familia: "Tecnología" }
];

const initialRequests = [
  { id: 1, candidatoId: 1, candidato: "Valentina Soto", cargo: "Analista de Datos", familia: "Tecnología", fecha: "2026-10-01", estado: "Pendiente", responsable: "Carlos Muñoz", observaciones: "Solicitud creada para el proceso de selección." },
  { id: 2, candidatoId: 2, candidato: "Martín Rojas", cargo: "Supervisor de Operaciones", familia: "Operaciones", fecha: "2026-09-29", estado: "En proceso", responsable: "Carlos Muñoz", observaciones: "Evaluación en curso." },
  { id: 3, candidatoId: 3, candidato: "Camila Fuentes", cargo: "Analista de Personas", familia: "Administración", fecha: "2026-09-25", estado: "Finalizada", responsable: "Carlos Muñoz", observaciones: "Proceso completado.", fechaEvaluacion: "2026-09-30", resultado: "Evaluación registrada y finalizada.", evaluacion: "Se registraron los antecedentes generales del proceso." },
  { id: 4, candidatoId: 4, candidato: "Tomás Pérez", cargo: "Desarrollador de Software", familia: "Tecnología", fecha: "2026-09-24", estado: "En proceso", responsable: "Carlos Muñoz", observaciones: "Pendiente de cierre de evaluación." }
];

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Usuario simulado por defecto para que puedas entrar a cualquier URL sin que te rebote a Login
  const [usuario, setUsuario] = useState({ nombre: "Daniela Rojas", rol: "Administrador académico" });
  
  const [candidatos, setCandidatos] = useState(initialCandidates);
  const [solicitudes, setSolicitudes] = useState(initialRequests);
  const [candidatoEditar, setCandidatoEditar] = useState(null);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);

  const dashboardData = useMemo(() => ({
    candidatos: candidatos.length,
    pendientes: solicitudes.filter((s) => s.estado === "Pendiente").length,
    proceso: solicitudes.filter((s) => s.estado === "En proceso").length,
    finalizadas: solicitudes.filter((s) => s.estado === "Finalizada").length
  }), [candidatos, solicitudes]);

  function iniciarSesion(nombre, rol) { 
    setUsuario({ nombre, rol }); 
    navigate("/dashboard"); 
  }

  function cerrarSesion() { 
    setUsuario(null); 
    navigate("/login"); 
  }

  function guardarCandidato(datos) {
    if (datos.id) setCandidatos((actuales) => actuales.map((c) => c.id === datos.id ? datos : c));
    else setCandidatos((actuales) => [...actuales, { ...datos, id: Date.now() }]);
    setCandidatoEditar(null); 
    navigate("/candidatos");
  }

  function crearSolicitud(datos) {
    const candidato = candidatos.find((c) => c.id === Number(datos.candidatoId));
    const nueva = { id: Date.now(), candidatoId: candidato.id, candidato: candidato.nombre, cargo: datos.cargo, familia: candidato.familia, fecha: datos.fecha, estado: "Pendiente", responsable: datos.responsable, observaciones: datos.observaciones };
    setSolicitudes((actuales) => [nueva, ...actuales]);
    setCandidatoEditar(null); 
    navigate("/solicitudes");
  }

  function abrirSolicitud(solicitud) { 
    setSolicitudSeleccionada(solicitud); 
    navigate("/detalle"); 
  }

  function guardarEvaluacion(datos) {
    setSolicitudes((actuales) => actuales.map((s) => s.id === datos.id ? { ...s, ...datos } : s));
    setSolicitudSeleccionada((actual) => ({ ...actual, ...datos }));
    navigate("/mis-solicitudes");
  }

  function eliminarSolicitud(id) {
  setSolicitudes((actuales) =>
    actuales.filter((s) => s.id !== id)
  );
}

function actualizarSolicitud(datosActualizados) {
  setSolicitudes((actuales) =>
    actuales.map((s) =>
      s.id === datosActualizados.id
        ? { ...s, ...datosActualizados }
        : s
    )
  );
}

  // Obtener nombre de la página actual para la barra de navegación
  const paginaActual = location.pathname.replace("/", "") || "dashboard";

  return (
    <div className="app-shell">
      {usuario && (
        <AppNavbar 
          usuario={usuario} 
          pagina={paginaActual} 
          onNavigate={(target) => navigate(`/${target}`)} 
          onLogout={cerrarSesion} 
        />
      )}

      <main className="page-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage onLogin={iniciarSesion} />} />
          <Route path="/dashboard" element={<DashboardPage usuario={usuario} data={dashboardData} solicitudes={solicitudes} onOpenRequest={abrirSolicitud} onNavigate={(target) => navigate(`/${target}`)} />} />
          <Route path="/candidatos" element={<CandidatesPage candidatos={candidatos} solicitudes={solicitudes} onCreate={() => { setCandidatoEditar(null); navigate("/registrar-candidato"); }} onRequest={(c) => { setCandidatoEditar(c); navigate("/crear-solicitud"); }} onEdit={(c) => { setCandidatoEditar(c); navigate("/editar-candidato"); }} />} />
          <Route path="/registrar-candidato" element={<CandidateFormPage candidato={candidatoEditar} onSave={guardarCandidato} onCancel={() => navigate("/candidatos")} />} />
          <Route path="/editar-candidato" element={<CandidateFormPage candidato={candidatoEditar} onSave={guardarCandidato} onCancel={() => navigate("/candidatos")} />} />
          <Route path="/solicitudes" element={<RequestsPage solicitudes={solicitudes} usuario={usuario} onCreate={() => navigate("/crear-solicitud")} onOpen={abrirSolicitud} onDelete={eliminarSolicitud} onUpdate={actualizarSolicitud}/>} />
          <Route path="/crear-solicitud" element={<RequestFormPage candidatos={candidatos} candidatoInicial={candidatoEditar} evaluadores={["Carlos Muñoz"]} onSave={crearSolicitud} onCancel={() => { setCandidatoEditar(null); navigate("/solicitudes"); }} />} />
          <Route path="/detalle" element={<RequestDetailPage solicitud={solicitudSeleccionada} usuario={usuario} onBack={() => navigate(usuario?.rol === "Profesional Evaluador" ? "/mis-solicitudes" : "/solicitudes")} onEvaluate={() => navigate("/evaluacion")} />} />
          <Route path="/evaluacion" element={<EvaluationPage solicitud={solicitudSeleccionada} onSave={guardarEvaluacion} onCancel={() => navigate("/detalle")} />} />
          <Route path="/mis-solicitudes" element={<RequestsPage solicitudes={solicitudes} usuario={usuario} soloAsignadas onOpen={abrirSolicitud} />} />
          <Route path="/indicadores" element={<IndicatorsPage data={dashboardData} solicitudes={solicitudes} />} />
          <Route path="/admin" element={<AdminPage usuarios={usuarios} candidatos={candidatos} solicitudes={solicitudes} />} />
          <Route path="/administracion" element={<AdminPage usuarios={usuarios} candidatos={candidatos} solicitudes={solicitudes} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
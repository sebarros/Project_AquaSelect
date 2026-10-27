import { useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, Route, Routes, Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import AppNavbar from "./components/AppNavbar";
import Aviso from "./components/Aviso";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CandidatesPage from "./pages/CandidatesPage";
import CandidateFormPage from "./pages/CandidateFormPage";
import RequestsPage from "./pages/RequestsPage";
import RequestFormPage from "./pages/RequestFormPage";
import EvaluationPage from "./pages/EvaluationPage";
import IndicatorsPage from "./pages/IndicatorsPage";
import { evaluadores, initialCandidates, initialRequests } from "./data/initialData";
import { ANALISTA, EVALUADOR } from "./data/roles";
import { calcularIndicadores, formatearId } from "./utils/filters";
import { siguienteId } from "./utils/ids";

const SIMULACION = "(Simulación: los datos se guardan solo en memoria.)";

function SinPermiso() {
  return <Navigate to="/" replace />;
}

function NoEncontrada() {
  return (
    <div className="container page-container">
      <div className="empty-state content-card">La página que buscas no existe.</div>
      <Link className="btn btn-outline-secondary mt-3" to="/">Volver al inicio</Link>
    </div>
  );
}

function Protegida({ usuario, aviso, onCerrarAviso, onLogout }) {
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <div className="app-shell">
      <AppNavbar usuario={usuario} onLogout={onLogout} />
      <Aviso aviso={aviso} onCerrar={onCerrarAviso} />
      <main className="page-content"><Outlet /></main>
    </div>
  );
}

function CandidatoEditar({ candidatos, solicitudes, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const candidato = candidatos.find((c) => c.id === Number(id));
  if (!candidato) return <div className="container page-container"><div className="empty-state content-card">El candidato no existe.</div><Link className="btn btn-outline-secondary mt-3" to="/candidatos">Volver</Link></div>;
  const activa = solicitudes.find((s) => s.candidatoId === candidato.id && s.estado !== "Finalizada");
  return <CandidateFormPage key={candidato.id} candidato={candidato} evaluadores={evaluadores} evaluadorActual={activa?.responsable || ""} onSave={onSave} onCancel={() => navigate("/candidatos")} />;
}

function SolicitudNueva({ candidatos, onSave }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const inicial = candidatos.find((c) => c.id === Number(params.get("candidato")));
  return <RequestFormPage candidatos={candidatos} candidatoInicial={inicial} evaluadores={evaluadores} onSave={onSave} onCancel={() => navigate("/solicitudes")} />;
}

function SolicitudEditar({ candidatos, solicitudes, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  if (!solicitud) return <div className="container page-container"><div className="empty-state content-card">La solicitud no existe.</div><Link className="btn btn-outline-secondary mt-3" to="/solicitudes">Volver</Link></div>;
  return <RequestFormPage key={solicitud.id} candidatos={candidatos} solicitud={solicitud} evaluadores={evaluadores} onSave={onSave} onCancel={() => navigate("/solicitudes")} />;
}

// El permiso se evalúa solo al entrar: si se re-evaluara tras guardar (estado "Finalizada"),
// el guard pisaría la navegación a "Mis solicitudes". `key` reinicia el guard al cambiar de solicitud.
function EvaluacionGuard({ solicitud, usuario, onSave }) {
  const navigate = useNavigate();
  const [acceso] = useState(() => {
    if (!solicitud || solicitud.responsable !== usuario.nombre) return "denegado";
    return solicitud.estado === "Finalizada" ? "lectura" : "edicion";
  });
  if (acceso === "denegado") return <Navigate to="/mis-solicitudes" replace />;
  return <EvaluationPage solicitud={solicitud} soloLectura={acceso === "lectura"} onSave={onSave} onCancel={() => navigate("/mis-solicitudes")} />;
}

function SolicitudEvaluacion({ solicitudes, usuario, onSave }) {
  const { id } = useParams();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  return <EvaluacionGuard key={id} solicitud={solicitud} usuario={usuario} onSave={onSave} />;
}

function App() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [candidatos, setCandidatos] = useState(initialCandidates);
  const [solicitudes, setSolicitudes] = useState(initialRequests);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  const dashboardData = useMemo(() => calcularIndicadores(candidatos, solicitudes), [candidatos, solicitudes]);

  function iniciarSesion(nombre, rol) {
    setUsuario({ nombre, rol });
    navigate("/", { replace: true });
  }

  function cerrarSesion() {
    setUsuario(null);
    setAviso(null);
    navigate("/login", { replace: true });
  }

  function guardarCandidato(datos) {
    const { evaluador, ...candidato } = datos;
    if (candidato.id) {
      setCandidatos((actuales) => actuales.map((c) => (c.id === candidato.id ? candidato : c)));
      // Mantiene coherentes las solicitudes del candidato y, si se eligió, reasigna el evaluador de las activas.
      setSolicitudes((actuales) => actuales.map((s) => {
        if (s.candidatoId !== candidato.id) return s;
        const activa = s.estado !== "Finalizada";
        return { ...s, candidato: candidato.nombre, familia: candidato.familia, ...(evaluador && activa ? { responsable: evaluador } : {}) };
      }));
      const extra = evaluador ? ` Evaluador asignado: ${evaluador}.` : "";
      setAviso({ tipo: "success", texto: `Candidato "${candidato.nombre}" actualizado.${extra} ${SIMULACION}` });
    } else {
      setCandidatos((actuales) => [...actuales, { ...candidato, id: siguienteId(actuales) }]);
      setAviso({ tipo: "success", texto: `Candidato "${candidato.nombre}" registrado. ${SIMULACION}` });
    }
    navigate("/candidatos");
  }

  function guardarSolicitud(datos) {
    if (datos.id) {
      setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, cargo: datos.cargo, fecha: datos.fecha, responsable: datos.responsable, observaciones: datos.observaciones } : s)));
      setAviso({ tipo: "success", texto: `Solicitud #${formatearId(datos.id)} actualizada. ${SIMULACION}` });
    } else {
      const candidato = candidatos.find((c) => c.id === Number(datos.candidatoId));
      if (!candidato) return;
      const nueva = {
        id: siguienteId(solicitudes), candidatoId: candidato.id, candidato: candidato.nombre,
        cargo: datos.cargo, familia: candidato.familia, fecha: datos.fecha, estado: "Pendiente",
        responsable: datos.responsable, observaciones: datos.observaciones
      };
      setSolicitudes((actuales) => [nueva, ...actuales]);
      setAviso({ tipo: "success", texto: `Solicitud creada para ${candidato.nombre} con estado Pendiente. ${SIMULACION}` });
    }
    navigate("/solicitudes");
  }

  function eliminarSolicitud(id) {
    setSolicitudes((actuales) => actuales.filter((s) => s.id !== id));
    setAviso({ tipo: "success", texto: `Solicitud #${formatearId(id)} eliminada. ${SIMULACION}` });
  }

  function guardarEvaluacion(datos) {
    setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, ...datos } : s)));
    setAviso({ tipo: "success", texto: `Evaluación registrada. Estado actualizado a "${datos.estado}". ${SIMULACION}` });
    navigate("/mis-solicitudes");
  }

  const conRol = (roles, elemento) => (roles.includes(usuario?.rol) ? elemento : <SinPermiso />);

  return (
    <Routes>
      <Route path="/login" element={usuario ? <Navigate to="/" replace /> : <LoginPage onLogin={iniciarSesion} />} />
      <Route element={<Protegida usuario={usuario} aviso={aviso} onCerrarAviso={() => setAviso(null)} onLogout={cerrarSesion} />}>
        <Route index element={<DashboardPage usuario={usuario} data={dashboardData} solicitudes={solicitudes} />} />
        <Route path="candidatos" element={conRol([ANALISTA], <CandidatesPage candidatos={candidatos} solicitudes={solicitudes} />)} />
        <Route path="candidatos/nuevo" element={conRol([ANALISTA], <CandidateFormPage candidato={null} onSave={guardarCandidato} onCancel={() => navigate("/candidatos")} />)} />
        <Route path="candidatos/:id/editar" element={conRol([ANALISTA], <CandidatoEditar candidatos={candidatos} solicitudes={solicitudes} onSave={guardarCandidato} />)} />
        <Route path="solicitudes" element={conRol([ANALISTA], <RequestsPage solicitudes={solicitudes} usuario={usuario} onEliminar={eliminarSolicitud} />)} />
        <Route path="solicitudes/nueva" element={conRol([ANALISTA], <SolicitudNueva candidatos={candidatos} onSave={guardarSolicitud} />)} />
        <Route path="solicitudes/:id/editar" element={conRol([ANALISTA], <SolicitudEditar candidatos={candidatos} solicitudes={solicitudes} onSave={guardarSolicitud} />)} />
        <Route path="solicitudes/:id/evaluacion" element={conRol([EVALUADOR], <SolicitudEvaluacion solicitudes={solicitudes} usuario={usuario} onSave={guardarEvaluacion} />)} />
        <Route path="mis-solicitudes" element={conRol([EVALUADOR], <RequestsPage solicitudes={solicitudes} usuario={usuario} soloAsignadas />)} />
        <Route path="indicadores" element={<IndicatorsPage data={dashboardData} solicitudes={solicitudes} />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;

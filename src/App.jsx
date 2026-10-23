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
import RequestDetailPage from "./pages/RequestDetailPage";
import EvaluationPage from "./pages/EvaluationPage";
import IndicatorsPage from "./pages/IndicatorsPage";
import AdminPage from "./pages/AdminPage";
import { usuarios, initialCandidates, initialRequests } from "./data/initialData";
import { calcularIndicadores } from "./utils/filters";
import { siguienteId } from "./utils/ids";

const ANALISTA = "Analista de Reclutamiento";
const EVALUADOR = "Profesional Evaluador";
const ADMIN = "Administrador académico";
const JEFATURA = "Jefatura / Contraparte";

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

function CandidatoEditar({ candidatos, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const candidato = candidatos.find((c) => c.id === Number(id));
  if (!candidato) return <div className="container page-container"><div className="empty-state content-card">El candidato no existe.</div><Link className="btn btn-outline-secondary mt-3" to="/candidatos">Volver</Link></div>;
  return <CandidateFormPage key={candidato.id} candidato={candidato} onSave={onSave} onCancel={() => navigate("/candidatos")} />;
}

function SolicitudNueva({ candidatos, onSave }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const inicial = candidatos.find((c) => c.id === Number(params.get("candidato")));
  return <RequestFormPage candidatos={candidatos} candidatoInicial={inicial} evaluadores={["Carlos Muñoz"]} onSave={onSave} onCancel={() => navigate("/solicitudes")} />;
}

function SolicitudDetalle({ solicitudes, usuario }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  const volver = usuario.rol === EVALUADOR ? "/mis-solicitudes" : "/solicitudes";
  return <RequestDetailPage solicitud={solicitud} usuario={usuario} onBack={() => navigate(volver)} onEvaluate={() => navigate(`/solicitudes/${id}/evaluacion`)} />;
}

function SolicitudEvaluacion({ solicitudes, usuario, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  // El permiso se evalúa solo al entrar: si se re-evaluara tras guardar (estado "Finalizada"),
  // el guard redirigiría al detalle y pisaría la navegación a "Mis solicitudes".
  const [bloqueada] = useState(() => !solicitud || solicitud.responsable !== usuario.nombre || solicitud.estado === "Finalizada");
  if (bloqueada) return <Navigate to={`/solicitudes/${id}`} replace />;
  return <EvaluationPage key={solicitud.id} solicitud={solicitud} onSave={onSave} onCancel={() => navigate(`/solicitudes/${id}`)} />;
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
    if (datos.id) {
      setCandidatos((actuales) => actuales.map((c) => (c.id === datos.id ? datos : c)));
      setAviso({ tipo: "success", texto: `Candidato "${datos.nombre}" actualizado. (Simulación: los datos se guardan solo en memoria.)` });
    } else {
      setCandidatos((actuales) => [...actuales, { ...datos, id: siguienteId(actuales) }]);
      setAviso({ tipo: "success", texto: `Candidato "${datos.nombre}" registrado. (Simulación: los datos se guardan solo en memoria.)` });
    }
    navigate("/candidatos");
  }

  function crearSolicitud(datos) {
    const candidato = candidatos.find((c) => c.id === Number(datos.candidatoId));
    if (!candidato) return;
    const nueva = {
      id: siguienteId(solicitudes), candidatoId: candidato.id, candidato: candidato.nombre,
      cargo: datos.cargo, familia: candidato.familia, fecha: datos.fecha, estado: "Pendiente",
      responsable: datos.responsable, observaciones: datos.observaciones
    };
    setSolicitudes((actuales) => [nueva, ...actuales]);
    setAviso({ tipo: "success", texto: `Solicitud creada para ${candidato.nombre} con estado Pendiente. (Simulación: datos en memoria.)` });
    navigate("/solicitudes");
  }

  function guardarEvaluacion(datos) {
    setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, ...datos } : s)));
    setAviso({ tipo: "success", texto: `Evaluación registrada. Estado actualizado a "${datos.estado}". (Simulación: datos en memoria.)` });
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
        <Route path="candidatos/:id/editar" element={conRol([ANALISTA], <CandidatoEditar candidatos={candidatos} onSave={guardarCandidato} />)} />
        <Route path="solicitudes" element={conRol([ANALISTA, ADMIN, JEFATURA], <RequestsPage solicitudes={solicitudes} usuario={usuario} />)} />
        <Route path="solicitudes/nueva" element={conRol([ANALISTA], <SolicitudNueva candidatos={candidatos} onSave={crearSolicitud} />)} />
        <Route path="solicitudes/:id" element={<SolicitudDetalle solicitudes={solicitudes} usuario={usuario} />} />
        <Route path="solicitudes/:id/evaluacion" element={conRol([EVALUADOR], <SolicitudEvaluacion solicitudes={solicitudes} usuario={usuario} onSave={guardarEvaluacion} />)} />
        <Route path="mis-solicitudes" element={conRol([EVALUADOR], <RequestsPage solicitudes={solicitudes} usuario={usuario} soloAsignadas />)} />
        <Route path="indicadores" element={<IndicatorsPage data={dashboardData} solicitudes={solicitudes} />} />
        <Route path="administracion" element={conRol([ADMIN], <AdminPage usuarios={usuarios} candidatos={candidatos} solicitudes={solicitudes} />)} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;

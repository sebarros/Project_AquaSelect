import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {Navigate,Outlet,Route,Routes,Link,useLocation,useNavigate,useParams,useSearchParams} from "react-router-dom";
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
import PublicJobsPage from "./pages/PublicJobsPage";
import PublicVacanciesPage from "./pages/PublicVacanciesPage";
import PublicApplicationPage from "./pages/PublicApplicationPage";
import VacanciesPage from "./pages/VacanciesPage";
import { ANALISTA, EVALUADOR } from "./data/roles";
import { calcularIndicadores, formatearId } from "./utils/filters";
import { normalizarVacante, normalizarVacantes } from "./utils/vacancies";
import { api, getToken, setToken } from "./utils/api";

const SIMULACION = "";

function SinPermiso() {
  return <Navigate to="/" replace />;
}

function NoEncontrada() {
  return (
    <div className="container page-container">
      <div className="empty-state content-card">La página que buscas no existe.</div>
      <Link className="btn btn-outline-secondary mt-3" to="/">
        Volver al inicio
      </Link>
    </div>
  );
}

function Protegida({ usuario, aviso, onCerrarAviso, onLogout, cargando = false }) {
  const { pathname } = useLocation();
  if (cargando) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  const esPanelPrincipal = pathname === "/";
  return (
    <div className={`app-shell${esPanelPrincipal ? " dashboard-shell" : ""}`}>
      <AppNavbar usuario={usuario} onLogout={onLogout} />
      <Aviso aviso={aviso} onCerrar={onCerrarAviso} />
      <main className={`page-content${esPanelPrincipal ? " dashboard-page-content" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
}

function CandidatoEditar({ candidatos, solicitudes, evaluadores, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const candidato = candidatos.find((c) => c.id === Number(id));
  if (!candidato)
    return (
      <div className="container page-container">
        <div className="empty-state content-card">El candidato no existe.</div>
        <Link className="btn btn-outline-secondary mt-3" to="/candidatos">
          Volver
        </Link>
      </div>
    );
  const activa = solicitudes.find(
    (s) => s.candidatoId === candidato.id && s.estado !== "Finalizada"
  );
  return (
    <CandidateFormPage
      key={candidato.id}
      candidato={candidato}
      evaluadores={evaluadores}
      evaluadorActual={activa?.responsable || ""}
      onSave={onSave}
      onCancel={() => navigate("/candidatos")}
    />
  );
}

function SolicitudNueva({ candidatos, solicitudes, evaluadores, onSave }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const inicial = candidatos.find((c) => c.id === Number(params.get("candidato")));
  return (
    <RequestFormPage
      candidatos={candidatos}
      candidatoInicial={inicial}
      solicitudes={solicitudes}
      evaluadores={evaluadores}
      onSave={onSave}
      onCancel={() => navigate("/solicitudes")}
    />
  );
}

function SolicitudEditar({ candidatos, solicitudes, evaluadores, onSave }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  if (!solicitud)
    return (
      <div className="container page-container">
        <div className="empty-state content-card">La solicitud no existe.</div>
        <Link className="btn btn-outline-secondary mt-3" to="/solicitudes">
          Volver
        </Link>
      </div>
    );
  return (
    <RequestFormPage
      key={solicitud.id}
      candidatos={candidatos}
      solicitud={solicitud}
      solicitudes={solicitudes}
      evaluadores={evaluadores}
      onSave={onSave}
      onCancel={() => navigate("/solicitudes")}
    />
  );
}

function EvaluacionGuard({ solicitud, usuario, candidato, vacante, onSave }) {
  const navigate = useNavigate();
  const [acceso] = useState(() => {
    if (!solicitud || solicitud.responsable !== usuario.nombre) return "denegado";
    return solicitud.estado === "Finalizada" ? "lectura" : "edicion";
  });
  if (acceso === "denegado") return <Navigate to="/mis-solicitudes" replace />;
  return (
    <EvaluationPage
      solicitud={solicitud}
      candidato={candidato}
      vacante={vacante}
      usuario={usuario}
      soloLectura={acceso === "lectura"}
      onSave={onSave}
      onCancel={() => navigate("/mis-solicitudes")}
    />
  );
}

function SolicitudConsulta({ solicitudes, candidatos }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  const candidato = solicitud ? candidatos.find((c) => c.id === solicitud.candidatoId) : null;
  if (!solicitud)
    return (
      <div className="container page-container">
        <div className="empty-state content-card">La solicitud no existe.</div>
        <Link className="btn btn-outline-secondary mt-3" to="/mis-solicitudes">
          Volver
        </Link>
      </div>
    );
  const campos = [
    ["ID de solicitud", formatearId(solicitud.id)],
    ["Candidato", solicitud.candidato],
    ["Correo del candidato", candidato?.correo || "No disponible"],
    ["Teléfono", candidato?.telefono || "No disponible"],
    ["Cargo", solicitud.cargo],
    ["Familia de cargo", solicitud.familia],
    ["Fecha de solicitud", solicitud.fecha],
    ["Estado", solicitud.estado],
    ["Evaluador responsable", solicitud.responsable],
    ["Observaciones de la solicitud", solicitud.observaciones || "Sin observaciones"],
    ["Fecha de evaluación", solicitud.fechaEvaluacion || "Pendiente"],
    ["Resultado", solicitud.resultado || "Pendiente"],
    ["Observaciones de evaluación", solicitud.evaluacion || "Pendiente"]
  ];
  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">MIS SOLICITUDES</p>
          <h1>Consultar solicitud #{formatearId(solicitud.id)}</h1>
          <p>Detalle completo de la solicitud y sus antecedentes.</p>
        </div>
        <button className="btn btn-outline-secondary" onClick={() => navigate("/mis-solicitudes")}>
          Volver
        </button>
      </div>
      <div className="content-card">
        <div className="card-body p-4 p-md-5">
          <div className="row g-3">
            {campos.map(([label, value]) => (
              <div className="col-md-6" key={label}>
                <div className="detail-field">
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SolicitudEvaluacion({ solicitudes, candidatos, vacantes, usuario, onSave }) {
  const { id } = useParams();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  const candidato = solicitud
    ? candidatos.find((c) => c.id === solicitud.candidatoId) ||
      candidatos.find((c) => c.nombre === solicitud.candidato)
    : null;
  const vacante = solicitud ? vacantes.find((v) => v.id === solicitud.vacanteId) : null;
  return (
    <EvaluacionGuard
      key={id}
      solicitud={solicitud}
      candidato={candidato}
      vacante={vacante}
      usuario={usuario}
      onSave={onSave}
    />
  );
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Evita que el navegador restaure una posición antigua al volver/avanzar
  // entre el listado de vacantes y el formulario de postulación.
  useEffect(() => {
    if (typeof window === "undefined" || !("scrollRestoration" in window.history)) return undefined;
    const anterior = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = anterior; };
  }, []);

  useLayoutEffect(() => {
    if (location.pathname === "/oportunidades" || location.pathname.startsWith("/postular/")) {
      window.scrollTo(0, 0);
    }
  }, [location.key, location.pathname]);
  const [usuario, setUsuario] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(getToken()));
  const [candidatos, setCandidatos] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [vacantes, setVacantes] = useState([]);
  const [evaluadores, setEvaluadores] = useState([]);

  useEffect(() => {
    api.publicVacancies().then((data) => setVacantes(normalizarVacantes(data))).catch((error) => console.error("No se pudieron cargar las vacantes públicas:", error));
  }, []);
  useEffect(() => {
    if (!getToken()) { setAuthLoading(false); return; }
    api.me().then(setUsuario).catch(() => setToken(null)).finally(() => setAuthLoading(false));
  }, []);

  
useEffect(() => {
  if (!usuario) return;

  let activo = true;

  const esAnalista = usuario.rol === ANALISTA;

  Promise.all([
    api.candidates(),
    api.applications(),
    esAnalista ? api.vacancies() : api.publicVacancies(),
    esAnalista ? api.evaluators() : Promise.resolve([])
  ])
    .then(([cs, as, vs, es]) => {
      if (!activo) return;

      setCandidatos(cs);
      setSolicitudes(as);
      setVacantes(normalizarVacantes(vs));

      if (es.length) {
        setEvaluadores(es);
      }
    })
    .catch((error) => {
      console.error("No se pudieron cargar los datos del backend:", error);
      setAviso({
        tipo: "danger",
        texto: `No fue posible cargar los datos: ${error.message}`
      });
    });

  return () => {
    activo = false;
  };
}, [usuario]);


  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  const dashboardData = useMemo(
    () => calcularIndicadores(candidatos, solicitudes),
    [candidatos, solicitudes]
  );

  async function iniciarSesion(correo, password) {
    const result = await api.login(correo, password);
    setToken(result.token);
    setUsuario(result.usuario);
    navigate("/", { replace: true });
  }

  function cerrarSesion() {
    setToken(null);
    setUsuario(null);
    setCandidatos([]);
    setSolicitudes([]);
    setEvaluadores([]);
    setAviso(null);
    navigate("/login", { replace: true });
  }

  async function guardarCandidato(datos) {
    const { evaluador, ...candidato } = datos;
    try {
      const guardado = candidato.id
        ? await api.updateCandidate(candidato.id, candidato)
        : await api.createCandidate(candidato);
      setCandidatos((actuales) => candidato.id
        ? actuales.map((c) => c.id === guardado.id ? guardado : c)
        : [...actuales, guardado]);
      if (candidato.id && evaluador) {
        const asignaciones = solicitudes.filter((s) => s.candidatoId === candidato.id && s.estado !== "Finalizada");
        await Promise.all(asignaciones.map((s) => api.updateApplication(s.id, { responsable: evaluador })));
        setSolicitudes((actuales) => actuales.map((s) => asignaciones.some((a) => a.id === s.id) ? { ...s, responsable: evaluador } : s));
      }
      setAviso({ tipo: "success", texto: `Candidato "${guardado.nombre}" ${candidato.id ? "actualizado" : "registrado"}.${evaluador ? ` Evaluador asignado: ${evaluador}.` : ""}` });
      navigate("/candidatos");
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  async function guardarSolicitud(datos) {
    if (!datos.id && solicitudes.some((s) => s.candidatoId === Number(datos.candidatoId))) {
      setAviso({ tipo: "warning", texto: "Este candidato ya tiene una solicitud registrada." });
      return;
    }
    try {
      const guardado = datos.id
        ? await api.updateApplication(datos.id, datos)
        : await api.createApplication(datos);
      setSolicitudes((actuales) => datos.id
        ? actuales.map((s) => s.id === guardado.id ? guardado : s)
        : [guardado, ...actuales]);
      setAviso({ tipo: "success", texto: `Solicitud ${datos.id ? "actualizada" : "creada"} correctamente.` });
      navigate("/solicitudes");
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  async function eliminarSolicitud(id) {
    try { await api.deleteApplication(id); setSolicitudes((actuales) => actuales.filter((s) => s.id !== id)); setAviso({ tipo: "success", texto: `Solicitud #${formatearId(id)} eliminada.` }); }
    catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  async function guardarVacante(datos) {
    const normalizada = normalizarVacante(datos);
    try {
      const guardada = normalizada.id
        ? await api.updateVacancy(normalizada.id, normalizada)
        : await api.createVacancy(normalizada);
      setVacantes((actuales) => normalizada.id
        ? actuales.map((v) => v.id === guardada.id ? guardada : v)
        : [guardada, ...actuales]);
      setAviso({ tipo: "success", texto: `Vacante "${guardada.titulo}" guardada.` });
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  async function eliminarVacante(id) {
    try { await api.deleteVacancy(id); setVacantes((actuales) => actuales.filter((v) => v.id !== id)); setAviso({ tipo: "success", texto: "Vacante eliminada del portal público." }); }
    catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  async function recibirPostulacion(datos, vacante) {
    try {
      await api.apply({
        nombre: datos.nombre, correo: datos.correo, telefono: datos.telefono, rut: datos.rut,
        cv: datos.cv.contentBase64, nombreArchivo: datos.cv.filename, vacanteId: vacante.id,
        motivacion: datos.motivacion || ""
      });
      try {
        const publicadas = await api.publicVacancies();
        setVacantes(normalizarVacantes(publicadas));
      } catch (refreshError) {
        console.warn("La postulación fue registrada, pero no se pudieron actualizar las vacantes públicas:", refreshError);
      }
      return { ok: true };
    } catch (error) { return { ok: false, error: error.message }; }
  }

  async function guardarEvaluacion(datos) {
    try {
      const guardada = await api.updateApplication(datos.id, datos);
      setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, ...guardada } : s)));
    setAviso({
      tipo: "success",
      texto: `Evaluación registrada. Estado actualizado a "${datos.estado}".`
    });
      navigate("/mis-solicitudes");
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); }
  }

  const conRol = (roles, elemento) => (roles.includes(usuario?.rol) ? elemento : <SinPermiso />);

  return (
    <Routes>
      <Route path="/empleos" element={<PublicJobsPage />} />
      <Route path="/oportunidades" element={<PublicVacanciesPage vacantes={vacantes} />} />
      <Route path="/postular/:id" element={<PublicApplicationPage vacantes={vacantes} onApply={recibirPostulacion} />} />
      <Route
        path="/login"
        element={usuario ? <Navigate to="/" replace /> : <LoginPage onLogin={iniciarSesion} />}
      />
      <Route
        element={
          <Protegida
            usuario={usuario}
            aviso={aviso}
            onCerrarAviso={() => setAviso(null)}
            onLogout={cerrarSesion}
            cargando={authLoading}
          />
        }
      >
        <Route
          index
          element={
            <DashboardPage usuario={usuario} data={dashboardData} solicitudes={solicitudes} />
          }
        />
        <Route
          path="candidatos"
          element={conRol(
            [ANALISTA],
            <CandidatesPage candidatos={candidatos} solicitudes={solicitudes} />
          )}
        />
        <Route
          path="candidatos/nuevo"
          element={conRol(
            [ANALISTA],
            <CandidateFormPage
              candidato={null}
              onSave={guardarCandidato}
              onCancel={() => navigate("/candidatos")}
            />
          )}
        />
        <Route
          path="candidatos/:id/editar"
          element={conRol(
            [ANALISTA],
            <CandidatoEditar
              candidatos={candidatos}
              solicitudes={solicitudes}
              evaluadores={evaluadores}
              onSave={guardarCandidato}
            />
          )}
        />
        <Route
          path="solicitudes"
          element={conRol(
            [ANALISTA],
            <RequestsPage
              solicitudes={solicitudes}
              usuario={usuario}
              evaluadores={evaluadores}
              onEliminar={eliminarSolicitud}
            />
          )}
        />
        <Route
          path="solicitudes/nueva"
          element={conRol(
            [ANALISTA],
            <SolicitudNueva
              candidatos={candidatos}
              solicitudes={solicitudes}
              evaluadores={evaluadores}
              onSave={guardarSolicitud}
            />
          )}
        />
        <Route
          path="solicitudes/:id/editar"
          element={conRol(
            [ANALISTA],
            <SolicitudEditar
              candidatos={candidatos}
              solicitudes={solicitudes}
              evaluadores={evaluadores}
              onSave={guardarSolicitud}
            />
          )}
        />
        <Route
          path="solicitudes/:id/evaluacion"
          element={conRol(
            [EVALUADOR],
            <SolicitudEvaluacion
              solicitudes={solicitudes}
              candidatos={candidatos}
              vacantes={vacantes}
              usuario={usuario}
              onSave={guardarEvaluacion}
            />
          )}
        />
        <Route
          path="mis-solicitudes/:id/consultar"
          element={conRol(
            [EVALUADOR],
            <SolicitudConsulta solicitudes={solicitudes} candidatos={candidatos} />
          )}
        />
        <Route
          path="mis-solicitudes"
          element={conRol(
            [EVALUADOR],
            <RequestsPage solicitudes={solicitudes} usuario={usuario} evaluadores={evaluadores} soloAsignadas />
          )}
        />
        <Route
          path="vacantes"
          element={conRol([ANALISTA], <VacanciesPage vacantes={vacantes} onSave={guardarVacante} onDelete={eliminarVacante} />)}
        />
        <Route
          path="indicadores"
          element={<IndicatorsPage data={dashboardData} solicitudes={solicitudes} />}
        />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;

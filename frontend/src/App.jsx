import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {Navigate,Outlet,Route,Routes,Link,useLocation,useNavigate,useParams} from "react-router-dom";
import AppNavbar from "./components/AppNavbar";
import Aviso from "./components/Aviso";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CandidatesPage from "./pages/CandidatesPage";
import RequestsPage from "./pages/RequestsPage";
import EvaluationPage from "./pages/EvaluationPage";
import ManagementPage from "./pages/ManagementPage";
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

function Protegida({ usuario, aviso, onCerrarAviso, onLogout, solicitudes = [], vacantes = [], cargando = false }) {
  const { pathname } = useLocation();
  if (cargando) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  const esPanelPrincipal = (usuario.rol === EVALUADOR && /^\/solicitudes\/[^/]+\/evaluacion\/?$/.test(pathname)) || pathname.startsWith("/jefatura/") || pathname === "/" || pathname === "/solicitudes" || pathname === "/mis-solicitudes" || pathname === "/indicadores" || pathname === "/candidatos" || pathname === "/vacantes";
  return (
    <div className={`app-shell${esPanelPrincipal ? " dashboard-shell" : ""}`}>
      <AppNavbar usuario={usuario} onLogout={onLogout} solicitudes={solicitudes} vacantes={vacantes} />
      <Aviso aviso={aviso} onCerrar={onCerrarAviso} />
      <main className={`page-content${esPanelPrincipal ? " dashboard-page-content" : ""}`}>
        <Outlet />
      </main>
    </div>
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

  const rutaPublica = location.pathname === "/oportunidades" || location.pathname.startsWith("/postular/") || location.pathname === "/empleos";
  useEffect(() => {
    if (!rutaPublica || authLoading) return;
    let activo = true;
    api.publicVacancies().then((data) => { if (activo) setVacantes(normalizarVacantes(data)); }).catch((error) => console.error("No se pudieron cargar las vacantes públicas:", error));
    return () => { activo = false; };
  }, [rutaPublica, authLoading, usuario]);
  useEffect(() => {
    if (!getToken()) { setAuthLoading(false); return; }
    api.me().then(setUsuario).catch(() => setToken(null)).finally(() => setAuthLoading(false));
  }, []);

  
useEffect(() => {
  if (!usuario || rutaPublica) return;

  let activo = true;

  const esAnalista = usuario.rol === ANALISTA || usuario.rol === "JEFATURA";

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
      if (!activo) return;
      console.error("No se pudieron cargar los datos del backend:", error);
      setAviso({
        tipo: "danger",
        texto: `No fue posible cargar los datos: ${error.message}`
      });
    });

  return () => {
    activo = false;
  };
}, [usuario, rutaPublica]);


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
    navigate(result.usuario.rol === "JEFATURA" ? "/jefatura/indicadores" : "/", { replace: true });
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
    const { evaluador, cvFile, ...candidato } = datos;
    try {
      const guardado = candidato.id
        ? await api.updateCandidate(candidato.id, candidato)
        : cvFile ? await api.createCandidateWithCv(candidato, cvFile) : await api.createCandidate(candidato);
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
      return true;
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); return false; }
  }

  async function guardarSolicitud(datos, desdeCandidatos = false) {
    if (!datos.id && solicitudes.some((s) => s.candidatoId === Number(datos.candidatoId))) {
      setAviso({ tipo: "warning", texto: "Este candidato ya tiene una solicitud registrada." });
      return false;
    }
    try {
      const guardado = datos.id
        ? await api.updateApplication(datos.id, datos)
        : await api.createApplication(datos);
      setSolicitudes((actuales) => datos.id
        ? actuales.map((s) => s.id === guardado.id ? guardado : s)
        : [guardado, ...actuales]);
      setAviso({ tipo: "success", texto: `Solicitud ${datos.id ? "actualizada" : "creada"} correctamente.` });
      if (!desdeCandidatos) navigate("/solicitudes");
      return true;
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); return false; }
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
      if (usuario?.rol === ANALISTA && !normalizada.id && guardada.id != null) {
        try {
          const key = `aquaselect.vacancyCreated.${usuario.id ?? usuario.correo ?? usuario.nombre}.${usuario.rol}`;
          const events = JSON.parse(localStorage.getItem(key) || "{}");
          events[guardada.id] = { id: guardada.id, titulo: guardada.titulo, fecha: new Date().toISOString() };
          localStorage.setItem(key, JSON.stringify(events));
        } catch (error) { console.warn("No se pudo guardar el aviso de vacante creada", error); }
      }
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

  async function guardarEvaluacion(datos, { permanecer = false } = {}) {
    try {
      const { pauta, informe, ...evaluacion } = datos;
      const guardada = await (datos.avanceEntrevista ? api.saveInterview(datos.id, datos.entrevistaFecha) : api.saveEvaluation(datos.id, evaluacion, pauta, informe));
      setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, ...guardada } : s)));
    setAviso({
      tipo: "success",
      texto: `Evaluación registrada. Estado actualizado a "${guardada.estado}".`
    });
      if (!permanecer) navigate("/mis-solicitudes");
      return true;
    } catch (error) { setAviso({ tipo: "danger", texto: error.message }); return false; }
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
            solicitudes={solicitudes}
            vacantes={vacantes}
            cargando={authLoading}
          />
        }
      >
        <Route
          index
          element={
            usuario?.rol === "JEFATURA" ? <Navigate to="/jefatura/indicadores" replace /> : <DashboardPage usuario={usuario} data={dashboardData} solicitudes={solicitudes} />
          }
        />
        <Route
          path="candidatos"
          element={conRol(
            [ANALISTA],
            <CandidatesPage candidatos={candidatos} solicitudes={solicitudes} evaluadores={evaluadores} onSave={guardarCandidato} onSaveRequest={(datos) => guardarSolicitud(datos, true)} />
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
              candidatos={candidatos}
              onSave={(datos) => guardarSolicitud(datos, true)}
              data={dashboardData}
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
          path="mis-solicitudes"
          element={conRol(
            [EVALUADOR],
            <RequestsPage solicitudes={solicitudes} candidatos={candidatos} usuario={usuario} evaluadores={evaluadores} data={calcularIndicadores(candidatos, solicitudes.filter((s) => s.responsable === usuario.nombre))} soloAsignadas />
          )}
        />
        <Route
          path="vacantes"
          element={conRol([ANALISTA], <VacanciesPage vacantes={vacantes} onSave={guardarVacante} onDelete={eliminarVacante} />)}
        />
        <Route
          path="indicadores"
          element={usuario?.rol === "JEFATURA" ? <Navigate to="/jefatura/indicadores" replace /> : <IndicatorsPage data={dashboardData} solicitudes={solicitudes} />}
        />
        {["indicadores","solicitudes","candidatos","vacantes","informes"].map(tab => <Route key={tab} path={`jefatura/${tab}`} element={conRol(["JEFATURA"], <ManagementPage tab={tab} solicitudes={solicitudes} candidatos={candidatos} vacantes={vacantes} evaluadores={evaluadores} />)} />)}
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;

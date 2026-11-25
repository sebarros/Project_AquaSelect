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
import { evaluadores, initialCandidates, initialRequests } from "./data/initialData";
import { ANALISTA, EVALUADOR } from "./data/roles";
import { calcularIndicadores, formatearId } from "./utils/filters";
import { siguienteId } from "./utils/ids";
import { hoyISO } from "./utils/dates";
import { normalizarVacante } from "./utils/vacancies";
import {
  actualizarVacante,
  crearVacante,
  eliminarVacanteApi,
  listarVacantes,
  listarVacantesPublicas
} from "./api/vacantes";
import { cerrarSesionApi, iniciarSesionApi, obtenerUsuarioActual } from "./api/auth";
import { configurarAlExpirar, sesion } from "./api/http";

const SIMULACION = "(Modo demostración: los datos se guardan en este navegador.)";

function SinPermiso() {
  return <Navigate to="/" replace />;
}

function CargandoVacantes() {
  return (
    <div className="container page-container" role="status">
      Cargando vacantes...
    </div>
  );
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

function Protegida({ usuario, aviso, onCerrarAviso, onLogout }) {
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <div className="app-shell">
      <AppNavbar usuario={usuario} onLogout={onLogout} />
      <Aviso aviso={aviso} onCerrar={onCerrarAviso} />
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

function CandidatoEditar({ candidatos, solicitudes, onSave }) {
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

function SolicitudNueva({ candidatos, solicitudes, onSave }) {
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

function SolicitudEditar({ candidatos, solicitudes, onSave }) {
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

function EvaluacionGuard({ solicitud, usuario, candidato, onSave }) {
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

function SolicitudEvaluacion({ solicitudes, candidatos, usuario, onSave }) {
  const { id } = useParams();
  const solicitud = solicitudes.find((s) => s.id === Number(id));
  const candidato = solicitud
    ? candidatos.find((c) => c.id === solicitud.candidatoId) ||
      candidatos.find((c) => c.nombre === solicitud.candidato)
    : null;
  return (
    <EvaluacionGuard
      key={id}
      solicitud={solicitud}
      candidato={candidato}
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
  // Si hay un token guardado (por ejemplo tras recargar), se valida con el servidor antes de decidir.
  const [restaurando, setRestaurando] = useState(() => Boolean(sesion.obtener()));
  const [candidatos, setCandidatos] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem("aquaselect_candidatos"));
      return Array.isArray(data) ? data : initialCandidates;
    } catch { return initialCandidates; }
  });
  const [solicitudes, setSolicitudes] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem("aquaselect_solicitudes"));
      return Array.isArray(data) ? data : initialRequests;
    } catch { return initialRequests; }
  });
  // Las ofertas ahora vienen del backend: el analista ve todas, el portal público solo las publicadas.
  const [vacantes, setVacantes] = useState([]);
  const [vacantesListas, setVacantesListas] = useState(false);

  useEffect(() => { localStorage.setItem("aquaselect_candidatos", JSON.stringify(candidatos)); }, [candidatos]);
  useEffect(() => { localStorage.setItem("aquaselect_solicitudes", JSON.stringify(solicitudes)); }, [solicitudes]);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let activo = true;
    const esAnalista = usuario?.rol === ANALISTA;
    (esAnalista ? listarVacantes().catch(() => listarVacantesPublicas()) : listarVacantesPublicas())
      .then((lista) => activo && setVacantes(lista))
      .catch(() => activo && setVacantes([]))
      .finally(() => activo && setVacantesListas(true));
    return () => { activo = false; };
  }, [usuario]);

  useEffect(() => {
    if (!sesion.obtener()) return undefined;
    let activo = true;
    obtenerUsuarioActual()
      .then((actual) => activo && setUsuario(actual))
      .catch(() => sesion.borrar())
      .finally(() => activo && setRestaurando(false));
    return () => { activo = false; };
  }, []);

  // Si el servidor responde 401 en cualquier llamada (token vencido o revocado), se cierra la sesión.
  useEffect(() => {
    configurarAlExpirar(() => {
      setUsuario(null);
      setAviso({ tipo: "warning", texto: "Tu sesión expiró. Inicia sesión nuevamente." });
      navigate("/login", { replace: true });
    });
    return () => configurarAlExpirar(null);
  }, [navigate]);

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
    try {
      setUsuario(await iniciarSesionApi(correo, password));
      navigate("/", { replace: true });
      return { ok: true };
    } catch (error) {
      return { ok: false, status: error.status, error: error.message };
    }
  }

  async function cerrarSesion() {
    await cerrarSesionApi();
    setUsuario(null);
    setAviso(null);
    navigate("/login", { replace: true });
  }

  function guardarCandidato(datos) {
    const { evaluador, ...candidato } = datos;
    if (candidato.id) {
      setCandidatos((actuales) => actuales.map((c) => (c.id === candidato.id ? candidato : c)));

      setSolicitudes((actuales) =>
        actuales.map((s) => {
          if (s.candidatoId !== candidato.id) return s;
          const activa = s.estado !== "Finalizada";
          return {
            ...s,
            candidato: candidato.nombre,
            cargo: candidato.cargo,
            familia: candidato.familia,
            ...(evaluador && activa ? { responsable: evaluador } : {})
          };
        })
      );
      const extra = evaluador ? ` Evaluador asignado: ${evaluador}.` : "";
      setAviso({
        tipo: "success",
        texto: `Candidato "${candidato.nombre}" actualizado.${extra} ${SIMULACION}`
      });
    } else {
      setCandidatos((actuales) => [...actuales, { ...candidato, id: siguienteId(actuales) }]);
      setAviso({
        tipo: "success",
        texto: `Candidato "${candidato.nombre}" registrado. ${SIMULACION}`
      });
    }
    navigate("/candidatos");
  }

  function guardarSolicitud(datos) {
    if (!datos.id) {
      const yaExiste = solicitudes.some((s) => s.candidatoId === Number(datos.candidatoId));
      if (yaExiste) {
        setAviso({
          tipo: "warning",
          texto:
            "Este candidato ya tiene una solicitud registrada. No se puede crear otra solicitud para el mismo candidato."
        });
        return;
      }
    }
    if (datos.id) {
      setSolicitudes((actuales) =>
        actuales.map((s) =>
          s.id === datos.id
            ? {
                ...s,
                cargo: datos.cargo,
                familia: datos.familia,
                fecha: datos.fecha,
                responsable: datos.responsable,
                observaciones: datos.observaciones
              }
            : s
        )
      );
      setAviso({
        tipo: "success",
        texto: `Solicitud #${formatearId(datos.id)} actualizada. ${SIMULACION}`
      });
    } else {
      const candidato = candidatos.find((c) => c.id === Number(datos.candidatoId));
      if (!candidato) return;
      const nueva = {
        id: siguienteId(solicitudes),
        candidatoId: candidato.id,
        candidato: candidato.nombre,
        cargo: datos.cargo,
        familia: datos.familia || candidato.familia,
        fecha: datos.fecha,
        estado: "Pendiente",
        responsable: datos.responsable,
        observaciones: datos.observaciones
      };
      setSolicitudes((actuales) => [nueva, ...actuales]);
      setAviso({
        tipo: "success",
        texto: `Solicitud creada para ${candidato.nombre} con estado Pendiente. ${SIMULACION}`
      });
    }
    navigate("/solicitudes");
  }

  function eliminarSolicitud(id) {
    setSolicitudes((actuales) => actuales.filter((s) => s.id !== id));
    setAviso({ tipo: "success", texto: `Solicitud #${formatearId(id)} eliminada. ${SIMULACION}` });
  }

  async function guardarVacante(datos) {
    // El modelo siempre mantiene responsabilidades, requisitos y beneficios como arreglos.
    const vacante = normalizarVacante(datos);
    try {
      if (vacante.id) {
        const guardada = await actualizarVacante(vacante);
        setVacantes((actuales) => actuales.map((v) => (v.id === guardada.id ? { ...v, ...guardada } : v)));
        setAviso({ tipo: "success", texto: `Vacante "${guardada.titulo}" actualizada.` });
      } else {
        const creada = await crearVacante(vacante);
        setVacantes((actuales) => [creada, ...actuales]);
        setAviso({ tipo: "success", texto: `Vacante "${creada.titulo}" creada.` });
      }
    } catch (error) {
      setAviso({ tipo: "danger", texto: `No se pudo guardar la vacante. ${error.message}` });
    }
  }

  async function eliminarVacante(id) {
    try {
      await eliminarVacanteApi(id);
      setVacantes((actuales) => actuales.filter((v) => v.id !== id));
      setAviso({ tipo: "success", texto: "Vacante eliminada del portal público." });
    } catch (error) {
      setAviso({ tipo: "danger", texto: `No se pudo eliminar la vacante. ${error.message}` });
    }
  }

  async function recibirPostulacion(datos, vacante) {
    const candidatoExistente = candidatos.find((c) => c.correo?.toLowerCase() === datos.correo.toLowerCase());
    const candidato = candidatoExistente || {
      id: siguienteId(candidatos), nombre: datos.nombre, correo: datos.correo,
      telefono: datos.telefono, rut: datos.rut, cargo: vacante.titulo, familia: vacante.area
    };
    const yaPostulo = solicitudes.some((s) => s.candidatoId === candidato.id && s.vacanteId === vacante.id);
    if (yaPostulo) {
      return { ok: false, error: "Ya recibimos una postulación con este correo para esta vacante." };
    }

    // El aviso se envía desde el backend para mantener la API key fuera del navegador.
    try {
      const respuesta = await fetch("/api/postular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: datos.nombre,
          correo: datos.correo,
          telefono: datos.telefono,
          rut: datos.rut,
          cv: datos.cv,
          cargo: vacante.titulo,
          familia: vacante.area,
          ubicacion: vacante.ubicacion,
          modalidad: vacante.modalidad,
          motivacion: datos.motivacion || ""
        })
      });
      const resultadoCorreo = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        return {
          ok: false,
          error: resultadoCorreo.error || "No se pudo enviar el aviso por correo. Inténtalo nuevamente."
        };
      }
    } catch (error) {
      console.error("No fue posible contactar al servidor de notificaciones:", error);
      return {
        ok: false,
        error: "No pudimos conectar con el servicio de correo. Comprueba que el servidor de notificaciones esté iniciado e inténtalo nuevamente."
      };
    }

    const responsable = evaluadores[0] || "Pendiente de asignación";
    const solicitud = {
      id: siguienteId(solicitudes), candidatoId: candidato.id, candidato: candidato.nombre,
      vacanteId: vacante.id, cargo: vacante.titulo, familia: vacante.area, rut: datos.rut,
      fecha: hoyISO(), estado: "Pendiente", responsable,
      observaciones: `Postulación recibida desde el portal público para la vacante "${vacante.titulo}".${datos.motivacion ? ` Motivación: ${datos.motivacion}` : ""}`
    };
    if (!candidatoExistente) {
      setCandidatos((actuales) => [candidato, ...actuales]);
    } else if (datos.rut) {
      setCandidatos((actuales) => actuales.map((c) => c.id === candidatoExistente.id ? { ...c, rut: datos.rut } : c));
    }
    setSolicitudes((actuales) => [solicitud, ...actuales]);
    setVacantes((actuales) => actuales.map((v) => v.id === vacante.id ? { ...v, postulaciones: (v.postulaciones || 0) + 1 } : v));
    return { ok: true };
  }

  function guardarEvaluacion(datos) {
    setSolicitudes((actuales) => actuales.map((s) => (s.id === datos.id ? { ...s, ...datos } : s)));
    setAviso({
      tipo: "success",
      texto: `Evaluación registrada. Estado actualizado a "${datos.estado}". ${SIMULACION}`
    });
    navigate("/mis-solicitudes");
  }

  const conRol = (roles, elemento) => (roles.includes(usuario?.rol) ? elemento : <SinPermiso />);

  if (restaurando) {
    return (
      <div className="container page-container" role="status">
        Verificando sesión...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/empleos" element={<PublicJobsPage />} />
      <Route path="/oportunidades" element={vacantesListas ? <PublicVacanciesPage vacantes={vacantes} /> : <CargandoVacantes />} />
      <Route path="/postular/:id" element={vacantesListas ? <PublicApplicationPage vacantes={vacantes} onApply={recibirPostulacion} /> : <CargandoVacantes />} />
      <Route
        path="/login"
        element={usuario ? <Navigate to="/" replace /> : <LoginPage onLogin={iniciarSesion} aviso={aviso} />}
      />
      <Route
        element={
          <Protegida
            usuario={usuario}
            aviso={aviso}
            onCerrarAviso={() => setAviso(null)}
            onLogout={cerrarSesion}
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
            <RequestsPage solicitudes={solicitudes} usuario={usuario} soloAsignadas />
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

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import MenuAcciones from "../components/MenuAcciones";
import ConfirmarEliminar from "../components/ConfirmarEliminar";
import { filtrarSolicitudes, formatearId } from "../utils/filters";
import { ESTADOS } from "../data/constants";
import { ANALISTA } from "../data/roles";
import { api } from "../utils/api";

async function descargarCv(cvId) {
  try {
    const blob = await api.downloadCv(cvId);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "curriculum.pdf";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    window.alert(error.message);
  }
}

function RequestsPage({ solicitudes, usuario, evaluadores = [], soloAsignadas = false, onEliminar = () => {} }) {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [responsable, setResponsable] = useState("Todos");
  const [porEliminar, setPorEliminar] = useState(null);
  const esAnalista = usuario.rol === ANALISTA;
  const responsables = [
    "Todos",
    ...new Set([...evaluadores, ...solicitudes.map((s) => s.responsable)])
  ];
  const lista = useMemo(
    () =>
      filtrarSolicitudes(solicitudes, {
        busqueda,
        estado,
        fechaDesde,
        fechaHasta,
        responsable,
        soloDe: soloAsignadas ? usuario.nombre : null
      }),
    [
      solicitudes,
      busqueda,
      estado,
      fechaDesde,
      fechaHasta,
      responsable,
      soloAsignadas,
      usuario.nombre
    ]
  );
  function limpiar() {
    setBusqueda("");
    setEstado("Todos");
    setFechaDesde("");
    setFechaHasta("");
    setResponsable("Todos");
  }
  function accionesDe(s) {
    if (esAnalista)
      return [
        { label: "Editar", to: `/solicitudes/${s.id}/editar` },
        { label: "Eliminar", peligro: true, onClick: () => setPorEliminar(s) }
      ];
    return [{ label: "Consultar", to: `/mis-solicitudes/${s.id}/consultar` }];
  }
  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">SEGUIMIENTO</p>
          <h1>{soloAsignadas ? "Mis solicitudes" : "Solicitudes"}</h1>
          <p>
            {soloAsignadas
              ? "Solicitudes de evaluación asignadas a tu perfil."
              : "Seguimiento de las evaluaciones psicolaborales creadas en el sistema."}
          </p>
        </div>
        {esAnalista && !soloAsignadas && (
          <Link className="btn btn-primary btn-accion-header" to="/solicitudes/nueva">
            + Crear solicitud
          </Link>
        )}
      </div>
      <div className="content-card">
        <div className="filter-grid p-3 border-bottom">
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-busqueda">
              Búsqueda (candidato o cargo)
            </label>
            <input
              id="f-busqueda"
              className="form-control"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Escribe para buscar"
            />
          </div>
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-estado">
              Estado de la solicitud
            </label>
            <select
              id="f-estado"
              className="form-select"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              <option>Todos</option>
              {ESTADOS.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </div>
          <fieldset className="filtro-fechas">
            <div className="filtro-fechas-campos">
              <div>
                <label className="form-label filtro-titulo" htmlFor="f-desde">
                  Fecha inicio
                </label>
                <input
                  id="f-desde"
                  className="form-control"
                  type="date"
                  value={fechaDesde}
                  max={fechaHasta || undefined}
                  onChange={(e) => setFechaDesde(e.target.value)}
                />
              </div>
              <span className="filtro-separador" aria-hidden="true">
                –
              </span>
              <div>
                <label className="form-label filtro-titulo" htmlFor="f-hasta">
                  Fecha fin
                </label>
                <input
                  id="f-hasta"
                  className="form-control"
                  type="date"
                  value={fechaHasta}
                  min={fechaDesde || undefined}
                  onChange={(e) => setFechaHasta(e.target.value)}
                />
              </div>
            </div>
          </fieldset>
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-responsable">
              Evaluador responsable
            </label>
            <select
              id="f-responsable"
              className="form-select"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
            >
              {responsables.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="filtro-limpiar">
            <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>
              Limpiar
            </button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Cargo</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Responsable</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.candidato}</strong>
                    <small className="d-block text-secondary">Solicitud #{formatearId(s.id)}</small>
                  </td>
                  <td>{s.cargo}</td>
                  <td>{s.fecha}</td>
                  <td>
                    <StatusBadge estado={s.estado} />
                    {s.cvId && <button type="button" className="btn btn-sm btn-outline-secondary ms-2" onClick={() => descargarCv(s.cvId)}>Ver CV</button>}
                  </td>
                  <td>{s.responsable}</td>
                  <td className="text-end">
                    {soloAsignadas && (
                      <Link
                        className="btn btn-sm btn-primary me-2"
                        to={`/solicitudes/${s.id}/evaluacion`}
                      >
                        {s.estado === "Finalizada"
                          ? "Evaluación registrada"
                          : "Registrar evaluación"}
                      </Link>
                    )}
                    <MenuAcciones
                      etiqueta={`Acciones de la solicitud ${formatearId(s.id)}`}
                      acciones={accionesDe(s)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!lista.length && (
          <div className="empty-state">No se encontraron solicitudes con esos filtros.</div>
        )}
      </div>
      {porEliminar && (
        <ConfirmarEliminar
          titulo="Eliminar solicitud"
          mensaje={`¿Seguro que quieres eliminar la solicitud #${formatearId(porEliminar.id)} de ${porEliminar.candidato}? Esta acción no se puede deshacer.`}
          onCancelar={() => setPorEliminar(null)}
          onConfirmar={() => {
            onEliminar(porEliminar.id);
            setPorEliminar(null);
          }}
        />
      )}
    </div>
  );
}
export default RequestsPage;

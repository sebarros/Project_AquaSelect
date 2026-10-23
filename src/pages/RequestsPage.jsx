
import { useMemo, useState } from "react";
import StatusBadge from "../components/StatusBadge";

function RequestsPage({
  solicitudes,
  usuario,
  soloAsignadas = false,
  onCreate,
  onOpen,
  onDelete,
  onUpdate
}) {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [fecha, setFecha] = useState("");
  const [responsable, setResponsable] = useState("Todos");
  const [menuAbierto, setMenuAbierto] = useState(null);
  const [solicitudEliminar, setSolicitudEliminar] = useState(null);
  const [solicitudConsultar, setSolicitudConsultar] = useState(null);
  const [solicitudEditar, setSolicitudEditar] = useState(null);

  const soloLectura =
    usuario.rol === "Jefatura / Contraparte" ||
    usuario.rol === "Administrador académico";

  const responsables = [
    "Todos",
    ...new Set(solicitudes.map((s) => s.responsable))
  ];

  const lista = useMemo(
    () =>
      solicitudes.filter((s) => {
        const texto = busqueda.toLowerCase();

        const coincideAsignacion =
          !soloAsignadas || s.responsable === usuario.nombre;

        const coincideTexto =
          s.candidato.toLowerCase().includes(texto) ||
          s.cargo.toLowerCase().includes(texto);

        const coincideEstado =
          estado === "Todos" || s.estado === estado;

        const coincideFecha =
          !fecha || s.fecha === fecha;

        const coincideResponsable =
          responsable === "Todos" ||
          s.responsable === responsable;

        return (
          coincideAsignacion &&
          coincideTexto &&
          coincideEstado &&
          coincideFecha &&
          coincideResponsable
        );
      }),
    [
      solicitudes,
      busqueda,
      estado,
      fecha,
      responsable,
      soloAsignadas,
      usuario.nombre
    ]
  );

  function limpiar() {
    setBusqueda("");
    setEstado("Todos");
    setFecha("");
    setResponsable("Todos");
  }

  function guardarCambios() {
    if (!solicitudEditar) return;

    if (typeof onUpdate !== "function") {
      console.error("No se recibió onUpdate desde App.jsx");
      return;
    }

    onUpdate({ ...solicitudEditar });
    setSolicitudEditar(null);
  }

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">SEGUIMIENTO</p>

          <h1>
            {soloAsignadas ? "Mis solicitudes" : "Solicitudes"}
          </h1>

          <p>
            {soloAsignadas
              ? "Solicitudes de evaluación asignadas a tu perfil."
              : "Seguimiento de las evaluaciones psicolaborales creadas en el sistema."}
          </p>
        </div>

        {usuario.rol === "Analista de Reclutamiento" &&
          !soloAsignadas && (
            <button
              className="btn btn-primary"
              onClick={onCreate}
            >
              + Crear solicitud
            </button>
          )}
      </div>

      <div className="content-card">
        <div className="filter-grid p-3 border-bottom">
          <input
            className="form-control"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar candidato o cargo"
          />

          <select
            className="form-select"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option>Todos</option>
            <option>Pendiente</option>
            <option>En proceso</option>
            <option>Finalizada</option>
          </select>

          <input
            className="form-control"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />

          <select
            className="form-select"
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
          >
            {responsables.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <button
            className="btn btn-outline-secondary"
            onClick={limpiar}
          >
            Limpiar
          </button>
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
                <th></th>
              </tr>
            </thead>

            <tbody>
              {lista.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.candidato}</strong>
                    <small className="d-block text-secondary">
                      Solicitud #{String(s.id).padStart(3, "0")}
                    </small>
                  </td>

                  <td>{s.cargo}</td>

                  <td>{s.fecha}</td>

                  <td>
                    <StatusBadge estado={s.estado} />
                  </td>

                  <td>{s.responsable}</td>

                  <td className="text-end acciones-cell">
                    <div className="acciones-menu">
                      <button
                        className="btn-puntos"
                        onClick={() =>
                          setMenuAbierto(
                            menuAbierto === s.id ? null : s.id
                          )
                        }
                      >
                        ⋮
                      </button>

                      {menuAbierto === s.id && (
                        <div className="menu-opciones">
                          <button
                            onClick={() => {
                              setMenuAbierto(null);
                              setSolicitudConsultar(s);
                            }}
                          >
                            Consultar
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const solicitudSeleccionada = { ...s };
                              setMenuAbierto(null);
                              setSolicitudEditar(solicitudSeleccionada);
                            }}
                          >Editar
                          </button>

                          <button
                            className="opcion-eliminar"
                            onClick={() => {
                              setMenuAbierto(null);
                              setSolicitudEliminar(s);
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!lista.length && (
          <div className="empty-state">
            No se encontraron solicitudes con esos filtros.
          </div>
        )}
      </div>

      {/* RECUADRO CONSULTAR */}
      {solicitudConsultar && (
        <div className="modal-confirmacion-overlay">
          <div className="modal-consulta">
            <button
              className="modal-cerrar"
              onClick={() => setSolicitudConsultar(null)}
            >
              ×
            </button>

            <p className="eyebrow">DETALLE DE SOLICITUD</p>

            <h2>Consultar solicitud</h2>

            <div className="consulta-grid">
              <div>
                <span>N.º de solicitud</span>
                <strong>
                  #{String(solicitudConsultar.id).padStart(3, "0")}
                </strong>
              </div>

              <div>
                <span>Candidato</span>
                <strong>{solicitudConsultar.candidato}</strong>
              </div>

              <div>
                <span>Cargo</span>
                <strong>{solicitudConsultar.cargo}</strong>
              </div>

              <div>
                <span>Fecha</span>
                <strong>{solicitudConsultar.fecha}</strong>
              </div>

              <div>
                <span>Estado</span>
                <strong>
                  <StatusBadge estado={solicitudConsultar.estado} />
                </strong>
              </div>

              <div>
                <span>Responsable</span>
                <strong>{solicitudConsultar.responsable}</strong>
              </div>
            </div>

            <div className="modal-acciones">
              <button
                className="btn btn-outline-secondary"
                onClick={() => setSolicitudConsultar(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECUADRO EDITAR */}
      {solicitudEditar && (
        <div className="modal-confirmacion-overlay">
          <div className="modal-editar">
            <button
              className="modal-cerrar"
              onClick={() => setSolicitudEditar(null)}
            >
              ×
            </button>

            <p className="eyebrow">EDITAR SOLICITUD</p>

            <h2>Editar solicitud</h2>

            <div className="editar-grid">
              <div>
                <label>N.º de solicitud</label>

                <input
                  className="form-control"
                  value={`#${String(solicitudEditar.id).padStart(3, "0")}`}
                  disabled
                />
              </div>

              <div>
                <label>Candidato</label>

                <input
                  className="form-control"
                  value={solicitudEditar.candidato}
                  disabled
                />
              </div>

              <div>
                <label>Cargo</label>

                <input
                  className="form-control"
                  value={solicitudEditar.cargo}
                  readOnly
                />
              </div>

              <div>
                <label>Fecha</label>

                <input
                  className="form-control"
                  type="date"
                  value={solicitudEditar.fecha}
                  readOnly
                />
              </div>

              <div>
                <label>Estado</label>

                <select
                  className="form-select"
                  value={solicitudEditar.estado}
                  onChange={(e) =>
                    setSolicitudEditar((actual) => ({
                      ...actual,
                      estado: e.target.value
                    }))
                  }
                >
                  <option>Pendiente</option>
                  <option>En proceso</option>
                  <option>Finalizada</option>
                </select>
              </div>

              <div>
                <label>Responsable</label>

                <select
                  className="form-select"
                  value={solicitudEditar.responsable}
                  onChange={(e) =>
                    setSolicitudEditar((actual) => ({
                      ...actual,
                      responsable: e.target.value
                    }))
                  }
                >
                  {responsables
                    .filter((item) => item !== "Todos")
                    .map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="modal-acciones">
              <button
                className="btn btn-outline-secondary"
                onClick={() => setSolicitudEditar(null)}
              >
                Cancelar
              </button>

              <button
                className="btn btn-primary"
                onClick={guardarCambios}
                disabled={!onUpdate}
              >Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECUADRO ELIMINAR */}
      {solicitudEliminar && (
        <div className="modal-confirmacion-overlay">
          <div className="modal-confirmacion">
            <button
              className="modal-cerrar"
              onClick={() => setSolicitudEliminar(null)}
            >
              ×
            </button>

            <div className="modal-icono-eliminar">!</div>

            <h2>¿Eliminar solicitud?</h2>

            <p>
              ¿Estás seguro de que deseas eliminar la solicitud de{" "}
              <strong>{solicitudEliminar.candidato}</strong>?
            </p>

            <div className="modal-acciones">
              <button
                className="btn btn-outline-secondary"
                onClick={() => setSolicitudEliminar(null)}
              >
                Cancelar
              </button>

              <button
                className="btn btn-danger"
                onClick={() => {
                  if (onDelete) {
                    onDelete(solicitudEliminar.id);
                  }
                  setSolicitudEliminar(null);
                }}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RequestsPage;

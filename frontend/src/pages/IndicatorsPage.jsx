import StatusBadge from "../components/StatusBadge";

function IndicatorsPage({ data, solicitudes }) {
  const porcentajes = [
    { nombre: "Pendiente", cantidad: data.pendientes },
    { nombre: "En proceso", cantidad: data.proceso },
    { nombre: "Finalizada", cantidad: data.finalizadas }
  ];
  const total = solicitudes.length || 1;

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">SEGUIMIENTO GENERAL</p>
          <h1>Indicadores</h1>
          <p>Resumen del estado del proceso de evaluaciones psicolaborales.</p>
        </div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Candidatos</span>
            <strong>{data.candidatos}</strong>
            <small>Total registrados</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Solicitudes</span>
            <strong>{solicitudes.length}</strong>
            <small>Total creadas</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">En proceso</span>
            <strong>{data.proceso}</strong>
            <small>Evaluaciones activas</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <span className="stat-label">Finalizadas</span>
            <strong>{data.finalizadas}</strong>
            <small>Evaluaciones cerradas</small>
          </div>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="content-card h-100">
            <div className="card-heading">
              <div>
                <p className="eyebrow mb-1">ESTADOS</p>
                <h2>Distribución</h2>
              </div>
            </div>
            {porcentajes.map((item) => (
              <div className="progress-item" key={item.nombre}>
                <div>
                  <span>{item.nombre}</span>
                  <strong>{item.cantidad}</strong>
                </div>
                <div className="progress">
                  <div
                    className="progress-bar"
                    style={{ width: `${(item.cantidad / total) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-7">
          <div className="content-card h-100">
            <div className="card-heading">
              <div>
                <p className="eyebrow mb-1">TRAZABILIDAD</p>
                <h2>Últimas solicitudes</h2>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Candidato</th>
                    <th>Responsable</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudes.slice(0, 6).map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.candidato}</strong>
                        <small className="d-block text-secondary">{s.cargo}</small>
                      </td>
                      <td>{s.responsable}</td>
                      <td>
                        <StatusBadge estado={s.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IndicatorsPage;

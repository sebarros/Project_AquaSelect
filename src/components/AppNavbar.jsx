function AppNavbar({ usuario, pagina, onNavigate, onLogout }) {
  function irA(destino) {
    onNavigate(destino);
    const menu = document.getElementById("menuPrincipal");
    if (menu?.classList.contains("show")) {
      window.bootstrap?.Collapse.getOrCreateInstance(menu).hide();
    }
  }

  const esAnalista = usuario.rol === "Analista de Reclutamiento";
  const esEvaluador = usuario.rol === "Profesional Evaluador";
  const esAdmin = usuario.rol === "Administrador académico";
  const esJefatura = usuario.rol === "Jefatura / Contraparte";

  return (
    <nav className="navbar navbar-expand-lg app-navbar">
      <div className="container app-navbar-inner">
        <button className="brand-button" onClick={() => irA("dashboard")}>
          <span className="brand-mark">AS</span>
          <span>
            <strong>AquaSelect</strong>
            <small>Evaluaciones psicolaborales</small>
          </span>
        </button>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipal"
          aria-controls="menuPrincipal"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="menuPrincipal">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            <button className={`nav-link ${pagina === "dashboard" ? "active" : ""}`} onClick={() => irA("dashboard")}>Inicio</button>

            {esAnalista && (
              <>
                <button className={`nav-link ${pagina.includes("candidato") ? "active" : ""}`} onClick={() => irA("candidatos")}>Candidatos</button>
                <button className={`nav-link ${["solicitudes", "crear-solicitud", "detalle", "evaluacion"].includes(pagina) ? "active" : ""}`} onClick={() => irA("solicitudes")}>Solicitudes</button>
              </>
            )}

            {esEvaluador && (
              <button className={`nav-link ${["mis-solicitudes", "detalle", "evaluacion"].includes(pagina) ? "active" : ""}`} onClick={() => irA("mis-solicitudes")}>Mis solicitudes</button>
            )}

            {esAdmin && (
              <button className={`nav-link ${pagina === "administracion" ? "active" : ""}`} onClick={() => irA("administracion")}>Administración</button>
            )}

            {esJefatura && (
              <button className={`nav-link ${pagina === "indicadores" ? "active" : ""}`} onClick={() => irA("indicadores")}>Indicadores</button>
            )}

            {!esJefatura && <button className={`nav-link ${pagina === "indicadores" ? "active" : ""}`} onClick={() => irA("indicadores")}>Indicadores</button>}

            <div className="user-menu ms-lg-3">
              <div className="user-avatar">{usuario.nombre.charAt(0)}</div>
              <div className="user-info">
                <strong>{usuario.nombre}</strong>
                <small>{usuario.rol}</small>
              </div>
            </div>

            <button className="btn btn-outline-light btn-sm logout-button" onClick={onLogout}>Cerrar sesión</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;

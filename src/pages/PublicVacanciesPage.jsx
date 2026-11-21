import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";
import { FAMILIAS_CARGO } from "../data/cargos";

const norm = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function PublicVacanciesPage({ vacantes }) {
  const [busqueda, setBusqueda] = useState("");
  const [area, setArea] = useState("Todas");
  const disponibles = useMemo(() => vacantes.filter((v) => v.estado === "Publicada"), [vacantes]);
  const familiasOrdenadas = useMemo(
    () => [...FAMILIAS_CARGO].sort((a, b) => a.localeCompare(b, "es")),
    []
  );
  const lista = useMemo(() => {
    const texto = norm(busqueda).trim();
    return disponibles.filter(
      (v) =>
        (area === "Todas" || v.area === area) &&
        (!texto || norm(`${v.titulo} ${v.area} ${v.ubicacion} ${v.modalidad}`).includes(texto))
    );
  }, [disponibles, busqueda, area]);

  useEffect(() => {
    document.title = "Vacantes | AquaSelect";
  }, []);

  function limpiar() {
    setBusqueda("");
    setArea("Todas");
  }

  return (
    <div className="public-portal public-listing">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/empleos" className="public-brand">
            <img src={logoAquaSelect} alt="AquaSelect" />
            <span><strong>AquaSelect</strong><small>Portal de empleos</small></span>
          </Link>
          <nav aria-label="Navegación del portal">
            <Link to="/empleos" className="public-back-button">← Inicio</Link>
            <Link className="public-login-link" to="/login">Acceso equipo</Link>
          </nav>
        </div>
      </header>

      <main className="public-listing-main" id="oportunidades">
        <div className="public-listing-heading">
          <span className="public-kicker public-kicker-blue">TRABAJA CON NOSOTROS</span>
          <h1>Oportunidades abiertas</h1>
          <p>Encuentra el desafío que mejor se conecta con tu experiencia.</p>
          <span className="public-count" aria-live="polite">
            {lista.length} {lista.length === 1 ? "vacante" : "vacantes"}
          </span>
        </div>

        {disponibles.length > 0 && (
          <div className="public-filters">
            <div className="public-search">
              <label className="visually-hidden" htmlFor="buscar-vacante">Buscar vacantes</label>
              <input
                id="buscar-vacante"
                type="search"
                className="form-control"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por cargo, área o ciudad"
              />
            </div>
            <div className="public-chips" role="group" aria-label="Filtrar por área">
              {["Todas", ...familiasOrdenadas].map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`public-chip ${area === a ? "active" : ""}`}
                  aria-pressed={area === a}
                  onClick={() => setArea(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}

        {lista.length > 0 ? (
          <div className="public-job-grid">
            {lista.map((vacante) => (
              <article className="public-job-card" key={vacante.id}>
                <div className="public-job-top"><span>{vacante.area}</span><span className="public-job-mode">{vacante.modalidad}</span></div>
                <h3>{vacante.titulo}</h3>
                <p>{vacante.descripcion}</p>
                <div className="public-job-meta">
                  <span>⌖ {vacante.ubicacion}</span>
                  <span>▤ {vacante.jornada}</span>
                </div>
                <Link className="btn btn-primary public-apply-button" to={`/postular/${vacante.id}`} aria-label={`Ver detalle y postular a ${vacante.titulo}`}>
                  Ver detalle y postular <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        ) : disponibles.length > 0 ? (
          <div className="public-empty">
            <h3>No encontramos vacantes con esos filtros</h3>
            <p>Prueba con otra palabra o revisa todas las oportunidades disponibles.</p>
            <button type="button" className="btn btn-outline-primary mt-3" onClick={limpiar}>Ver todas las vacantes</button>
          </div>
        ) : (
          <div className="public-empty">
            <h3>Estamos preparando nuevas oportunidades</h3>
            <p>En este momento no tenemos vacantes publicadas. Vuelve pronto para conocer nuevas búsquedas.</p>
          </div>
        )}
      </main>
      <footer className="public-footer">
        <div className="public-footer-brand"><img src={logoAquaSelect} alt="" /><strong>AquaSelect</strong></div>
        <span>Tu información se utiliza solo para fines de selección.</span>
        <Link to="/login">Acceso interno</Link>
      </footer>
    </div>
  );
}

export default PublicVacanciesPage;

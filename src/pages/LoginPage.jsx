import { useState } from "react";
import { Link } from "react-router-dom";
import Campo, { claseControl } from "../components/Campo";
import { validarLogin, esValido } from "../utils/validators";
import { usuarios } from "../data/initialData";
import logoAquaSelect from "../assets/logo-aquaselect.png";

function LoginPage({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});

  function actualizarCredenciales(campo, valor) {
    if (campo === "correo") setCorreo(valor);
    else setPassword(valor);
  }

  function ingresar(event) {
    event.preventDefault();
    const erroresActuales = validarLogin({ correo, password }, usuarios);
    setErrores(erroresActuales);
    if (!esValido(erroresActuales)) return;
    const usuario = usuarios.find((u) => u.correo === correo.trim() && u.password === password);
    onLogin(usuario.nombre, usuario.rol, usuario.correo);
  }

  return (
    <main className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>
      <div className="login-wrapper">
        <section className="login-intro">
          <img className="login-logo" src={logoAquaSelect} alt="Logo AquaSelect" />
          <p className="eyebrow">AQUASELECT · AQUACHILE</p>
          <h1>Gestión de evaluaciones psicolaborales</h1>
          <p>
            Una plataforma para centralizar candidatos, solicitudes, responsables, estados y
            antecedentes básicos del proceso de evaluación.
          </p>
        </section>
        <section className="login-card">
          <div className="login-card-header">
            <img className="login-logo-mobile" src={logoAquaSelect} alt="Logo AquaSelect" />
            <p className="eyebrow">ACCESO AL SISTEMA</p>
            <h2>Iniciar sesión</h2>
            <p>Ingresa tu correo y contraseña para acceder al sistema.</p>
          </div>
          <form onSubmit={ingresar} noValidate>
            <Campo id="correo" label="Correo institucional" className="mb-3" error={errores.correo}>
              <input
                id="correo"
                className={claseControl("form-control form-control-lg", errores.correo)}
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => actualizarCredenciales("correo", e.target.value)}
                placeholder=""
              />
            </Campo>
            <Campo id="password" label="Contraseña" className="mb-4" error={errores.password}>
              <input
                id="password"
                className={claseControl("form-control form-control-lg", errores.password)}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => actualizarCredenciales("password", e.target.value)}
              />
            </Campo>
            <button className="btn btn-primary btn-lg w-100">Ingresar al sistema</button>
          </form>
          <div className="login-divider" role="separator"><span>¿Buscas empleo?</span></div>
          <Link className="login-jobs-panel" to="/empleos">
            <span className="login-jobs-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M3 13h18" /></svg>
            </span>
            <span className="login-jobs-text">
              <strong>Portal de empleos</strong>
              <small>Conoce las vacantes abiertas y postula en minutos</small>
            </span>
            <span className="login-jobs-arrow" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
            </span>
          </Link>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;

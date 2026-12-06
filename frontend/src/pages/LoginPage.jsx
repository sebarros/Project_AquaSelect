import { useState } from "react";
import { Link } from "react-router-dom";
import Campo, { claseControl } from "../components/Campo";

import "./LoginPage.css";

function LoginPage({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  function actualizarCredenciales(campo, valor) {
    if (campo === "correo") setCorreo(valor);
    else setPassword(valor);
  }

  async function ingresar(event) {
    event.preventDefault();
    setErrores({});
    if (!correo.trim() || !password) {
      setErrores({ ...(correo.trim() ? {} : { correo: "Ingresa tu correo." }), ...(!password ? { password: "Ingresa tu contraseña." } : {}) });
      return;
    }
    setCargando(true);
    try { await onLogin(correo.trim(), password); }
    catch (error) { setErrores({ password: error.message || "Correo o contraseña incorrectos." }); }
    finally { setCargando(false); }
  }

  return (
    <main className="login-page login-photo">
      <div className="login-wrapper">
        <section className="login-intro login-entry-motion">

          <h1>Gestión de evaluaciones psicolaborales</h1>
          <p>
            Una plataforma para centralizar candidatos, solicitudes, responsables, estados y
            antecedentes básicos del proceso de evaluación.
          </p>
        </section>
        <section className="login-card login-entry-motion">
          <div className="login-card-header">
            <h2>Iniciar Sesión</h2>
            <p>Accede a tu cuenta para continuar</p>
          </div>
          <form onSubmit={ingresar} noValidate>
            <Campo id="correo" label="Correo institucional" className="login-photo-field login-photo-email" error={errores.correo}>
              <input
                id="correo"
                className={claseControl("form-control form-control-lg", errores.correo)}
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => actualizarCredenciales("correo", e.target.value)}
                placeholder="Correo institucional"
              />
            </Campo>
            <Campo id="password" label="Contraseña" className="login-photo-field login-photo-password" error={errores.password}>
              <input
                id="password"
                className={claseControl("form-control form-control-lg", errores.password)}
                type={mostrarPassword ? "text" : "password"}
                placeholder="Contraseña"
                autoComplete="current-password"
                value={password}
                onChange={(e) => actualizarCredenciales("password", e.target.value)}
              />
              <button type="button" className="login-photo-password-toggle" aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-controls="password" onClick={() => setMostrarPassword((visible) => !visible)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                  {!mostrarPassword && <path d="M3 3l18 18" />}
                </svg>
              </button>
            </Campo>
            <div className="login-photo-options">
              <label className="login-photo-remember"><input type="checkbox" disabled /> <span>Recordarme</span></label>
              <button type="button" className="login-photo-forgot" disabled>¿Olvidaste tu contraseña?</button>
            </div>
            <button className="btn btn-primary btn-lg w-100" disabled={cargando}>{cargando ? "Ingresando..." : "Iniciar Sesión"}</button>
          </form>
          <div className="login-photo-footer"><div className="login-photo-divider" aria-hidden="true"></div><p><Link className="login-photo-employment" to="/empleos">Visita nuestro portal de empleos</Link></p>
          </div>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;

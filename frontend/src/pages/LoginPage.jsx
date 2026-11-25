import { useState } from "react";
import { Link } from "react-router-dom";
import Campo, { claseControl } from "../components/Campo";

import logoAquaSelect from "../assets/logo-aquaselect-docs.png";

function LoginPage({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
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
            <button className="btn btn-primary btn-lg w-100" disabled={cargando}>{cargando ? "Ingresando..." : "Ingresar al sistema"}</button>
            <div className="login-public-link">¿Buscas una oportunidad laboral? <Link to="/empleos">Visita nuestro portal de empleos</Link></div>
          </form>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;

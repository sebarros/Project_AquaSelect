import { useState } from "react";
import { Link } from "react-router-dom";
import Campo, { claseControl } from "../components/Campo";
import { validarLogin, esValido } from "../utils/validators";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";

function LoginPage({ onLogin, aviso = null }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);

  function actualizarCredenciales(campo, valor) {
    if (campo === "correo") setCorreo(valor);
    else setPassword(valor);
  }

  async function ingresar(event) {
    event.preventDefault();
    const erroresActuales = validarLogin({ correo, password });
    setErrores(erroresActuales);
    setErrorServidor("");
    if (!esValido(erroresActuales)) return;
    setEnviando(true);
    const resultado = await onLogin(correo, password);
    setEnviando(false);
    if (resultado.ok) return;
    // 401 = credenciales incorrectas; cualquier otro caso (sin conexión, servidor caído) se muestra aparte.
    if (resultado.status === 401) setErrores({ password: "Correo o contraseña incorrectos." });
    else setErrorServidor(resultado.error);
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
          {aviso && (
            <div className="alert alert-warning" role="status">
              {aviso.texto}
            </div>
          )}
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
            {errorServidor && (
              <div className="alert alert-danger" role="alert">
                {errorServidor}
              </div>
            )}
            <button className="btn btn-primary btn-lg w-100" disabled={enviando}>
              {enviando ? "Ingresando..." : "Ingresar al sistema"}
            </button>
            <div className="login-public-link">¿Buscas una oportunidad laboral? <Link to="/empleos">Visita nuestro portal de empleos</Link></div>
          </form>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;

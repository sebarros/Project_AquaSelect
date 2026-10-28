import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import { validarLogin, esValido } from "../utils/validators";
import { usuarios } from "../data/initialData";

function LoginPage({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [enviado, setEnviado] = useState(false);
  const errores = enviado ? validarLogin({ correo, password }, usuarios) : {};

  function ingresar(event) {
    event.preventDefault();
    setEnviado(true);
    const erroresActuales = validarLogin({ correo, password }, usuarios);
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
          <div className="brand-mark brand-mark-large">AS</div>
          <p className="eyebrow">AQUASELECT · AQUACHILE</p>
          <h1>Gestión de evaluaciones psicolaborales</h1>
          <p>
            Una plataforma para centralizar candidatos, solicitudes, responsables, estados y
            antecedentes básicos del proceso de evaluación.
          </p>
        </section>
        <section className="login-card">
          <div className="login-card-header">
            <p className="eyebrow">ACCESO AL SISTEMA</p>
            <h2>Iniciar sesión</h2>
            <p>Ingresa tu correo y contraseña. El sistema identifica automáticamente tu rol.</p>
          </div>
          <form onSubmit={ingresar} noValidate>
            <Campo id="correo" label="Correo institucional" className="mb-3" error={errores.correo}>
              <input
                id="correo"
                className={claseControl("form-control form-control-lg", errores.correo)}
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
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
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
              />
            </Campo>
            <button className="btn btn-primary btn-lg w-100">Ingresar al sistema</button>
          </form>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;

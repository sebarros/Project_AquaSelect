import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import { validarLogin, esValido } from "../utils/validators";
import { usuarios } from "../data/initialData";
import { ANALISTA, EVALUADOR } from "../data/roles";

const descripciones = {
  [ANALISTA]: "Gestiona candidatos y crea solicitudes.",
  [EVALUADOR]: "Revisa solicitudes y registra evaluaciones."
};
const perfiles = usuarios.map((u) => ({ ...u, descripcion: descripciones[u.rol] }));

function LoginPage({ onLogin }) {
  const [perfil, setPerfil] = useState(perfiles[0].nombre);
  const [password, setPassword] = useState("");
  const [enviado, setEnviado] = useState(false);
  const usuario = perfiles.find((item) => item.nombre === perfil);
  const errores = enviado ? validarLogin({ password }) : {};

  function ingresar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!esValido(validarLogin({ password }))) return;
    onLogin(usuario.nombre, usuario.rol);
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
            Una plataforma para centralizar candidatos, solicitudes, responsables,
            estados y antecedentes básicos del proceso de evaluación.
          </p>
          <div className="login-flow">
            <span>Candidato</span><b>→</b><span>Solicitud</span><b>→</b><span>Evaluación</span>
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-header">
            <p className="eyebrow">ACCESO AL SISTEMA</p>
            <h2>Iniciar sesión</h2>
            <p>Selecciona un perfil para ingresar al sistema.</p>
          </div>

          <form onSubmit={ingresar} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="perfil">Perfil de acceso</label>
              <select id="perfil" className="form-select form-select-lg" value={perfil} onChange={(e) => setPerfil(e.target.value)}>
                {perfiles.map((item) => <option key={item.nombre} value={item.nombre}>{item.nombre} · {item.rol}</option>)}
              </select>
            </div>

            <div className="selected-profile mb-3">
              <div className="profile-dot">{usuario.nombre.charAt(0)}</div>
              <div>
                <strong>{usuario.nombre}</strong>
                <small>{usuario.descripcion}</small>
              </div>
            </div>

            <Campo id="password" label="Contraseña" className="mb-4" error={errores.password}>
              <input id="password" className={claseControl("form-control form-control-lg", errores.password)} type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Campo>

            <button className="btn btn-primary btn-lg w-100">Ingresar al sistema</button>
          </form>

          <div className="login-note">Reclutamiento y selección · Evaluaciones · Gestión de talento</div>
        </section>
      </div>
    </main>
  );
}
export default LoginPage;
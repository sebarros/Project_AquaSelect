import { useState } from "react";

const perfiles = [
  { nombre: "Ana Torres", rol: "Analista de Reclutamiento", descripcion: "Gestiona candidatos y crea solicitudes." },
  { nombre: "Carlos Muñoz", rol: "Profesional Evaluador", descripcion: "Revisa solicitudes y registra evaluaciones." },
  { nombre: "Daniela Rojas", rol: "Administrador académico", descripcion: "Gestiona datos y usuarios de prueba." },
  { nombre: "Felipe Soto", rol: "Jefatura / Contraparte", descripcion: "Consulta indicadores y avance general." }
];

function LoginPage({ onLogin }) {
  const [perfil, setPerfil] = useState(perfiles[0].rol);
  const [password, setPassword] = useState("1234");
  const usuario = perfiles.find((item) => item.rol === perfil);

  function ingresar(event) {
    event.preventDefault();
    onLogin(usuario.nombre, usuario.rol);
  }

  return (
    <main className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>

      <div className="login-wrapper">
        <section className="login-intro">
          <div className="brand-mark brand-mark-large">AS</div>
          <p className="eyebrow">MVP · AQUACHILE</p>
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
            <p className="eyebrow">ACCESO DE DEMOSTRACIÓN</p>
            <h2>Iniciar sesión</h2>
            <p>Selecciona un perfil ficticio para probar los permisos del MVP.</p>
          </div>

          <form onSubmit={ingresar}>
            <div className="mb-3">
              <label className="form-label">Perfil de acceso</label>
              <select className="form-select form-select-lg" value={perfil} onChange={(e) => setPerfil(e.target.value)}>
                {perfiles.map((item) => <option key={item.rol} value={item.rol}>{item.rol}</option>)}
              </select>
            </div>

            <div className="selected-profile mb-3">
              <div className="profile-dot">{usuario.nombre.charAt(0)}</div>
              <div>
                <strong>{usuario.nombre}</strong>
                <small>{usuario.descripcion}</small>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label">Contraseña de demostración</label>
              <input className="form-control form-control-lg" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <small className="form-hint">Usa 1234 para la demostración.</small>
            </div>

            <button className="btn btn-primary btn-lg w-100">Ingresar al sistema</button>
          </form>

          <div className="login-note">Datos ficticios · Uso académico · Sin información real de candidatos</div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;

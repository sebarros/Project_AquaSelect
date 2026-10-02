function AdminPage({ usuarios, candidatos, solicitudes }) {
  const catalogos = [
    { titulo: "Familias de cargo", datos: ["Tecnología", "Operaciones", "Administración"] },
    { titulo: "Estados del proceso", datos: ["Pendiente", "En proceso", "Finalizada"] }
  ];

  return <div className="container page-container">
    <div className="page-header"><div><p className="eyebrow">ADMINISTRACIÓN ACADÉMICA</p><h1>Configuración del MVP</h1><p>Usuarios ficticios, catálogos y datos disponibles para la demostración.</p></div></div>
    <div className="row g-4">
      <div className="col-lg-7"><div className="content-card h-100"><div className="card-heading"><div><p className="eyebrow mb-1">USUARIOS</p><h2>Perfiles de prueba</h2></div></div><div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><th>Usuario</th><th>Rol</th><th>Acceso</th></tr></thead><tbody>{usuarios.map((u) => <tr key={u.rol}><td><strong>{u.nombre}</strong></td><td>{u.rol}</td><td><span className="access-pill">Demo</span></td></tr>)}</tbody></table></div></div></div>
      <div className="col-lg-5"><div className="content-card h-100"><div className="card-heading"><div><p className="eyebrow mb-1">DATOS</p><h2>Resumen</h2></div></div><div className="admin-summary"><div><span>Candidatos</span><strong>{candidatos.length}</strong></div><div><span>Solicitudes</span><strong>{solicitudes.length}</strong></div><div><span>Datos</span><strong>Ficticios</strong></div></div></div></div>
      {catalogos.map((catalogo) => <div className="col-md-6" key={catalogo.titulo}><div className="content-card h-100"><div className="card-heading"><div><p className="eyebrow mb-1">CATÁLOGO</p><h2>{catalogo.titulo}</h2></div></div><div className="tag-list">{catalogo.datos.map((dato) => <span key={dato}>{dato}</span>)}</div></div></div>)}
    </div>
  </div>;
}

export default AdminPage;

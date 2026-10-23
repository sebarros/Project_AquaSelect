// Mensaje de retroalimentación tras una acción (indica si la operación es simulada).
function Aviso({ aviso, onCerrar }) {
  if (!aviso) return null;
  return (
    <div className="aviso-flotante">
      <div className="container pt-3">
        <div className={`alert alert-${aviso.tipo} alert-dismissible mb-0`} role="status">
          {aviso.texto}
          <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={onCerrar}></button>
        </div>
      </div>
    </div>
  );
}

export default Aviso;

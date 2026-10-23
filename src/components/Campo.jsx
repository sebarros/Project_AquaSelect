// Campo de formulario reutilizable: label + control + mensaje de error accesible.
function Campo({ id, label, error, className = "col-md-6", children }) {
  return (
    <div className={className}>
      <label className="form-label" htmlFor={id}>{label}</label>
      {children}
      {error && <div className="invalid-feedback d-block" id={`${id}-error`} role="alert">{error}</div>}
    </div>
  );
}

export const claseControl = (base, error) => `${base}${error ? " is-invalid" : ""}`;

export default Campo;

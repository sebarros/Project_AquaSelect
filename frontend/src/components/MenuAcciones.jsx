import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

function MenuAcciones({ etiqueta, acciones }) {
  const [abierto, setAbierto] = useState(false);
  const [pos, setPos] = useState({});
  const raiz = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const cerrar = () => setAbierto(false);
    const clicFuera = (e) => {
      if (!raiz.current?.contains(e.target)) cerrar();
    };
    const tecla = (e) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("mousedown", clicFuera);
    document.addEventListener("keydown", tecla);
    window.addEventListener("scroll", cerrar, true);
    window.addEventListener("resize", cerrar);
    return () => {
      document.removeEventListener("mousedown", clicFuera);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("scroll", cerrar, true);
      window.removeEventListener("resize", cerrar);
    };
  }, [abierto]);

  function alternar() {
    if (!abierto) {
      const r = raiz.current.getBoundingClientRect();
      const alto = acciones.length * 40 + 16;
      const abreArriba = r.bottom + alto > window.innerHeight;
      setPos({
        right: Math.max(8, window.innerWidth - r.right),
        ...(abreArriba ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 })
      });
    }
    setAbierto(!abierto);
  }

  return (
    <div className="menu-acciones" ref={raiz}>
      <button
        type="button"
        className="btn btn-sm btn-light border menu-acciones-boton"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={alternar}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="3" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="8" cy="13" r="1.5" />
        </svg>
      </button>
      {abierto && (
        <div className="menu-acciones-lista" role="menu" style={pos}>
          {acciones.map((accion) =>
            accion.to ? (
              <Link
                key={accion.label}
                role="menuitem"
                className="menu-acciones-item"
                to={accion.to}
                onClick={() => setAbierto(false)}
              >
                {accion.label}
              </Link>
            ) : (
              <button
                key={accion.label}
                type="button"
                role="menuitem"
                data-icono={accion.icono}
                className={`menu-acciones-item${accion.peligro ? " peligro" : ""}`}
                onClick={() => {
                  setAbierto(false);
                  accion.onClick();
                }}
              >
                {accion.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default MenuAcciones;

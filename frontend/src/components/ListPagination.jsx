import { useEffect, useState } from "react";

export function usePagination(lista, porPagina) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  useEffect(() => {
    setPagina(actual => Math.min(actual, totalPaginas));
  }, [totalPaginas]);
  return { paginaActual, totalPaginas, inicio, porPagina, total: lista.length,
    visibles: lista.slice(inicio, inicio + porPagina), setPagina };
}

export default function ListPagination({ nombre, pagination }) {
  const { paginaActual, totalPaginas, inicio, porPagina, total, setPagina } = pagination;
  const paginas = totalPaginas <= 5
    ? Array.from({ length: totalPaginas }, (_, i) => i + 1)
    : [...new Set([1, ...(paginaActual <= 3 ? [2, 3] : paginaActual >= totalPaginas - 2 ? [totalPaginas - 2, totalPaginas - 1] : [paginaActual - 1, paginaActual, paginaActual + 1]), totalPaginas])];
  return <div className="requests-footer list-pagination-footer">
    <span aria-live="polite">Mostrando {total ? inicio + 1 : 0}–{Math.min(inicio + porPagina, total)} de {total} {nombre}</span>
          <nav className="requests-pagination" aria-label={`Paginación de ${nombre}`}>
            <button type="button" aria-label="Primera página" disabled={paginaActual === 1} onClick={() => setPagina(1)}>|‹</button>
            <button type="button" aria-label="Página anterior" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>‹</button>
            <div className="requests-page-numbers">
              {paginas.map((numero, i) => (
                <span className="requests-page-item" key={numero}>
                  {i > 0 && numero - paginas[i - 1] > 1 && <span className="requests-page-gap" aria-hidden="true">…</span>}
                  <button type="button" aria-label={`Página ${numero}`} aria-current={numero === paginaActual ? "page" : undefined} disabled={!total} onClick={() => setPagina(numero)}>{numero}</button>
                </span>
              ))}
            </div>
            <button type="button" aria-label="Página siguiente" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>›</button>
            <button type="button" aria-label="Última página" disabled={paginaActual === totalPaginas} onClick={() => setPagina(totalPaginas)}>›|</button>
          </nav>
  </div>;
}

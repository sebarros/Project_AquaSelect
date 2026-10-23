import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import RequestsPage from "./RequestsPage";
import { initialRequests } from "../data/initialData";

const analista = { nombre: "Ana Torres", rol: "Analista de Reclutamiento" };
const jefatura = { nombre: "Felipe Soto", rol: "Jefatura / Contraparte" };

function renderPagina(props) {
  return render(<MemoryRouter><RequestsPage solicitudes={initialRequests} usuario={analista} {...props} /></MemoryRouter>);
}
const filasDatos = () => screen.getAllByRole("row").slice(1);

describe("RequestsPage", () => {
  it("lista todas las solicitudes con .map()", () => {
    renderPagina();
    expect(filasDatos()).toHaveLength(4);
  });

  it("filtra por estado al cambiar el select", async () => {
    renderPagina();
    await userEvent.selectOptions(screen.getByLabelText("Filtrar por estado"), "Finalizada");
    expect(filasDatos()).toHaveLength(1);
    expect(within(filasDatos()[0]).getByText("Camila Fuentes")).toBeInTheDocument();
  });

  it("busca por nombre de candidato", async () => {
    renderPagina();
    await userEvent.type(screen.getByLabelText("Buscar solicitud"), "tomás");
    expect(filasDatos()).toHaveLength(1);
  });

  it("muestra mensaje vacío y 'Limpiar' restaura la lista", async () => {
    renderPagina();
    await userEvent.type(screen.getByLabelText("Buscar solicitud"), "zzzz");
    expect(screen.getByText(/No se encontraron solicitudes/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(filasDatos()).toHaveLength(4);
  });

  it("renderizado condicional: el analista ve 'Crear solicitud' y la jefatura no", () => {
    const { unmount } = renderPagina();
    expect(screen.getByRole("link", { name: "+ Crear solicitud" })).toHaveAttribute("href", "/solicitudes/nueva");
    unmount();
    renderPagina({ usuario: jefatura });
    expect(screen.queryByRole("link", { name: "+ Crear solicitud" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Consultar" })).toHaveLength(4);
  });
});

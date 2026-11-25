import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import RequestsPage from "./RequestsPage";
import { initialRequests } from "../data/initialData";

const analista = { nombre: "Ana Torres", rol: "Analista de Reclutamiento" };
const evaluador = { nombre: "Carlos Muñoz", rol: "Profesional Evaluador" };

function renderPagina(props) {
  return render(
    <MemoryRouter>
      <RequestsPage solicitudes={initialRequests} usuario={analista} {...props} />
    </MemoryRouter>
  );
}
const filasDatos = () => screen.getAllByRole("row").slice(1);

describe("RequestsPage · filtros", () => {
  it("lista todas las solicitudes con .map()", () => {
    renderPagina();
    expect(filasDatos()).toHaveLength(12);
  });

  it("cada filtro tiene un título que indica qué hace", () => {
    renderPagina();
    expect(screen.getByLabelText("Búsqueda (candidato o cargo)")).toBeInTheDocument();
    expect(screen.getByLabelText("Estado de la solicitud")).toBeInTheDocument();
    expect(screen.getByLabelText("Evaluador responsable")).toBeInTheDocument();
    expect(screen.queryByText("Fecha de solicitud")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Fecha inicio")).toBeInTheDocument();
    expect(screen.getByLabelText("Fecha fin")).toBeInTheDocument();
  });

  it("filtra por estado", async () => {
    renderPagina();
    await userEvent.selectOptions(screen.getByLabelText("Estado de la solicitud"), "Finalizada");
    expect(filasDatos()).toHaveLength(3);
    expect(within(filasDatos()[0]).getByText("Camila Fuentes")).toBeInTheDocument();
  });

  it("filtra por rango de fechas en un mismo apartado (inicio y fin)", () => {
    renderPagina();
    fireEvent.change(screen.getByLabelText("Fecha inicio"), { target: { value: "2026-09-25" } });
    fireEvent.change(screen.getByLabelText("Fecha fin"), { target: { value: "2026-09-29" } });
    expect(filasDatos()).toHaveLength(2);
  });

  it("la fecha de fin no permite elegir antes de la de inicio", () => {
    renderPagina();
    fireEvent.change(screen.getByLabelText("Fecha inicio"), { target: { value: "2026-09-25" } });
    expect(screen.getByLabelText("Fecha fin")).toHaveAttribute("min", "2026-09-25");
  });

  it("busca por nombre y 'Limpiar' restaura la lista", async () => {
    renderPagina();
    await userEvent.type(screen.getByLabelText("Búsqueda (candidato o cargo)"), "zzzz");
    expect(screen.getByText(/No se encontraron solicitudes/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(filasDatos()).toHaveLength(12);
  });

  it("el responsable ofrece a los 3 evaluadores", () => {
    renderPagina();
    const opciones = within(screen.getByLabelText("Evaluador responsable"))
      .getAllByRole("option")
      .map((o) => o.textContent);
    expect(opciones).toEqual(
      expect.arrayContaining(["Carlos Muñoz", "Patricia Vega", "Rodrigo Núñez"])
    );
  });
});

describe("RequestsPage · menú de acciones (3 puntitos)", () => {
  it("no muestra botón 'Ver detalle'; cada fila tiene su menú", () => {
    renderPagina();
    expect(screen.queryByText("Ver detalle")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Acciones de la solicitud/ })).toHaveLength(12);
  });

  it("el analista ve Editar y Eliminar al abrir el menú", async () => {
    renderPagina();
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la solicitud 001" }));
    expect(screen.getByRole("menuitem", { name: "Editar" })).toHaveAttribute(
      "href",
      "/solicitudes/1/editar"
    );
    expect(screen.getByRole("menuitem", { name: "Eliminar" })).toBeInTheDocument();
  });

  it("el menú se cierra con Escape", async () => {
    renderPagina();
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la solicitud 001" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("Eliminar pide confirmación y solo elimina al confirmar", async () => {
    const onEliminar = vi.fn();
    renderPagina({ onEliminar });
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la solicitud 002" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    expect(screen.getByRole("dialog")).toHaveTextContent(/Martín Rojas/);

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onEliminar).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Acciones de la solicitud 002" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    await userEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" })
    );
    expect(onEliminar).toHaveBeenCalledWith(2);
  });

  it("el evaluador no ve Editar ni Eliminar: registra o consulta la evaluación", async () => {
    renderPagina({ usuario: evaluador, soloAsignadas: true });
    expect(screen.queryByRole("link", { name: "+ Crear solicitud" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Eliminar" })).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /Registrar evaluación|Evaluación registrada/ })
    ).toHaveLength(4);
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la solicitud 001" }));
    expect(screen.getByRole("menuitem", { name: "Consultar" })).toHaveAttribute(
      "href",
      "/mis-solicitudes/1/consultar"
    );
    expect(
      screen.queryByRole("menuitem", { name: "Registrar evaluación" })
    ).not.toBeInTheDocument();
  });
});

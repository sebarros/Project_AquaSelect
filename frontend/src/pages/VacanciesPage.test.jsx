import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import VacanciesPage from "./VacanciesPage";

const base = {
  area: "Tecnología", ubicacion: "Santiago, Chile", modalidad: "Híbrida", jornada: "Jornada completa",
  tipoContrato: "Indefinido", salario: "A convenir", descripcion: "Descripción", cupos: 2,
  responsabilidades: ["Una"], requisitos: ["Dos"], beneficios: [], postulaciones: 0
};
const vacantes = [
  { ...base, id: 1, titulo: "Analista de Datos", estado: "Publicada" },
  { ...base, id: 2, titulo: "Soporte TI", estado: "Borrador", cupos: 1, area: "Operaciones" },
  { ...base, id: 3, titulo: "Contador", estado: "Cerrada" }
];

const mostrar = (props = {}) => {
  const onSave = vi.fn();
  const onDelete = vi.fn();
  render(<VacanciesPage vacantes={vacantes} onSave={onSave} onDelete={onDelete} {...props} />);
  return { onSave, onDelete };
};
const fila = (texto) => screen.getByText(texto).closest("tr");

describe("Administración de vacantes", () => {
  it("muestra los totales, los cupos y el estado de cada oferta", () => {
    mostrar();
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("3");
    expect(within(fila("Analista de Datos")).getByText("2")).toBeInTheDocument();
    expect(within(fila("Soporte TI")).getByText("Borrador")).toBeInTheDocument();
  });

  it("filtra por texto y por estado", async () => {
    mostrar();
    await userEvent.type(screen.getByPlaceholderText(/Buscar por cargo/), "soporte");
    expect(screen.queryByText("Analista de Datos")).not.toBeInTheDocument();
    expect(screen.getByText("Soporte TI")).toBeInTheDocument();
    await userEvent.clear(screen.getByPlaceholderText(/Buscar por cargo/));
    await userEvent.selectOptions(screen.getByDisplayValue("Todas"), "Cerrada");
    expect(screen.getByText("Contador")).toBeInTheDocument();
    expect(screen.queryByText("Soporte TI")).not.toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText(/Buscar por cargo/), "zzz");
    expect(screen.getByText(/No hay vacantes que coincidan/)).toBeInTheDocument();
  });

  it("publica y despublica con un clic, y no permite hacerlo en las cerradas", async () => {
    const { onSave } = mostrar();
    await userEvent.click(within(fila("Analista de Datos")).getByRole("button", { name: "Despublicar" }));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ id: 1, estado: "Borrador" }));
    await userEvent.click(within(fila("Soporte TI")).getByRole("button", { name: "Publicar" }));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ id: 2, estado: "Publicada" }));
    expect(within(fila("Contador")).queryByRole("button", { name: /Publicar|Despublicar/ })).not.toBeInTheDocument();
  });

  it("crea una vacante con cupos y arreglos de responsabilidades, requisitos y beneficios", async () => {
    const { onSave } = mostrar();
    await userEvent.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await userEvent.type(screen.getByLabelText("Nombre del cargo *"), "Analista Nuevo");
    await userEvent.selectOptions(screen.getByLabelText("Área o familia *"), "Tecnología");
    await userEvent.type(screen.getByLabelText("Ubicación *"), "Remoto");
    await userEvent.clear(screen.getByLabelText("Cupos *"));
    await userEvent.type(screen.getByLabelText("Cupos *"), "4");
    await userEvent.type(screen.getByLabelText("Descripción del cargo *"), "Hace análisis.");
    await userEvent.type(screen.getByLabelText("Requisitos *"), "SQL{enter}Excel");
    await userEvent.type(screen.getByLabelText("Beneficios"), "Seguro");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      titulo: "Analista Nuevo", cupos: 4, estado: "Borrador", requisitos: ["SQL", "Excel"], beneficios: ["Seguro"]
    }));
    expect(screen.queryByRole("heading", { name: "Crear vacante" })).not.toBeInTheDocument();
  });

  it("rechaza cupos menores a 1 sin guardar", async () => {
    const { onSave } = mostrar();
    await userEvent.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await userEvent.type(screen.getByLabelText("Nombre del cargo *"), "Cargo");
    await userEvent.selectOptions(screen.getByLabelText("Área o familia *"), "Tecnología");
    await userEvent.type(screen.getByLabelText("Ubicación *"), "Remoto");
    await userEvent.type(screen.getByLabelText("Descripción del cargo *"), "Desc");
    await userEvent.type(screen.getByLabelText("Requisitos *"), "SQL");
    await userEvent.clear(screen.getByLabelText("Cupos *"));
    await userEvent.type(screen.getByLabelText("Cupos *"), "0");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));
    // El navegador bloquea el envío con su validación nativa (min="1") y marca el campo.
    expect(screen.getByLabelText("Cupos *")).toBeInvalid();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("edita una vacante existente con sus datos cargados", async () => {
    const { onSave } = mostrar();
    await userEvent.click(within(fila("Analista de Datos")).getByRole("button", { name: "Editar" }));
    expect(screen.getByRole("heading", { name: "Editar vacante" })).toBeInTheDocument();
    expect(screen.getByLabelText("Cupos *")).toHaveValue(2);
    await userEvent.clear(screen.getByLabelText("Cupos *"));
    await userEvent.type(screen.getByLabelText("Cupos *"), "5");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 1, cupos: 5, titulo: "Analista de Datos" }));
  });

  it("elimina solo después de confirmar", async () => {
    const { onDelete } = mostrar();
    await userEvent.click(within(fila("Soporte TI")).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(within(fila("Soporte TI")).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar vacante" }));
    expect(onDelete).toHaveBeenCalledWith(2);
  });
});

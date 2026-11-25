import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import VacanciesPage from "./VacanciesPage";

const vacantes = [
  {
    id: 1, titulo: "Analista Contable", area: "Finanzas", ubicacion: "Puerto Montt", modalidad: "Presencial",
    jornada: "Jornada completa", tipoContrato: "Indefinido", salario: "A convenir", cupos: 2, postulaciones: 3,
    descripcion: "Contabilidad general", responsabilidades: ["Conciliar cuentas", "Emitir reportes"],
    requisitos: ["Título de contador"], beneficios: ["Seguro complementario"], estado: "Publicada"
  },
  {
    id: 2, titulo: "Ingeniero de Soporte TI", area: "Tecnología", ubicacion: "Santiago", modalidad: "Remota",
    jornada: "Jornada completa", tipoContrato: "Plazo fijo", salario: "", cupos: 1,
    descripcion: "Soporte", responsabilidades: [], requisitos: ["Redes"], beneficios: [], estado: "Borrador"
  },
  {
    id: 3, titulo: "Jefe de Planta", area: "Operaciones", ubicacion: "Calbuco", modalidad: "Presencial",
    jornada: "Jornada completa", tipoContrato: "Indefinido", salario: "", cupos: 1,
    descripcion: "Planta", responsabilidades: [], requisitos: ["Experiencia"], beneficios: [], estado: "Cerrada"
  }
];

function montar(props = {}) {
  const onSave = vi.fn();
  const onDelete = vi.fn();
  render(<VacanciesPage vacantes={vacantes} onSave={onSave} onDelete={onDelete} {...props} />);
  return { onSave, onDelete, user: userEvent.setup() };
}

const filaDe = (titulo) => screen.getByText(titulo).closest("tr");

describe("VacanciesPage: listado", () => {
  it("muestra los totales por estado", () => {
    montar();
    const stats = document.querySelector(".vacancy-stats");
    expect(within(stats).getByText("Total").nextSibling).toHaveTextContent("3");
    expect(within(stats).getByText("Publicadas").nextSibling).toHaveTextContent("1");
    expect(within(stats).getByText("Borradores").nextSibling).toHaveTextContent("1");
    expect(within(stats).getByText("Cerradas").nextSibling).toHaveTextContent("1");
  });

  it("filtra por texto y muestra el estado vacío cuando no hay coincidencias", async () => {
    const { user } = montar();
    const buscador = screen.getByPlaceholderText("Buscar por cargo, área o ubicación");
    await user.type(buscador, "calbuco");
    expect(screen.getByText("Jefe de Planta")).toBeInTheDocument();
    expect(screen.queryByText("Analista Contable")).not.toBeInTheDocument();

    await user.clear(buscador);
    await user.type(buscador, "zzz");
    expect(screen.getByText("No hay vacantes que coincidan con la búsqueda.")).toBeInTheDocument();
  });

  it("filtra por estado", async () => {
    const { user } = montar();
    await user.selectOptions(screen.getByDisplayValue("Todas"), "Borrador");
    expect(screen.getByText("Ingeniero de Soporte TI")).toBeInTheDocument();
    expect(screen.queryByText("Analista Contable")).not.toBeInTheDocument();
  });

  it("publica, despublica y no permite cambiar el estado de una vacante cerrada", async () => {
    const { user, onSave } = montar();

    await user.click(within(filaDe("Analista Contable")).getByRole("button", { name: "Despublicar" }));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ id: 1, estado: "Borrador" }));

    await user.click(within(filaDe("Ingeniero de Soporte TI")).getByRole("button", { name: "Publicar" }));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ id: 2, estado: "Publicada" }));

    const filaCerrada = filaDe("Jefe de Planta");
    expect(within(filaCerrada).queryByRole("button", { name: /publicar/i })).not.toBeInTheDocument();
  });

  it("muestra cupos y postulaciones con valores por defecto", () => {
    montar();
    const celdas = within(filaDe("Ingeniero de Soporte TI")).getAllByRole("cell");
    expect(celdas[4]).toHaveTextContent("1");
    expect(celdas[5]).toHaveTextContent("0");
  });
});

describe("VacanciesPage: crear y editar", () => {
  it("valida campos obligatorios compuestos solo por espacios", async () => {
    const { user, onSave } = montar();
    await user.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await user.type(screen.getByLabelText(/Nombre del cargo/), "   ");
    await user.selectOptions(screen.getByLabelText(/Área o familia/), "Tecnología");
    await user.type(screen.getByLabelText(/Ubicación/), "   ");
    await user.type(screen.getByLabelText(/Descripción del cargo/), "   ");
    await user.type(screen.getByLabelText(/Requisitos/), "   ");
    await user.click(screen.getByRole("button", { name: "Guardar vacante" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Completa los campos obligatorios: nombre del cargo, ubicación, descripción, requisitos."
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("crea una vacante normalizando textos y listas", async () => {
    const { user, onSave } = montar();
    await user.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    expect(screen.getByRole("heading", { name: "Crear vacante" })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nombre del cargo/), "  Analista de Datos  ");
    await user.selectOptions(screen.getByLabelText(/Área o familia/), "Tecnología");
    await user.type(screen.getByLabelText(/Ubicación/), " Puerto Varas ");
    await user.selectOptions(screen.getByLabelText("Modalidad"), "Remota");
    await user.selectOptions(screen.getByLabelText("Jornada"), "Part-time");
    await user.clear(screen.getByLabelText("Tipo de contrato"));
    await user.type(screen.getByLabelText("Tipo de contrato"), "Plazo fijo");
    await user.type(screen.getByLabelText("Renta / salario"), "$1.500.000");
    await user.clear(screen.getByLabelText(/Cupos disponibles/));
    await user.type(screen.getByLabelText(/Cupos disponibles/), "3");
    await user.selectOptions(screen.getByLabelText("Estado"), "Publicada");
    await user.type(screen.getByLabelText(/Descripción del cargo/), " Analiza datos ");
    await user.type(screen.getByLabelText("Responsabilidades"), "Limpiar datos{Enter}Armar reportes");
    await user.type(screen.getByLabelText(/Requisitos/), "SQL{Enter}Python");
    await user.type(screen.getByLabelText("Beneficios"), "Bono anual");
    await user.click(screen.getByRole("button", { name: "Guardar vacante" }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      titulo: "Analista de Datos",
      area: "Tecnología",
      ubicacion: "Puerto Varas",
      modalidad: "Remota",
      jornada: "Part-time",
      tipoContrato: "Plazo fijo",
      salario: "$1.500.000",
      cupos: 3,
      estado: "Publicada",
      descripcion: "Analiza datos",
      responsabilidades: ["Limpiar datos", "Armar reportes"],
      requisitos: ["SQL", "Python"],
      beneficios: ["Bono anual"]
    }));
    // Tras guardar, el editor se cierra.
    expect(screen.queryByRole("heading", { name: "Crear vacante" })).not.toBeInTheDocument();
  });

  it("edita una vacante existente con sus listas convertidas a texto", async () => {
    const { user, onSave } = montar();
    await user.click(within(filaDe("Analista Contable")).getByRole("button", { name: "Editar" }));

    expect(screen.getByRole("heading", { name: "Editar vacante" })).toBeInTheDocument();
    expect(screen.getByLabelText("Responsabilidades")).toHaveValue("Conciliar cuentas\nEmitir reportes");
    expect(screen.getByLabelText(/Requisitos/)).toHaveValue("Título de contador");

    await user.clear(screen.getByLabelText(/Ubicación/));
    await user.type(screen.getByLabelText(/Ubicación/), "Osorno");
    await user.click(screen.getByRole("button", { name: "Guardar vacante" }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      id: 1,
      ubicacion: "Osorno",
      responsabilidades: ["Conciliar cuentas", "Emitir reportes"]
    }));
  });

  it("permite cerrar y cancelar el editor", async () => {
    const { user } = montar();
    await user.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("heading", { name: "Crear vacante" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("heading", { name: "Crear vacante" })).not.toBeInTheDocument();
  });

  it("limpia el error del formulario al abrir otro editor", async () => {
    const { user } = montar();
    await user.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await user.type(screen.getByLabelText(/Nombre del cargo/), "  ");
    await user.selectOptions(screen.getByLabelText(/Área o familia/), "Tecnología");
    await user.type(screen.getByLabelText(/Ubicación/), "x");
    await user.type(screen.getByLabelText(/Descripción del cargo/), "x");
    await user.type(screen.getByLabelText(/Requisitos/), "x");
    await user.click(screen.getByRole("button", { name: "Guardar vacante" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.click(within(filaDe("Ingeniero de Soporte TI")).getByRole("button", { name: "Editar" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("VacanciesPage: eliminar", () => {
  it("pide confirmación y elimina la vacante", async () => {
    const { user, onDelete } = montar();
    await user.click(within(filaDe("Jefe de Planta")).getByRole("button", { name: "Eliminar" }));
    expect(screen.getByRole("heading", { name: "¿Eliminar vacante?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Eliminar vacante" }));
    expect(onDelete).toHaveBeenCalledWith(3);
    expect(screen.queryByRole("heading", { name: "¿Eliminar vacante?" })).not.toBeInTheDocument();
  });

  it("permite cancelar la eliminación", async () => {
    const { user, onDelete } = montar();
    await user.click(within(filaDe("Jefe de Planta")).getByRole("button", { name: "Eliminar" }));
    await user.click(within(document.querySelector(".modal-confirmacion")).getByRole("button", { name: "Cancelar" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "¿Eliminar vacante?" })).not.toBeInTheDocument();
  });
});

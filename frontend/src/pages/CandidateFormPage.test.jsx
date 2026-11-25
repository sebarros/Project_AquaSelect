import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CandidateFormPage from "./CandidateFormPage";

describe("CandidateFormPage", () => {
  it("muestra errores y NO guarda si el formulario está vacío", async () => {
    const onSave = vi.fn();
    render(<CandidateFormPage candidato={null} onSave={onSave} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El correo es obligatorio.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre completo")).toHaveClass("is-invalid");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("muestra error específico por correo inválido", async () => {
    render(<CandidateFormPage candidato={null} onSave={() => {}} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Correo"), "no-es-correo");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(screen.getByText(/correo válido/i)).toBeInTheDocument();
  });

  it("llama a onSave con los datos cuando todo es válido", async () => {
    const onSave = vi.fn();
    render(<CandidateFormPage candidato={null} onSave={onSave} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ana Prueba");
    await userEvent.type(screen.getByLabelText("Correo"), "ana@demo.cl");
    await userEvent.type(screen.getByLabelText("Teléfono"), "+56 9 5555 1234");
    await userEvent.selectOptions(
      screen.getByLabelText("Cargo al que postula"),
      "Analista de Datos"
    );
    await userEvent.selectOptions(screen.getByLabelText("Familia de cargo"), "Tecnología");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: "Ana Prueba", correo: "ana@demo.cl" })
    );
  });

  it("en modo edición precarga los datos del candidato", () => {
    const candidato = {
      id: 1,
      nombre: "Valentina Soto",
      correo: "v@demo.cl",
      telefono: "+56 9 5555 1001",
      cargo: "Analista",
      familia: "Tecnología"
    };
    render(<CandidateFormPage candidato={candidato} onSave={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole("heading", { name: "Editar candidato" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Valentina Soto");
  });
});

describe("CandidateFormPage · evaluador asignado", () => {
  const candidato = {
    id: 1,
    nombre: "Valentina Soto",
    correo: "v@demo.cl",
    telefono: "+56 9 5555 1001",
    cargo: "Analista",
    familia: "Tecnología"
  };
  const evaluadores = ["Carlos Muñoz", "Patricia Vega", "Rodrigo Núñez"];

  it("al editar permite cambiar el evaluador y lo envía en onSave", async () => {
    const onSave = vi.fn();
    render(
      <CandidateFormPage
        candidato={candidato}
        evaluadores={evaluadores}
        evaluadorActual="Carlos Muñoz"
        onSave={onSave}
        onCancel={() => {}}
      />
    );
    await userEvent.selectOptions(screen.getByLabelText("Evaluador asignado"), "Patricia Vega");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, evaluador: "Patricia Vega" })
    );
  });

  it("si el candidato no tiene solicitud activa, el campo queda deshabilitado", () => {
    render(
      <CandidateFormPage
        candidato={candidato}
        evaluadores={evaluadores}
        evaluadorActual=""
        onSave={() => {}}
        onCancel={() => {}}
      />
    );
    expect(screen.getByLabelText("Evaluador asignado")).toBeDisabled();
  });

  it("al registrar un candidato nuevo no muestra el campo evaluador", () => {
    render(
      <CandidateFormPage
        candidato={null}
        evaluadores={evaluadores}
        onSave={() => {}}
        onCancel={() => {}}
      />
    );
    expect(screen.queryByLabelText("Evaluador asignado")).not.toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../utils/api";
import AsistenteIA from "./AsistenteIA";

const pdf = (nombre = "cv.pdf", tamano) =>
  new File([tamano ? new Uint8Array(tamano) : "%PDF-1.4 contenido"], nombre, { type: "application/pdf" });

const informe = (puntaje) => [
  "## Resumen del perfil",
  "Perfil con experiencia en soporte.",
  "## Puntaje de compatibilidad",
  `**${puntaje}/100**`,
  "## Cumplimiento de requisitos",
  "- `cumple` Redes",
  "- `parcial` Cloud",
  "- `no` Ciberseguridad",
  "- `otra` marca desconocida"
].join("\n");

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("AsistenteIA", () => {
  it("mantiene deshabilitado el botón hasta tener cargo y CV", async () => {
    const user = userEvent.setup();
    render(<AsistenteIA />);
    const boton = screen.getByRole("button", { name: "Analizar con IA" });
    expect(boton).toBeDisabled();

    await user.type(screen.getByLabelText("Cargo y requisitos"), "Analista TI");
    expect(boton).toBeDisabled();
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    expect(boton).toBeEnabled();
  });

  it("precarga el cargo recibido", () => {
    render(<AsistenteIA cargoInicial="Ingeniero de Soporte TI" />);
    expect(screen.getByLabelText("Cargo y requisitos")).toHaveValue("Ingeniero de Soporte TI");
  });

  it("rechaza archivos que no son PDF", async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), new File(["x"], "cv.docx"));
    expect(screen.getByRole("alert")).toHaveTextContent("El CV debe ser un PDF de máximo 5 MB.");
    expect(screen.getByRole("button", { name: "Analizar con IA" })).toBeDisabled();
  });

  it("rechaza PDF de más de 5 MB y limpia el error al elegir uno válido", async () => {
    const user = userEvent.setup();
    render(<AsistenteIA cargoInicial="Analista" />);
    const input = screen.getByLabelText(/CV del candidato/);
    await user.upload(input, pdf("grande.pdf", 5 * 1024 * 1024 + 1));
    expect(screen.getByRole("alert")).toHaveTextContent("máximo 5 MB");

    await user.upload(input, pdf());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analizar con IA" })).toBeEnabled();
  });

  it("analiza el CV, envía el PDF en base64 y muestra el informe", async () => {
    const user = userEvent.setup();
    const analyze = vi.spyOn(api, "analyze").mockResolvedValue({ resultado: informe(85) });
    render(<AsistenteIA cargoInicial="Analista TI con redes" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));

    expect(await screen.findByRole("heading", { name: "Resumen del perfil" })).toBeInTheDocument();
    expect(analyze).toHaveBeenCalledWith({
      cargo: "Analista TI con redes",
      pdf: btoa("%PDF-1.4 contenido")
    });
    expect(screen.getByText("85/100")).toHaveClass("text-success");
    expect(screen.getByText("Cumple")).toBeInTheDocument();
    expect(screen.getByText("Parcial")).toBeInTheDocument();
    expect(screen.getByText("No cumple")).toBeInTheDocument();
    expect(screen.getByText("otra")).toBeInTheDocument();
    expect(screen.getByText(/Generado por IA como apoyo/)).toBeInTheDocument();
  });

  it.each([
    [55, "text-warning"],
    [10, "text-danger"]
  ])("colorea el puntaje %i según el rango", async (puntaje, clase) => {
    const user = userEvent.setup();
    vi.spyOn(api, "analyze").mockResolvedValue({ resultado: informe(puntaje) });
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));
    expect(await screen.findByText(`${puntaje}/100`)).toHaveClass(clase);
  });

  it("no dibuja el medidor si el informe no trae puntaje numérico", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "analyze").mockResolvedValue({ resultado: "## Puntaje\nSin datos suficientes" });
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));
    expect(await screen.findByRole("heading", { name: "Puntaje" })).toBeInTheDocument();
    expect(document.querySelector(".progress")).toBeNull();
  });

  it("tolera una respuesta sin resultado", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "analyze").mockResolvedValue({});
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));
    expect(await screen.findByRole("button", { name: "Analizar con IA" })).toBeEnabled();
    expect(screen.queryByText(/Generado por IA/)).not.toBeInTheDocument();
  });

  it("muestra un error cuando el backend no responde", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "analyze").mockRejectedValue(new Error("fallo"));
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el servidor");
  });

  it("muestra un error cuando no se puede leer el PDF", async () => {
    const user = userEvent.setup();
    const analyze = vi.spyOn(api, "analyze");
    render(<AsistenteIA cargoInicial="Analista" />);
    await user.upload(screen.getByLabelText(/CV del candidato/), pdf());
    vi.stubGlobal("FileReader", class {
      readAsDataURL() { setTimeout(() => this.onerror(), 0); }
    });
    await user.click(screen.getByRole("button", { name: "Analizar con IA" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el servidor");
    expect(analyze).not.toHaveBeenCalled();
  });
});

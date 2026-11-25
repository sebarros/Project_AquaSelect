import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import AppNavbar from "./AppNavbar";
import Aviso from "./Aviso";
import Campo, { claseControl } from "./Campo";
import ConfirmarEliminar from "./ConfirmarEliminar";
import MenuAcciones from "./MenuAcciones";
import PublicFooter from "./PublicFooter";
import PublicHeader from "./PublicHeader";
import AsistenteIA from "./AsistenteIA";

const renderRouter = (element, route = "/") =>
  render(<MemoryRouter initialEntries={[route]}>{element}</MemoryRouter>);

describe("componentes reutilizables", () => {
  it("Campo muestra label, control y error cuando corresponde", () => {
    render(
      <Campo id="correo" label="Correo" error="Correo inválido">
        <input id="correo" />
      </Campo>
    );
    expect(screen.getByLabelText("Correo")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Correo inválido");
    expect(claseControl("form-control", true)).toBe("form-control is-invalid");
    expect(claseControl("form-control", false)).toBe("form-control");
  });

  it("Aviso permite cerrarse y no renderiza cuando no hay aviso", async () => {
    const onCerrar = vi.fn();
    const { rerender } = render(<Aviso aviso={null} onCerrar={onCerrar} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<Aviso aviso={{ tipo: "success", texto: "Guardado" }} onCerrar={onCerrar} />);
    expect(screen.getByRole("status")).toHaveTextContent("Guardado");
    await userEvent.click(screen.getByRole("button", { name: "Cerrar aviso" }));
    expect(onCerrar).toHaveBeenCalledOnce();
  });

  it("ConfirmarEliminar ejecuta confirmar o cancelar", async () => {
    const onConfirmar = vi.fn();
    const onCancelar = vi.fn();
    render(
      <ConfirmarEliminar
        titulo="Eliminar candidato"
        mensaje="¿Confirmas?"
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("¿Confirmas?");
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onCancelar).toHaveBeenCalledOnce();
    expect(onConfirmar).toHaveBeenCalledOnce();
  });

  it("MenuAcciones abre enlaces y se cierra con Escape y clic exterior", async () => {
    const user = userEvent.setup();
    renderRouter(
      <MenuAcciones
        etiqueta="solicitud 001"
        acciones={[
          { label: "Editar", to: "/editar" },
          { label: "Eliminar", onClick: vi.fn() }
        ]}
      />
    );
    await user.click(screen.getByRole("button", { name: /solicitud 001/i }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Editar" })).toHaveAttribute("href", "/editar");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /solicitud 001/i }));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("MenuAcciones ejecuta una acción con onClick", async () => {
    const onClick = vi.fn();
    renderRouter(
      <MenuAcciones etiqueta="acciones" acciones={[{ label: "Eliminar", onClick }]} />
    );
    await userEvent.click(screen.getByRole("button", { name: /acciones/i }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("cabecera y pie públicos muestran navegación", () => {
    renderRouter(
      <>
        <PublicHeader volverA="/oportunidades" volverTexto="Volver a vacantes" />
        <PublicFooter />
      </>
    );
    expect(screen.getByRole("link", { name: /AquaSelect/i })).toHaveAttribute("href", "/empleos");
    expect(screen.getByRole("link", { name: "Volver a vacantes" })).toHaveAttribute("href", "/oportunidades");
    expect(screen.getByRole("link", { name: "Acceso equipo" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Acceso interno" })).toHaveAttribute("href", "/login");
  });

  it("cabecera puede ocultar el acceso interno", () => {
    renderRouter(<PublicHeader sinAcceso volverA="/oportunidades" />);
    expect(screen.queryByRole("link", { name: "Acceso equipo" })).not.toBeInTheDocument();
  });

  it("AppNavbar muestra navegación y permite cerrar sesión", async () => {
    const onLogout = vi.fn();
    renderRouter(
      <AppNavbar
        usuario={{ nombre: "Ana Torres", rol: "Analista de Reclutamiento" }}
        onLogout={onLogout}
      />,
      "/"
    );
    expect(screen.getByText("Ana Torres")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Candidatos/i })).toBeInTheDocument();
    const menu = screen.getByRole("button", { name: /Abrir menú/i });
    await userEvent.click(menu);
    expect(screen.getByRole("button", { name: "Cerrar menú" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar menú de navegación" })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Cerrar sesión" })[0]);
    expect(onLogout).toHaveBeenCalledOnce();
  });

  it("AsistenteIA muestra validación inicial de cargo", async () => {
    render(<AsistenteIA cargoInicial="" />);
    expect(screen.getByText("ASISTENTE IA")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Analizar CV contra el cargo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analizar con IA" })).toBeDisabled();
  });
});

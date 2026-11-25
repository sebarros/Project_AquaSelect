import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import PublicApplicationPage from "./PublicApplicationPage";

const vacante = {
  id: 7, titulo: "Analista de Calidad", descripcion: "Controla la calidad del producto.",
  ubicacion: "Puerto Montt", modalidad: "Presencial", jornada: "Jornada completa", tipoContrato: "Indefinido",
  salario: "", cupos: 2, estado: "Publicada",
  responsabilidades: ["Inspeccionar lotes"], requisitos: ["Título técnico"], beneficios: ["Casino"]
};

const pdf = (nombre = "cv.pdf") => new File(["%PDF-1.4 cv"], nombre, { type: "application/pdf" });

function renderPage({ onApply = vi.fn().mockResolvedValue({ ok: true }), vacantes = [vacante], ruta = "/postular/7" } = {}) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/postular/:id" element={<PublicApplicationPage vacantes={vacantes} onApply={onApply} />} />
      </Routes>
    </MemoryRouter>
  );
  return { onApply, user: userEvent.setup() };
}

async function completar(user, { correo = "  Paula@Correo.CL " } = {}) {
  await user.type(screen.getByLabelText(/Nombre completo/), "  Paula Nueva ");
  await user.type(screen.getByLabelText(/Correo electrónico/), correo);
  await user.type(screen.getByLabelText(/Teléfono/), "+56 9 1234 5678");
  await user.type(screen.getByLabelText(/RUT/), "12.345.678-5");
  await user.upload(document.getElementById("post-cv"), pdf());
}

const zona = () => document.querySelector(".public-cv-dropzone");

afterEach(() => vi.restoreAllMocks());

describe("PublicApplicationPage: disponibilidad", () => {
  it("informa cuando la vacante no existe", () => {
    renderPage({ ruta: "/postular/99" });
    expect(screen.getByRole("heading", { name: "Esta vacante ya no está disponible" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Volver a vacantes/ }).length).toBeGreaterThan(0);
  });

  it("no permite postular a una vacante que no está publicada", () => {
    renderPage({ vacantes: [{ ...vacante, estado: "Cerrada" }] });
    expect(screen.getByRole("heading", { name: "Esta vacante ya no está disponible" })).toBeInTheDocument();
  });

  it("muestra el detalle de la vacante y valores por defecto", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Analista de Calidad" })).toBeInTheDocument();
    expect(screen.getByText("A convenir")).toBeInTheDocument();
    expect(screen.getByText("Inspeccionar lotes")).toBeInTheDocument();
  });
});

describe("PublicApplicationPage: navegación", () => {
  it("abre y cierra el menú móvil", async () => {
    const { user } = renderPage();
    const alternar = screen.getByRole("button", { name: "Abrir menú de navegación" });
    expect(alternar).toHaveAttribute("aria-expanded", "false");

    await user.click(alternar);
    expect(screen.getByRole("button", { name: "Cerrar menú de navegación" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("public-application-navigation")).toHaveClass("is-open");

    await user.click(screen.getByRole("link", { name: "Oportunidades" }));
  });

  it.each(["Inicio", "Postulación"])("cierra el menú al elegir «%s»", async (nombre) => {
    const { user } = renderPage();
    await user.click(screen.getByRole("button", { name: "Abrir menú de navegación" }));
    const nav = document.getElementById("public-application-navigation");
    await user.click(screen.getByRole("link", { name: nombre }));
    expect(nav).not.toHaveClass("is-open");
  });

  it("marca la barra como desplazada al hacer scroll", () => {
    renderPage();
    const cabecera = document.querySelector(".public-application-nav");
    expect(cabecera).not.toHaveClass("is-scrolled");
    window.scrollY = 120;
    fireEvent.scroll(window);
    expect(cabecera).toHaveClass("is-scrolled");
    window.scrollY = 0;
  });
});

describe("PublicApplicationPage: carga del CV", () => {
  it("resalta la zona al arrastrar y la libera al salir", () => {
    renderPage();
    fireEvent.dragOver(zona());
    expect(zona()).toHaveClass("is-dragging");
    fireEvent.dragLeave(zona());
    expect(zona()).not.toHaveClass("is-dragging");
  });

  it("acepta un PDF soltado en la zona", () => {
    renderPage();
    fireEvent.drop(zona(), { dataTransfer: { files: [pdf("soltado.pdf")] } });
    expect(screen.getByText("Archivo seleccionado")).toBeInTheDocument();
    expect(screen.getByText("soltado.pdf")).toBeInTheDocument();
    expect(zona()).not.toHaveClass("is-dragging");
  });

  it("rechaza un archivo soltado que no es PDF", () => {
    renderPage();
    fireEvent.drop(zona(), { dataTransfer: { files: [new File(["x"], "foto.png", { type: "image/png" })] } });
    expect(screen.getByText("El archivo debe tener formato PDF.")).toBeInTheDocument();
  });

  it("ignora un drop sin archivos", () => {
    renderPage();
    fireEvent.drop(zona(), { dataTransfer: { files: [] } });
    expect(screen.queryByText("Archivo seleccionado")).not.toBeInTheDocument();
  });

  it("rechaza un PDF de más de 5 MB", async () => {
    const { user } = renderPage();
    const grande = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "grande.pdf", { type: "application/pdf" });
    await user.upload(document.getElementById("post-cv"), grande);
    expect(screen.getByText("El CV no puede superar los 5 MB.")).toBeInTheDocument();
  });
});

describe("PublicApplicationPage: validación y envío", () => {
  it("valida formatos y limpia cada error al corregirlo", async () => {
    const { user, onApply } = renderPage();
    await user.type(screen.getByLabelText(/Correo electrónico/), "correo-malo");
    await user.type(screen.getByLabelText(/Teléfono/), "123");
    await user.type(screen.getByLabelText(/RUT/), "11.111.111-2");
    await user.click(screen.getByRole("button", { name: /Enviar postulación/ }));

    expect(screen.getByText("Por favor ingresa tu nombre completo.")).toBeInTheDocument();
    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(5);
    expect(onApply).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Nombre completo/), "Paula Nueva");
    expect(screen.queryByText("Por favor ingresa tu nombre completo.")).not.toBeInTheDocument();
  });

  it("cuenta los caracteres de la motivación", async () => {
    const { user } = renderPage();
    await user.type(screen.getByLabelText(/Cuéntanos brevemente/), "Hola!");
    expect(screen.getByText("5 / 500 caracteres")).toBeInTheDocument();
  });

  it("envía los datos normalizados y muestra la confirmación", async () => {
    const { user, onApply } = renderPage();
    await completar(user);
    await user.type(screen.getByLabelText(/Cuéntanos brevemente/), "Me interesa");
    await user.click(screen.getByRole("button", { name: /Enviar postulación/ }));

    expect(await screen.findByRole("heading", { name: "¡Gracias por postular!" })).toBeInTheDocument();
    const [datos, vacanteEnviada] = onApply.mock.calls[0];
    expect(vacanteEnviada).toEqual(vacante);
    expect(datos).toMatchObject({
      nombre: "Paula Nueva",
      correo: "paula@correo.cl",
      telefono: "+56 9 1234 5678",
      motivacion: "Me interesa",
      cv: { filename: "cv.pdf", contentType: "application/pdf", contentBase64: btoa("%PDF-1.4 cv") }
    });
    expect(datos.rut).not.toMatch(/\s/);
  });

  it("muestra el mensaje cuando la postulación es rechazada", async () => {
    const onApply = vi.fn().mockResolvedValue({ ok: false, error: "Ya recibimos tu postulación." });
    const { user } = renderPage({ onApply });
    await completar(user);
    await user.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("Ya recibimos tu postulación.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "¡Gracias por postular!" })).not.toBeInTheDocument();
  });

  it("muestra un error genérico cuando el envío falla inesperadamente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const onApply = vi.fn().mockRejectedValue(new Error("boom"));
    const { user } = renderPage({ onApply });
    await completar(user);
    await user.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("No se pudo enviar la postulación. Inténtalo nuevamente.")).toBeInTheDocument();
  });

  it("limpia el error general al volver a editar un campo", async () => {
    const onApply = vi.fn().mockResolvedValue({ ok: false, error: "Error del servidor" });
    const { user } = renderPage({ onApply });
    await completar(user);
    await user.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("Error del servidor")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nombre completo/), "x");
    expect(screen.queryByText("Error del servidor")).not.toBeInTheDocument();
  });
});

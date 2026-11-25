import { afterEach, describe, expect, it, vi } from "vitest";
vi.unmock("./api");
import { api, setToken } from "./api";
import { siguienteId } from "./ids";
import { crearEntrevistaGoogle } from "./googleCalendar";

afterEach(() => {
  vi.restoreAllMocks();
  setToken(null);
});

describe("api", () => {
  it("maneja token, respuestas 204 y errores HTTP", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    setToken("jwt-test");
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "No autorizado" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      }));

    await expect(api.deleteCandidate(5)).resolves.toBeNull();
    expect(fetchMock.mock.calls[0][1].headers.get("Authorization")).toBe("Bearer jwt-test");
    await expect(api.candidates()).rejects.toThrow("No autorizado");
  });

  it("envía JSON y construye URL de CV", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      })
    );

    await api.login("ana@example.cl", "1234");
    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe("POST");
    expect(options.headers.get("Content-Type")).toBe("application/json");
    expect(JSON.parse(options.body)).toEqual({ correo: "ana@example.cl", password: "1234" });

    expect(api.cvUrl(8)).toBe("/api/cvs/8");
  });

  it("sube un archivo con FormData sin forzar Content-Type", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: 3 }), { status: 201 })
    );
    const file = new File(["pdf"], "cv.pdf", { type: "application/pdf" });

    await api.uploadCv(4, 7, file);

    const [, options] = fetchMock.mock.calls[0];
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.headers.get("Content-Type")).toBeNull();
  });

  it("downloadCv devuelve Blob y rechaza respuestas no exitosas", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("pdf", { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));

    // El Blob de Response (Node) no es el Blob global de jsdom, por eso se valida su contenido.
    const blob = await api.downloadCv(1);
    expect(blob.size).toBe(3);
    expect(await blob.text()).toBe("pdf");
    await expect(api.downloadCv(2)).rejects.toThrow("No fue posible recuperar el CV.");
  });

  it("siguienteId calcula el próximo identificador", () => {
    expect(siguienteId([{ id: 2 }, { id: "8" }, { id: "x" }])).toBe(9);
    expect(siguienteId([])).toBe(1);
  });
});

describe("crearEntrevistaGoogle", () => {
  it("rechaza fecha vacía o pasada antes de usar Google", async () => {
    await expect(crearEntrevistaGoogle({ candidato: "Ana", fecha: "" }))
      .rejects.toThrow("Selecciona la fecha y hora de la entrevista.");

    await expect(crearEntrevistaGoogle({ candidato: "Ana", fecha: "2020-01-01T10:00" }))
      .rejects.toThrow("La entrevista debe programarse para una fecha futura.");
  });

  it("crea un evento de Google cuando la autorización y API son exitosas", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const requestAccessToken = vi.fn();
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: vi.fn(({ callback }) => {
            requestAccessToken.mockImplementation(() => callback({ access_token: "google-token" }));
            return { requestAccessToken };
          })
        }
      }
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({
        id: "event-1",
        htmlLink: "https://calendar.google.com/event",
        hangoutLink: "https://meet.google.com/abc"
      }), { status: 200, headers: { "Content-Type": "application/json" } })
    );

    const result = await crearEntrevistaGoogle({
      candidato: "Ana",
      correoCandidato: "ana@example.cl",
      correoEvaluador: "evaluador@example.cl",
      fecha: future,
      cargo: "Analista QA",
      solicitudId: 7
    });

    expect(result.eventId).toBe("event-1");
    expect(result.meetLink).toBe("https://meet.google.com/abc");
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("googleapis.com/googleapis.com".replace("googleapis.com/googleapis.com", "googleapis.com")),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("propaga error de Google Calendar", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: vi.fn(({ callback }) => ({
            requestAccessToken: () => callback({ access_token: "google-token" })
          }))
        }
      }
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: { message: "Calendario rechazó el evento" } }), { status: 400 })
    );

    await expect(crearEntrevistaGoogle({
      candidato: "Ana",
      fecha: future,
      cargo: "QA",
      solicitudId: 1
    })).rejects.toThrow("Calendario rechazó el evento");
  });
});

import { describe, it, expect } from "vitest";
import { filtrarCandidatos, filtrarSolicitudes, calcularIndicadores, formatearId } from "./filters";
import { siguienteId } from "./ids";
import { initialCandidates, initialRequests } from "../data/initialData";

describe("filtrarCandidatos", () => {
  it("sin filtros devuelve todos", () => {
    expect(filtrarCandidatos(initialCandidates)).toHaveLength(12);
  });
  it("busca por nombre sin distinguir mayúsculas", () => {
    expect(
      filtrarCandidatos(initialCandidates, { busqueda: "VALENTINA" }).map((c) => c.id)
    ).toEqual([1]);
  });
  it("busca por cargo", () => {
    expect(
      filtrarCandidatos(initialCandidates, { busqueda: "supervisor" }).map((c) => c.id)
    ).toEqual([2, 12]);
  });
  it("filtra por familia y la combina con la búsqueda", () => {
    expect(filtrarCandidatos(initialCandidates, { familia: "Tecnología" })).toHaveLength(4);
    expect(
      filtrarCandidatos(initialCandidates, { familia: "Tecnología", busqueda: "tomás" })
    ).toHaveLength(1);
  });
  it("devuelve lista vacía si nada coincide", () => {
    expect(filtrarCandidatos(initialCandidates, { busqueda: "zzz" })).toEqual([]);
  });
});

describe("filtrarSolicitudes", () => {
  it("filtra por estado", () => {
    expect(filtrarSolicitudes(initialRequests, { estado: "En proceso" })).toHaveLength(4);
    expect(filtrarSolicitudes(initialRequests, { estado: "Finalizada" })).toHaveLength(3);
  });
  it("filtra por rango de fechas (inicio y fin, ambos inclusivos)", () => {
    expect(
      filtrarSolicitudes(initialRequests, { fechaDesde: "2026-09-25", fechaHasta: "2026-09-29" })
        .map((s) => s.id)
        .sort()
    ).toEqual([2, 3]);
  });
  it("acepta solo fecha de inicio o solo fecha de fin", () => {
    expect(
      filtrarSolicitudes(initialRequests, { fechaDesde: "2026-09-30" }).map((s) => s.id)
    ).toEqual([1, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(
      filtrarSolicitudes(initialRequests, { fechaHasta: "2026-09-24" }).map((s) => s.id)
    ).toEqual([4]);
  });
  it("un rango invertido no devuelve resultados", () => {
    expect(
      filtrarSolicitudes(initialRequests, { fechaDesde: "2026-10-05", fechaHasta: "2026-09-01" })
    ).toEqual([]);
  });
  it("soloDe limita a las solicitudes asignadas al evaluador", () => {
    const lista = [
      ...initialRequests,
      { ...initialRequests[0], id: 99, responsable: "Otra Persona" }
    ];
    expect(filtrarSolicitudes(lista, { soloDe: "Carlos Muñoz" })).toHaveLength(4);
    expect(filtrarSolicitudes(lista, { soloDe: "Otra Persona" })).toHaveLength(1);
  });
  it("combina búsqueda y estado", () => {
    expect(
      filtrarSolicitudes(initialRequests, { busqueda: "datos", estado: "Pendiente" })
    ).toHaveLength(1);
    expect(
      filtrarSolicitudes(initialRequests, { busqueda: "datos", estado: "Finalizada" })
    ).toHaveLength(0);
  });
});

describe("calcularIndicadores", () => {
  it("cuenta candidatos y solicitudes por estado", () => {
    expect(calcularIndicadores(initialCandidates, initialRequests)).toEqual({
      candidatos: 12,
      pendientes: 5,
      proceso: 4,
      finalizadas: 3
    });
  });
  it("funciona sin datos", () => {
    expect(calcularIndicadores([], [])).toEqual({
      candidatos: 0,
      pendientes: 0,
      proceso: 0,
      finalizadas: 0
    });
  });
});

describe("utilidades", () => {
  it("formatearId rellena con ceros", () => {
    expect(formatearId(7)).toBe("007");
  });
  it("siguienteId entrega máximo + 1 y 1 si no hay datos", () => {
    expect(siguienteId(initialRequests)).toBe(13);
    expect(siguienteId([])).toBe(1);
  });
});

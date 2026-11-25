import { describe, it, expect } from "vitest";
import { asignarEvaluador } from "./assignment";

const evaluadores = ["Ana", "Beto", "Cami"];

describe("asignarEvaluador", () => {
  it("devuelve null si no hay evaluadores", () => {
    expect(asignarEvaluador([], [])).toBeNull();
    expect(asignarEvaluador(undefined, [])).toBeNull();
  });

  it("con carga pareja asigna al primero de la lista", () => {
    expect(asignarEvaluador(evaluadores, [])).toBe("Ana");
  });

  it("asigna a quien tiene menos solicitudes activas", () => {
    const solicitudes = [
      { responsable: "Ana", estado: "Pendiente" },
      { responsable: "Ana", estado: "En proceso" },
      { responsable: "Beto", estado: "Pendiente" }
    ];
    expect(asignarEvaluador(evaluadores, solicitudes)).toBe("Cami");
  });

  it("no cuenta las solicitudes finalizadas como carga", () => {
    const solicitudes = [
      { responsable: "Ana", estado: "Finalizada" },
      { responsable: "Ana", estado: "Finalizada" },
      { responsable: "Beto", estado: "Pendiente" },
      { responsable: "Cami", estado: "Pendiente" }
    ];
    expect(asignarEvaluador(evaluadores, solicitudes)).toBe("Ana");
  });
});

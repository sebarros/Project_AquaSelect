import { describe, expect, it } from "vitest";
import { initialVacancies } from "../data/initialVacancies";
import {
  listaVacanteATextarea,
  normalizarListaVacante,
  normalizarVacantes,
  textareaAListaVacante
} from "./vacancies";

describe("utilidades de vacantes", () => {
  it("mantiene los elementos cuando recibe arreglos directos", () => {
    expect(normalizarListaVacante([" Analizar datos ", "Generar reportes", ""])).toEqual([
      "Analizar datos",
      "Generar reportes"
    ]);
  });

  it("migra textos antiguos separados por saltos de línea a arreglos", () => {
    expect(normalizarListaVacante("Analizar datos\r\n\nGenerar reportes\n ")).toEqual([
      "Analizar datos",
      "Generar reportes"
    ]);
  });

  it("permite editar arreglos en textarea y volver a guardarlos como arreglos", () => {
    const original = ["Analizar datos", "Generar reportes"];
    const texto = listaVacanteATextarea(original);
    expect(texto).toBe("Analizar datos\nGenerar reportes");
    expect(textareaAListaVacante(texto)).toEqual(original);
  });

  it("normaliza vacantes antiguas y nuevas sin perder sus demás propiedades", () => {
    const [normalizada] = normalizarVacantes([{
      id: 20,
      titulo: "Vacante de prueba",
      responsabilidades: "Analizar\nReportar",
      requisitos: ["Excel", "SQL"],
      beneficios: "Capacitación"
    }]);

    expect(normalizada).toMatchObject({
      id: 20,
      titulo: "Vacante de prueba",
      responsabilidades: ["Analizar", "Reportar"],
      requisitos: ["Excel", "SQL"],
      beneficios: ["Capacitación"]
    });
  });

  it("declara las 10 vacantes iniciales con arreglos en los tres campos", () => {
    expect(initialVacancies).toHaveLength(10);
    for (const vacante of initialVacancies) {
      expect(Array.isArray(vacante.responsabilidades)).toBe(true);
      expect(Array.isArray(vacante.requisitos)).toBe(true);
      expect(Array.isArray(vacante.beneficios)).toBe(true);
    }
  });
});

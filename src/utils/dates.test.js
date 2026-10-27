import { describe, it, expect } from "vitest";
import { hoyISO } from "./dates";

describe("hoyISO", () => {
  it("usa la fecha local (no UTC) con formato YYYY-MM-DD", () => {
    expect(hoyISO(new Date(2026, 9, 5, 23, 30))).toBe("2026-10-05");
  });
});

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusBadge from "./StatusBadge";

describe("StatusBadge", () => {
  it.each([
    ["Pendiente", "status-pendiente"],
    ["En proceso", "status-proceso"],
    ["Finalizada", "status-finalizada"]
  ])("muestra el estado %s con la clase %s", (estado, clase) => {
    render(<StatusBadge estado={estado} />);
    expect(screen.getByText(estado)).toHaveClass("status-badge", clase);
  });
});

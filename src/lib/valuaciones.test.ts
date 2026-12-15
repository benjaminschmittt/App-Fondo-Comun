import { describe, expect, it } from "vitest";
import { TOLERANCIA_NAV, valuacionCoherente } from "./valuaciones";

describe("valuacionCoherente", () => {
  it("acepta cuando total / cuotapartes coincide con el valor de cuotaparte", () => {
    expect(valuacionCoherente(128.9, 1_289_000, 10_000)).toBe(true);
  });

  it("acepta una diferencia dentro de la tolerancia (0.5%)", () => {
    // implícito = 129.4 -> 0.388% de diferencia contra 128.9
    expect(valuacionCoherente(128.9, 1_294_000, 10_000)).toBe(true);
  });

  it("rechaza una diferencia mayor a la tolerancia", () => {
    // implícito = 130 -> 0.853% de diferencia contra 128.9
    expect(valuacionCoherente(128.9, 1_300_000, 10_000)).toBe(false);
  });

  it("el límite es inclusivo: justo en la tolerancia pasa", () => {
    const nav = 100;
    const implicito = nav * (1 + TOLERANCIA_NAV);
    expect(valuacionCoherente(nav, implicito * 1000, 1000)).toBe(true);
  });

  it("rechaza valores no positivos en vez de dividir por cero", () => {
    expect(valuacionCoherente(128.9, 1_000_000, 0)).toBe(false);
    expect(valuacionCoherente(0, 1_000_000, 10_000)).toBe(false);
  });
});

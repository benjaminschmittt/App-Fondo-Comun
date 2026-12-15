import { describe, expect, it } from "vitest";
import {
  filtrarClientesExcel,
  filtrarMovimientosExcel,
  filtrarPosicionesExcel,
  filtrarValuacionesExcel,
} from "./reconciliar";

const mov = (over: Partial<Parameters<typeof filtrarMovimientosExcel>[1][number]> = {}) => ({
  clientId: "c1",
  fundId: "f1",
  fecha: new Date("2026-03-10T00:00:00.000Z"),
  tipo: "aporte",
  monto: 1000,
  ...over,
});

describe("filtrarMovimientosExcel", () => {
  it("sin movimientos manuales inserta todo lo del Excel", () => {
    const r = filtrarMovimientosExcel([mov(), mov({ monto: 500 })], []);
    expect(r.aInsertar).toHaveLength(2);
    expect(r.omitidos).toBe(0);
  });

  it("omite la fila del Excel idéntica a un movimiento manual (evita duplicar el aporte)", () => {
    const r = filtrarMovimientosExcel([mov()], [mov()]);
    expect(r.aInsertar).toHaveLength(0);
    expect(r.omitidos).toBe(1);
  });

  it("un manual cubre UNA sola fila: dos aportes iguales en el Excel y uno manual -> inserta uno", () => {
    const r = filtrarMovimientosExcel([mov(), mov()], [mov()]);
    expect(r.aInsertar).toHaveLength(1);
    expect(r.omitidos).toBe(1);
  });

  it("no omite si cambia cualquier campo (cliente, fondo, fecha, tipo o monto)", () => {
    const manuales = [mov()];
    const distintos = [
      mov({ clientId: "c2" }),
      mov({ fundId: "f2" }),
      mov({ fecha: new Date("2026-03-11T00:00:00.000Z") }),
      mov({ tipo: "retiro" }),
      mov({ monto: 1000.01 }),
    ];
    const r = filtrarMovimientosExcel(distintos, manuales);
    expect(r.aInsertar).toHaveLength(5);
    expect(r.omitidos).toBe(0);
  });

  it("compara el monto en centavos, no como float exacto", () => {
    const r = filtrarMovimientosExcel([mov({ monto: 0.1 + 0.2 })], [mov({ monto: 0.3 })]);
    expect(r.omitidos).toBe(1);
  });

  it("conserva el orden y el resto de las propiedades de lo que inserta", () => {
    const a = { ...mov({ monto: 1 }), extra: "a" };
    const b = { ...mov({ monto: 2 }), extra: "b" };
    const r = filtrarMovimientosExcel([a, b], [mov({ monto: 1 })]);
    expect(r.aInsertar).toEqual([b]);
  });
});

describe("filtrarPosicionesExcel", () => {
  const pos = (ticker: string, fecha = "2026-03-31") => ({
    fundId: "f1",
    fecha: new Date(`${fecha}T00:00:00.000Z`),
    ticker,
  });

  it("sin posiciones manuales inserta todo", () => {
    const r = filtrarPosicionesExcel([pos("AAPL"), pos("MSFT")], []);
    expect(r.aInsertar).toHaveLength(2);
    expect(r.omitidos).toBe(0);
  });

  it("gana la manual: omite la del Excel con mismo fondo, fecha y ticker", () => {
    const r = filtrarPosicionesExcel([pos("AAPL"), pos("MSFT")], [pos("AAPL")]);
    expect(r.aInsertar.map((p) => p.ticker)).toEqual(["MSFT"]);
    expect(r.omitidos).toBe(1);
  });

  it("el mismo ticker en otra fecha no es un choque", () => {
    const r = filtrarPosicionesExcel([pos("AAPL", "2026-04-30")], [pos("AAPL", "2026-03-31")]);
    expect(r.aInsertar).toHaveLength(1);
    expect(r.omitidos).toBe(0);
  });
});

describe("filtrarValuacionesExcel", () => {
  const val = (fundId: string, fecha: string) => ({ fundId, fecha: new Date(`${fecha}T00:00:00.000Z`) });

  it("omite las fechas que ya estan cargadas a mano en ese fondo (no pisa un valor de cuotaparte corregido)", () => {
    const r = filtrarValuacionesExcel(
      [val("f1", "2026-01-31"), val("f1", "2026-02-28")],
      [val("f1", "2026-01-31")]
    );
    expect(r.aInsertar).toEqual([val("f1", "2026-02-28")]);
    expect(r.omitidos).toBe(1);
  });

  it("la misma fecha en otro fondo no es un choque", () => {
    const r = filtrarValuacionesExcel([val("f2", "2026-01-31")], [val("f1", "2026-01-31")]);
    expect(r.aInsertar).toHaveLength(1);
    expect(r.omitidos).toBe(0);
  });
});

describe("filtrarClientesExcel", () => {
  it("omite los clientes editados a mano y deja pasar el resto", () => {
    const r = filtrarClientesExcel(
      [{ clienteId: "CLI-0001" }, { clienteId: "CLI-0002" }],
      ["CLI-0002"]
    );
    expect(r.aInsertar).toEqual([{ clienteId: "CLI-0001" }]);
    expect(r.omitidos).toBe(1);
  });

  it("sin manuales no omite nada", () => {
    const r = filtrarClientesExcel([{ clienteId: "CLI-0001" }], []);
    expect(r.omitidos).toBe(0);
  });
});

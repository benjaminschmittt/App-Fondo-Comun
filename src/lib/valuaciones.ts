// Misma tolerancia que usa el importador de Excel (src/lib/excel/validate.ts)
// para que el valor de la cuotaparte declarado y el implícito del fondo
// (total / cuotapartes totales) no se contradigan. Compartida para que el
// panel admin manual no acepte nada que el Excel rechazaría.
export const TOLERANCIA_NAV = 0.005; // 0.5%

export function valuacionCoherente(
  valorCuotaparte: number,
  valorTotalFondo: number,
  cuotapartesTotales: number
): boolean {
  if (valorCuotaparte <= 0 || cuotapartesTotales <= 0) return false;
  const implicito = valorTotalFondo / cuotapartesTotales;
  return Math.abs(implicito - valorCuotaparte) / valorCuotaparte <= TOLERANCIA_NAV;
}

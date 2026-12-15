// Reglas para que el importador de Excel y el panel admin manual convivan
// sin pisarse (ver "Etapa 4 intentada y revertida" en CLAUDE.md).
//
// El importador solo reemplaza lo que el mismo cargo (origen = excel). Lo
// cargado a mano (origen = manual) se conserva siempre. Estas funciones
// resuelven los dos choques que quedan cuando el Excel trae algo que ya
// existe cargado a mano. Son puras (sin base de datos) para poder testearlas.

export type MovimientoClave = {
  clientId: string;
  fundId: string;
  fecha: Date;
  tipo: string;
  monto: number;
};

export type PosicionClave = {
  fundId: string;
  fecha: Date;
  ticker: string;
};

const dia = (d: Date) => d.toISOString().slice(0, 10);

// En centavos para no comparar floats directamente (0.1 + 0.2 !== 0.3).
const claveMovimiento = (m: MovimientoClave) =>
  `${m.clientId}|${m.fundId}|${dia(m.fecha)}|${m.tipo}|${Math.round(m.monto * 100)}`;

const clavePosicion = (p: PosicionClave) => `${p.fundId}|${dia(p.fecha)}|${p.ticker}`;

// Un movimiento del Excel idéntico (cliente, fondo, fecha, tipo, monto) a
// uno ya cargado a mano es el MISMO movimiento: insertarlo duplicaría el
// aporte y duplicaría las cuotapartes del cliente. Cada manual cubre como
// máximo UNA fila del Excel — si el Excel trae dos aportes iguales y a
// mano hay uno, el otro es un aporte real distinto y se inserta.
export function filtrarMovimientosExcel<T extends MovimientoClave>(
  deExcel: T[],
  manuales: MovimientoClave[]
): { aInsertar: T[]; omitidos: number } {
  const disponibles = new Map<string, number>();
  for (const m of manuales) {
    const k = claveMovimiento(m);
    disponibles.set(k, (disponibles.get(k) ?? 0) + 1);
  }

  const aInsertar: T[] = [];
  let omitidos = 0;
  for (const m of deExcel) {
    const k = claveMovimiento(m);
    const quedan = disponibles.get(k) ?? 0;
    if (quedan > 0) {
      disponibles.set(k, quedan - 1);
      omitidos++;
    } else {
      aInsertar.push(m);
    }
  }
  return { aInsertar, omitidos };
}

// Posiciones: la clave (fondo, fecha, ticker) es única en la base, así que
// si el Excel trae una que ya existe cargada a mano hay que elegir una de
// las dos. Gana la manual: es la que el admin tocó a propósito, y se avisa
// cuántas se omitieron para que no sea un pisado silencioso.
export function filtrarPosicionesExcel<T extends PosicionClave>(
  deExcel: T[],
  manuales: PosicionClave[]
): { aInsertar: T[]; omitidos: number } {
  const manualesSet = new Set(manuales.map(clavePosicion));
  const aInsertar = deExcel.filter((p) => !manualesSet.has(clavePosicion(p)));
  return { aInsertar, omitidos: deExcel.length - aInsertar.length };
}

// Entidades con clave unica (clientes por clienteId, valuaciones por
// fondo+fecha): el Excel hace upsert, asi que una fila del archivo con la
// misma clave que una cargada o editada a mano se ignora (manda la manual)
// y se cuenta para avisar.
export type ValuacionClave = { fundId: string; fecha: Date };

const claveValuacion = (v: ValuacionClave) => `${v.fundId}|${dia(v.fecha)}`;

export function filtrarValuacionesExcel<T extends ValuacionClave>(
  deExcel: T[],
  manuales: ValuacionClave[]
): { aInsertar: T[]; omitidos: number } {
  const manualesSet = new Set(manuales.map(claveValuacion));
  const aInsertar = deExcel.filter((v) => !manualesSet.has(claveValuacion(v)));
  return { aInsertar, omitidos: deExcel.length - aInsertar.length };
}

export function filtrarClientesExcel<T extends { clienteId: string }>(
  deExcel: T[],
  clienteIdsManuales: string[]
): { aInsertar: T[]; omitidos: number } {
  const manualesSet = new Set(clienteIdsManuales);
  const aInsertar = deExcel.filter((c) => !manualesSet.has(c.clienteId));
  return { aInsertar, omitidos: deExcel.length - aInsertar.length };
}

import "server-only";
import { z } from "zod";
import { updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "./auth";
import { registrarAuditoria } from "./audit";
import { FONDO_DATA_TAG } from "./fondo";
import { fechaNavAfectaComisionAplicada } from "./comisiones";
import { valuacionCoherente } from "@/lib/valuaciones";

export type SimpleResult = { ok: true } | { ok: false; error: string };

export type Valuacion = {
  fecha: Date;
  valorCuotaparte: number | null;
  valorTotalFondo: number | null;
  cuotapartesTotales: number | null;
  // "excel" si el valor (o su snapshot) lo cargo el importador. Editarla
  // la pasa a "manual" (el Excel deja de pisarla); borrarla solo se puede
  // si es manual — si no, la proxima importacion la volveria a crear.
  origen: "excel" | "manual";
};

// Una fecha con valor de cuotaparte cargado. Los movimientos y las
// posiciones necesitan una para su fecha (cuotapartes = monto / valor);
// sin ella el dashboard ignora el movimiento en silencio, por eso el
// importador de Excel ya lo rechaza y el panel manual tambien.
export async function existeValuacion(fundId: string, fecha: Date): Promise<boolean> {
  const nav = await prisma.fundNav.findUnique({
    where: { fundId_fecha: { fundId, fecha } },
    select: { id: true },
  });
  return nav !== null;
}

// FundNav y FundSnapshot no tienen relacion directa entre si (misma clave
// unica [fundId, fecha] cada una) — se juntan en memoria para mostrarlas
// como una sola fila por fecha en la pantalla.
export async function listarValuaciones(fundId: string): Promise<Valuacion[]> {
  await requireAdmin();
  const [navRows, snapshots] = await Promise.all([
    prisma.fundNav.findMany({ where: { fundId } }),
    prisma.fundSnapshot.findMany({ where: { fundId } }),
  ]);

  const porFecha = new Map<string, Valuacion>();
  for (const n of navRows) {
    porFecha.set(n.fecha.toISOString(), {
      fecha: n.fecha,
      valorCuotaparte: n.valorCuotaparte.toNumber(),
      valorTotalFondo: null,
      cuotapartesTotales: null,
      origen: n.origen,
    });
  }
  for (const s of snapshots) {
    const key = s.fecha.toISOString();
    const existente = porFecha.get(key);
    porFecha.set(key, {
      fecha: s.fecha,
      valorCuotaparte: existente?.valorCuotaparte ?? null,
      valorTotalFondo: s.valorTotalFondo.toNumber(),
      cuotapartesTotales: s.cuotapartesTotales.toNumber(),
      origen: existente?.origen === "excel" || s.origen === "excel" ? "excel" : "manual",
    });
  }

  return [...porFecha.values()].sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
}

// Un campo de formulario vacio llega como "" (o null): para el snapshot
// opcional eso significa "no lo cargues", no "cero".
const opcional = z.preprocess(
  (v) => (v === "" || v == null ? undefined : v),
  z.coerce.number({ error: "Debe ser un número." }).positive({ error: "Debe ser mayor a 0." }).optional()
);

const ValuacionInput = z.object({
  fecha: z.coerce.date({ error: "La fecha no es válida." }),
  valorCuotaparte: z.coerce.number({ error: "Debe ser un número." }).positive({ error: "Debe ser mayor a 0." }),
  // El snapshot (total del fondo + cuotapartes totales) es opcional: la
  // mayoria de las fechas historicas del Excel solo tienen valor de cuotaparte.
  valorTotalFondo: opcional,
  cuotapartesTotales: opcional,
});

// Upsert de ambas tablas juntas — cubre alta y edición con la misma
// función (mismo criterio que usa el importador de Excel).
export async function guardarValuacion(fundId: string, input: unknown): Promise<SimpleResult> {
  const admin = await requireAdmin();
  const parsed = ValuacionInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const { fecha, valorCuotaparte, valorTotalFondo, cuotapartesTotales } = parsed.data;

  if ((valorTotalFondo == null) !== (cuotapartesTotales == null)) {
    return {
      ok: false,
      error: "Cargá el valor total del fondo y las cuotapartes totales juntos, o dejá ambos vacíos.",
    };
  }
  const conSnapshot = valorTotalFondo != null && cuotapartesTotales != null;

  if (conSnapshot && !valuacionCoherente(valorCuotaparte, valorTotalFondo, cuotapartesTotales)) {
    const implicito = valorTotalFondo / cuotapartesTotales;
    return {
      ok: false,
      error: `No coincide: valor total ÷ cuotapartes totales da ${implicito.toFixed(4)}, pero el valor de la cuotaparte es ${valorCuotaparte}. Revisá los tres números (se tolera hasta 0,5% de diferencia).`,
    };
  }

  const [navExistente, snapshotExistente] = await Promise.all([
    prisma.fundNav.findUnique({ where: { fundId_fecha: { fundId, fecha } } }),
    prisma.fundSnapshot.findUnique({ where: { fundId_fecha: { fundId, fecha } } }),
  ]);

  // No se deja un snapshot viejo apuntando a un valor de cuotaparte que ya
  // no le corresponde ni se borra solo: hay que corregirlos juntos.
  if (!conSnapshot && snapshotExistente) {
    return {
      ok: false,
      error:
        "Esta fecha ya tiene valor total del fondo y cuotapartes totales: actualizalos junto con el valor de la cuotaparte para que sigan siendo coherentes.",
    };
  }

  if (navExistente && (await fechaNavAfectaComisionAplicada(fundId, fecha))) {
    return {
      ok: false,
      error: "Esta fecha ya fue usada en un cobro de comisión aplicado y no se puede editar.",
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.fundNav.upsert({
      where: { fundId_fecha: { fundId, fecha } },
      create: { fundId, fecha, valorCuotaparte, origen: "manual" },
      update: { valorCuotaparte, origen: "manual" },
    });
    if (conSnapshot) {
      await tx.fundSnapshot.upsert({
        where: { fundId_fecha: { fundId, fecha } },
        create: { fundId, fecha, valorTotalFondo, cuotapartesTotales, origen: "manual" },
        update: { valorTotalFondo, cuotapartesTotales, origen: "manual" },
      });
    }
  });
  updateTag(FONDO_DATA_TAG);

  await registrarAuditoria({
    actorId: admin.id,
    actorEmail: admin.email ?? "",
    accion: navExistente ? "editar_valuacion" : "crear_valuacion",
    entidad: "fund_nav",
    detalle: {
      fundId,
      fecha,
      valorCuotaparte,
      valorTotalFondo: valorTotalFondo ?? null,
      cuotapartesTotales: cuotapartesTotales ?? null,
      antes: navExistente ? { valorCuotaparte: navExistente.valorCuotaparte.toNumber(), origen: navExistente.origen } : null,
    },
  });
  return { ok: true };
}

export async function eliminarValuacion(fundId: string, fecha: Date): Promise<SimpleResult> {
  const admin = await requireAdmin();

  const [nav, snapshot] = await Promise.all([
    prisma.fundNav.findUnique({ where: { fundId_fecha: { fundId, fecha } } }),
    prisma.fundSnapshot.findUnique({ where: { fundId_fecha: { fundId, fecha } } }),
  ]);
  if (!nav && !snapshot) return { ok: false, error: "La valuación no existe." };

  if (nav?.origen === "excel" || snapshot?.origen === "excel") {
    return {
      ok: false,
      error: "Esta valuación viene del Excel: quitala en el Excel y volvé a importarlo (si no, reaparece en la próxima importación).",
    };
  }

  if (await fechaNavAfectaComisionAplicada(fundId, fecha)) {
    return {
      ok: false,
      error: "Esta fecha ya fue usada en un cobro de comisión aplicado y no se puede eliminar.",
    };
  }

  // Sin valor de cuotaparte en su fecha, un movimiento queda sin cuotapartes
  // (el dashboard lo ignora en silencio) y una posicion sin respaldo.
  const [movimientos, posiciones] = await Promise.all([
    prisma.clientMovement.count({ where: { fundId, fecha } }),
    prisma.position.count({ where: { fundId, fecha } }),
  ]);
  if (movimientos > 0 || posiciones > 0) {
    const partes = [
      movimientos > 0 ? `${movimientos} movimiento${movimientos === 1 ? "" : "s"}` : null,
      posiciones > 0 ? `${posiciones} posición${posiciones === 1 ? "" : "es"}` : null,
    ].filter(Boolean);
    return {
      ok: false,
      error: `No se puede eliminar: esa fecha todavía tiene ${partes.join(" y ")}. Eliminalos o movelos primero.`,
    };
  }

  await prisma.$transaction([
    prisma.fundNav.deleteMany({ where: { fundId, fecha } }),
    prisma.fundSnapshot.deleteMany({ where: { fundId, fecha } }),
  ]);
  updateTag(FONDO_DATA_TAG);

  await registrarAuditoria({
    actorId: admin.id,
    actorEmail: admin.email ?? "",
    accion: "eliminar_valuacion",
    entidad: "fund_nav",
    detalle: { fundId, fecha },
  });
  return { ok: true };
}

import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "./auth";
import { registrarAuditoria } from "./audit";
import { movimientoAfectaComisionAplicada } from "./comisiones";
import { existeValuacion } from "./valuaciones";

export type SimpleResult = { ok: true } | { ok: false; error: string };

const MSG_SIN_VALUACION =
  "No hay una valuación (valor de cuotaparte) cargada para esa fecha. Cargala primero en Valuaciones: sin ella no se pueden calcular las cuotapartes del movimiento.";

// Lo que vino de un Excel se corrige en el Excel: el importador lo
// reemplaza por completo en cada carga, asi que editarlo o borrarlo aca
// duplicaria el movimiento (si se edita) o lo haria reaparecer (si se
// borra). Ver src/lib/excel/reconciliar.ts.
const MSG_PERIODO_COBRADO =
  "Esa fecha cae dentro de un período de comisión ya aplicado para este cliente: agregar, mover o editar movimientos ahí cambiaría las cuotapartes sobre las que ya se cobró.";

const MSG_ORIGEN_EXCEL =
  "Este movimiento viene del Excel: corregilo o quitalo en el Excel y volvé a importarlo.";

export async function listarMovimientos(fundId: string) {
  await requireAdmin();
  return prisma.clientMovement.findMany({
    where: { fundId },
    include: { client: { select: { id: true, nombre: true, clienteId: true } } },
    orderBy: { fecha: "desc" },
  });
}

const MovimientoInput = z.object({
  clientId: z.string({ error: "Elegí un cliente." }).uuid({ error: "Cliente inválido." }),
  fecha: z.coerce.date({ error: "La fecha no es válida." }),
  tipo: z.enum(["aporte", "retiro"], { error: 'Debe ser "aporte" o "retiro".' }),
  monto: z.coerce.number({ error: "El monto debe ser un número." }).positive({ error: "El monto debe ser mayor a 0." }),
});

export async function crearMovimiento(fundId: string, input: unknown): Promise<SimpleResult> {
  const admin = await requireAdmin();
  const parsed = MovimientoInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const { clientId, fecha, tipo, monto } = parsed.data;

  const cliente = await prisma.client.findUnique({ where: { id: clientId } });
  if (!cliente) return { ok: false, error: "El cliente no existe." };

  if (!(await existeValuacion(fundId, fecha))) return { ok: false, error: MSG_SIN_VALUACION };
  if (await movimientoAfectaComisionAplicada(clientId, fundId, fecha)) {
    return { ok: false, error: MSG_PERIODO_COBRADO };
  }

  const movimiento = await prisma.$transaction(async (tx) => {
    await tx.clientFund.upsert({
      where: { clientId_fundId: { clientId, fundId } },
      create: { clientId, fundId },
      update: {},
    });
    return tx.clientMovement.create({ data: { clientId, fundId, fecha, tipo, monto, origen: "manual" } });
  });

  await registrarAuditoria({
    actorId: admin.id,
    actorEmail: admin.email ?? "",
    accion: "crear_movimiento",
    entidad: "client_movement",
    entidadId: movimiento.id,
    detalle: { clienteId: cliente.clienteId, fundId, fecha, tipo, monto },
  });
  return { ok: true };
}

export async function editarMovimiento(id: string, input: unknown): Promise<SimpleResult> {
  const admin = await requireAdmin();
  const parsed = MovimientoInput.omit({ clientId: true }).safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const antes = await prisma.clientMovement.findUnique({ where: { id } });
  if (!antes) return { ok: false, error: "El movimiento no existe." };
  if (antes.origen !== "manual") return { ok: false, error: MSG_ORIGEN_EXCEL };

  if (await movimientoAfectaComisionAplicada(antes.clientId, antes.fundId, antes.fecha)) {
    return {
      ok: false,
      error: "Este movimiento ya fue usado en un cobro de comisión aplicado y no se puede editar.",
    };
  }

  const { fecha, tipo, monto } = parsed.data;
  if (!(await existeValuacion(antes.fundId, fecha))) return { ok: false, error: MSG_SIN_VALUACION };
  if (await movimientoAfectaComisionAplicada(antes.clientId, antes.fundId, fecha)) {
    return { ok: false, error: MSG_PERIODO_COBRADO };
  }
  await prisma.clientMovement.update({ where: { id }, data: { fecha, tipo, monto } });

  await registrarAuditoria({
    actorId: admin.id,
    actorEmail: admin.email ?? "",
    accion: "editar_movimiento",
    entidad: "client_movement",
    entidadId: id,
    detalle: {
      antes: { fecha: antes.fecha, tipo: antes.tipo, monto: antes.monto.toNumber() },
      despues: { fecha, tipo, monto },
    },
  });
  return { ok: true };
}

export async function eliminarMovimiento(id: string): Promise<SimpleResult> {
  const admin = await requireAdmin();

  const movimiento = await prisma.clientMovement.findUnique({ where: { id } });
  if (!movimiento) return { ok: false, error: "El movimiento no existe." };
  if (movimiento.origen !== "manual") return { ok: false, error: MSG_ORIGEN_EXCEL };

  if (await movimientoAfectaComisionAplicada(movimiento.clientId, movimiento.fundId, movimiento.fecha)) {
    return {
      ok: false,
      error: "Este movimiento ya fue usado en un cobro de comisión aplicado y no se puede eliminar.",
    };
  }

  await prisma.clientMovement.delete({ where: { id } });

  await registrarAuditoria({
    actorId: admin.id,
    actorEmail: admin.email ?? "",
    accion: "eliminar_movimiento",
    entidad: "client_movement",
    entidadId: id,
    detalle: {
      clientId: movimiento.clientId,
      fundId: movimiento.fundId,
      fecha: movimiento.fecha,
      tipo: movimiento.tipo,
      monto: movimiento.monto.toNumber(),
    },
  });
  return { ok: true };
}

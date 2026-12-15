import type { Metadata } from "next";
import { getMiInversion } from "@/data/inversion";
import { listarCobrosFeeCliente } from "@/data/comisiones";
import { ClientTopbar } from "@/components/client-topbar";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [data, cobrosFee] = await Promise.all([
    getMiInversion(),
    listarCobrosFeeCliente(),
  ]);

  return (
    <>
      <ClientTopbar nombre={data.nombre} fechaCorte={data.fondo.fechaCorte} />
      <DashboardView data={data} cobrosFee={cobrosFee} />
    </>
  );
}

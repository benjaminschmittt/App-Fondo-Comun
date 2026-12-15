"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { money, pct, numero, fechaCorta, fechaLarga, bytes } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { ChartCard, chartAxisTick, chartGridProps, chartTooltipStyle } from "@/components/chart-card";
import { DataTable, type DataTableColumn } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import type { MiInversion } from "@/data/inversion";
import type { listarDocumentosCliente } from "@/data/documentos";
import type { listarCobrosFeeCliente } from "@/data/comisiones";
import { DocumentDownloadButton } from "./document-download-button";

type Posicion = MiInversion["fondo"]["positions"][number];
type Movimiento = MiInversion["movimientos"][number];
type Documento = Awaited<ReturnType<typeof listarDocumentosCliente>>[number];
type CobroFee = Awaited<ReturnType<typeof listarCobrosFeeCliente>>[number];

const pctONada = (valor: number | null) => (valor == null ? "—" : pct(valor));

// Marca solo el ultimo punto de la serie: el valor "de hoy" es el dato que
// importa, el resto de los puntos son ruido sobre una linea fina.
function ultimoPunto(ultimoIndice: number) {
  return function UltimoPunto(props: { cx?: number; cy?: number; index?: number; stroke?: string }) {
    const { cx, cy, index, stroke } = props;
    if (index !== ultimoIndice || cx == null || cy == null) return <g key={`p-${index}`} />;
    return (
      <circle
        key={`p-${index}`}
        cx={cx}
        cy={cy}
        r={4}
        fill="var(--paper)"
        stroke={stroke ?? "var(--ink)"}
        strokeWidth={1.5}
      />
    );
  };
}

export function DashboardView({
  data,
  documentos,
  cobrosFee,
}: {
  data: MiInversion;
  documentos: Documento[];
  cobrosFee: CobroFee[];
}) {
  const [breakdown, setBreakdown] = useState<"tipo" | "sector">("tipo");

  const nav = data.fondo.navSeries;
  const navActual = nav[nav.length - 1]?.valorCuotaparte ?? 0;
  const navAnterior = nav[nav.length - 2]?.valorCuotaparte ?? navActual;
  const navVar = navAnterior > 0 ? (navActual - navAnterior) / navAnterior : 0;

  const serieChart = useMemo(
    () => data.serie.map((p) => ({ ...p, label: fechaCorta(p.fecha) })),
    [data.serie]
  );

  const navChart = useMemo(
    () => nav.map((p) => ({ ...p, label: fechaCorta(p.fecha) })),
    [nav]
  );

  const composicion = useMemo(() => {
    const key = breakdown === "tipo" ? "tipoInstrumento" : "sector";
    const map = new Map<string, number>();
    for (const p of data.fondo.positions) {
      map.set(p[key], (map.get(p[key]) ?? 0) + p.valorMercado);
    }
    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [breakdown, data.fondo.positions]);

  const composicionTotal = composicion.reduce((s, x) => s + x.value, 0);

  const bardata = useMemo(
    () =>
      [...data.fondo.positions]
        .sort((a, b) => b.valorMercado - a.valorMercado)
        .map((p) => ({ name: p.ticker, valor: p.valorMercado })),
    [data.fondo.positions]
  );

  const posicionesOrdenadas = useMemo(
    () => [...data.fondo.positions].sort((a, b) => b.valorMercado - a.valorMercado),
    [data.fondo.positions]
  );

  const positionColumns: DataTableColumn<Posicion>[] = [
    {
      key: "activo",
      header: "Activo",
      render: (p) => (
        <>
          <strong className="font-semibold text-foreground">{p.ticker}</strong>{" "}
          <span className="text-muted-foreground">· {p.nombre}</span>
        </>
      ),
    },
    {
      key: "tipo",
      header: "Tipo",
      render: (p) => <span className="text-muted-foreground">{p.tipoInstrumento}</span>,
    },
    {
      key: "valor",
      header: "Valor",
      align: "right",
      render: (p) => money(p.valorMercado),
    },
    {
      key: "pct",
      header: "%",
      align: "right",
      render: (p) => (
        <span className="text-muted-foreground">
          {data.fondo.valorTotalFondo > 0
            ? numero((p.valorMercado / data.fondo.valorTotalFondo) * 100, 1)
            : "0,0"}
          %
        </span>
      ),
    },
  ];

  const movementColumns: DataTableColumn<Movimiento & { idx: number }>[] = [
    { key: "fecha", header: "Fecha", render: (mv) => fechaCorta(mv.fecha) },
    {
      key: "tipo",
      header: "Tipo",
      render: (mv) => (
        <StatusBadge tone={mv.tipo === "aporte" ? "pos" : "neg"}>{mv.tipo}</StatusBadge>
      ),
    },
    { key: "monto", header: "Monto", align: "right", render: (mv) => money(mv.monto) },
    {
      key: "cuotapartes",
      header: "Cuotapartes",
      align: "right",
      render: (mv) => <span className="text-muted-foreground">{numero(mv.cuotapartes)}</span>,
    },
  ];

  const documentColumns: DataTableColumn<Documento>[] = [
    {
      key: "nombre",
      header: "Nombre",
      render: (d) => <span className="font-medium text-foreground">{d.nombre}</span>,
    },
    {
      key: "fecha",
      header: "Fecha",
      render: (d) => <span className="text-muted-foreground">{fechaLarga(d.createdAt)}</span>,
    },
    {
      key: "tamanio",
      header: "Tamaño",
      align: "right",
      render: (d) => <span className="text-muted-foreground">{bytes(d.tamanioBytes)}</span>,
    },
    {
      key: "accion",
      header: "",
      align: "right",
      render: (d) => <DocumentDownloadButton id={d.id} nombre={d.nombre} />,
    },
  ];

  const feeColumns: DataTableColumn<CobroFee>[] = [
    {
      key: "periodo",
      header: "Período",
      render: (c) => (
        <span className="font-medium text-foreground">
          Comisión de performance — {fechaCorta(c.periodoInicio)} a {fechaCorta(c.periodoFin)}
        </span>
      ),
    },
    {
      key: "monto",
      header: "Monto",
      align: "right",
      render: (c) => money(c.monto),
    },
    {
      key: "cuotapartes",
      header: "Cuotapartes descontadas",
      align: "right",
      render: (c) => <span className="text-muted-foreground">{numero(c.cuotapartes)}</span>,
    },
  ];

  const { rendimiento } = data.fondo;
  const resultadoTone = data.resultado >= 0 ? "text-pos" : "text-neg";

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10 md:px-8 md:py-12">
      <h1 className="sr-only">Tu inversión</h1>

      {/* Resumen: quien, a que fecha, y la cifra que importa */}
      <section id="resumen" className="grid scroll-mt-6 gap-8 lg:grid-cols-[220px_1fr] lg:gap-14">
        <dl className="space-y-5">
          <div>
            <dt className="text-sm text-muted-foreground">Titular</dt>
            <dd className="mt-0.5 text-base font-medium text-foreground">{data.nombre}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Valuación al</dt>
            <dd className="mt-0.5 text-base font-medium text-foreground">
              {data.fondo.fechaCorte ? fechaLarga(data.fondo.fechaCorte) : "—"}
            </dd>
          </div>
        </dl>

        <div>
          <div className="text-sm text-muted-foreground">Valor de tu inversión</div>
          <div className="tnum mt-1 font-heading text-[56px] leading-none tracking-tight text-foreground sm:text-[80px]">
            {money(data.valorActual)}
          </div>
          <p className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-[15px]">
            <span className={resultadoTone}>
              {(data.resultado >= 0 ? "+ " : "") + money(data.resultado)} (
              {pct(data.resultadoPct)} sobre tus aportes netos)
            </span>
            {data.rentabilidadAnualizada != null && (
              <span className="text-muted-foreground">
                Rentabilidad anualizada (TIR){" "}
                <span className="tnum font-medium text-foreground">
                  {pct(data.rentabilidadAnualizada)}
                </span>
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Indicadores en una fila separada por reglas */}
      <div className="mt-10 grid grid-cols-2 border-y border-foreground/80 lg:grid-cols-4">
        <MetricCard
          label="Valor de la cuotaparte"
          value={money(navActual, 2)}
          sub={pct(navVar) + " vs. corte anterior"}
          subTone={navVar >= 0 ? "pos" : "neg"}
        />
        <MetricCard
          label="Tus cuotapartes"
          value={numero(data.cuotapartes)}
          sub={`sobre ${numero(data.fondo.cuotapartesTotales, 0)} totales`}
        />
        <MetricCard
          label="Aportes netos"
          value={money(data.aportesNetos)}
          sub="capital invertido"
        />
        <MetricCard
          label="Rendimiento del fondo"
          value={pctONada(rendimiento.acumulado)}
          sub={
            rendimiento.acumulado == null
              ? "sin histórico suficiente"
              : `acumulado · mensual ${pctONada(rendimiento.mensual)} · trimestral ${pctONada(rendimiento.trimestral)}`
          }
        />
      </div>

      {/* Evolución y composición */}
      <div className="mt-14 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <ChartCard title="Evolución de tu inversión">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={serieChart} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="label" minTickGap={20} tick={chartAxisTick} axisLine={{ stroke: "var(--ink)" }} tickLine={false} />
              <YAxis
                tick={chartAxisTick}
                axisLine={false}
                tickLine={false}
                width={64}
                tickFormatter={(v: number) =>
                  "$" + new Intl.NumberFormat("es-AR", { notation: "compact" }).format(v)
                }
              />
              <Tooltip formatter={(v) => [money(Number(v)), "Valor"]} contentStyle={chartTooltipStyle} />
              <Line
                type="linear"
                dataKey="valorInversion"
                stroke="var(--ink)"
                strokeWidth={1.5}
                dot={ultimoPunto(serieChart.length - 1)}
                activeDot={{ r: 4, fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: 1.5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Composición del fondo"
          action={
            <div className="flex gap-4 text-sm">
              {(["tipo", "sector"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={breakdown === b}
                  onClick={() => setBreakdown(b)}
                  className={cn(
                    "cursor-pointer border-b pb-0.5 transition-colors",
                    breakdown === b
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {b === "tipo" ? "Por tipo" : "Por sector"}
                </button>
              ))}
            </div>
          }
        >
          {composicion.length === 0 ? (
            <p className="border-y border-border py-8 text-center text-sm text-muted-foreground">
              El fondo todavía no tiene posiciones cargadas.
            </p>
          ) : (
            <ul>
              {composicion.map((c) => {
                const parte = composicionTotal > 0 ? (c.value / composicionTotal) * 100 : 0;
                return (
                  <li key={c.name} className="border-t border-border py-3 first:border-t-0 first:pt-0">
                    <div className="flex items-baseline justify-between gap-4 text-[15px]">
                      <span className="text-foreground">{c.name}</span>
                      <span className="tnum text-foreground">{numero(parte, 1)} %</span>
                    </div>
                    <div className="mt-2 h-[3px] bg-border">
                      <div className="h-full bg-foreground" style={{ width: `${parte}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </ChartCard>
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <ChartCard title="Evolución del valor de la cuotaparte">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={navChart} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="label" minTickGap={20} tick={chartAxisTick} axisLine={{ stroke: "var(--ink)" }} tickLine={false} />
              <YAxis
                tick={chartAxisTick}
                axisLine={false}
                tickLine={false}
                width={52}
                domain={["dataMin - 4", "dataMax + 4"]}
                tickFormatter={(v: number) => numero(v, 0)}
              />
              <Tooltip
                formatter={(v) => [money(Number(v), 2), "Cuotaparte"]}
                contentStyle={chartTooltipStyle}
              />
              <Line
                type="linear"
                dataKey="valorCuotaparte"
                stroke="var(--green)"
                strokeWidth={1.5}
                dot={ultimoPunto(navChart.length - 1)}
                activeDot={{ r: 4, fill: "var(--paper)", stroke: "var(--green)", strokeWidth: 1.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Principales posiciones del fondo">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={bardata} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="name" minTickGap={20} tick={chartAxisTick} axisLine={{ stroke: "var(--ink)" }} tickLine={false} />
              <YAxis
                tick={chartAxisTick}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v: number) =>
                  "$" + new Intl.NumberFormat("es-AR", { notation: "compact" }).format(v)
                }
              />
              <Tooltip
                formatter={(v) => [money(Number(v)), "Valor"]}
                contentStyle={chartTooltipStyle}
                cursor={{ fill: "var(--paper-sunk)" }}
              />
              <Bar dataKey="valor" fill="var(--green)" maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <SectionCard title="Posiciones actuales del fondo">
          <DataTable
            columns={positionColumns}
            rows={posicionesOrdenadas}
            rowKey={(p) => p.ticker}
            emptyTitle="Sin posiciones"
            emptyDescription="El fondo todavia no tiene posiciones cargadas."
          />
        </SectionCard>

        <SectionCard title="Tus movimientos">
          <DataTable
            columns={movementColumns}
            rows={data.movimientos.map((mv, idx) => ({ ...mv, idx }))}
            rowKey={(mv) => mv.idx}
            emptyTitle="Sin movimientos"
            emptyDescription="Todavia no registras aportes ni retiros."
          />
        </SectionCard>
      </div>

      <SectionCard id="documentos" title="Documentos" className="mt-14">
        <DataTable
          columns={documentColumns}
          rows={documentos}
          rowKey={(d) => d.id}
          emptyTitle="Sin documentos"
          emptyDescription="Todavía no hay documentos de respaldo cargados para este fondo."
        />
      </SectionCard>

      {cobrosFee.length > 0 && (
        <SectionCard title="Comisiones" className="mt-14">
          <DataTable columns={feeColumns} rows={cobrosFee} rowKey={(c) => c.id} />
        </SectionCard>
      )}

      <footer className="mt-14 border-t border-border pt-5">
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          El rendimiento del fondo es Time-Weighted Return (TWR): no lo afectan los aportes/retiros de
          los clientes. Tu rentabilidad anualizada (TIR) sí considera cuándo aportaste cada peso. Ninguno
          constituye asesoramiento financiero.
        </p>
      </footer>
    </main>
  );
}

import { SectionCard } from "@/components/section-card";

// Estilos compartidos para Recharts — lineas finas sobre el papel, sin
// relleno ni sombras, tomados de los tokens del sistema de diseño.
export const chartTooltipStyle: React.CSSProperties = {
  borderRadius: 0,
  border: "1px solid var(--rule-strong)",
  fontSize: 13,
  boxShadow: "none",
  background: "var(--paper-raised)",
  color: "var(--ink)",
};

export const chartAxisTick = { fontSize: 12, fill: "var(--ink-soft)" };

export const chartGridProps = {
  stroke: "var(--rule)",
  vertical: false,
} as const;

export function ChartCard({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <SectionCard title={title} action={action} className={className}>
      {children}
    </SectionCard>
  );
}

import { cn } from "@/lib/utils";

const SUB_TONE_CLASS = {
  pos: "text-pos",
  neg: "text-neg",
  muted: "text-muted-foreground",
} as const;

// Celda de una fila de indicadores separada por lineas finas (ver el
// dashboard): etiqueta chica, cifra en serif, una linea de contexto.
// Sin caja propia — la fila que la contiene pone las reglas.
export function MetricCard({
  label,
  value,
  sub,
  subTone = "muted",
  className,
}: {
  label: string;
  value: string;
  sub?: string;
  subTone?: keyof typeof SUB_TONE_CLASS;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-l border-border py-5 pl-5 first:border-l-0 first:pl-0 max-lg:odd:border-l-0 max-lg:odd:pl-0 max-lg:nth-[n+3]:border-t",
        className
      )}
    >
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="tnum mt-1 font-heading text-[28px] leading-tight text-foreground">
        {value}
      </div>
      {sub && (
        <div className={cn("tnum mt-1 text-[13px]", SUB_TONE_CLASS[subTone])}>
          {sub}
        </div>
      )}
    </div>
  );
}

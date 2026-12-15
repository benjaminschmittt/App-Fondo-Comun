import { cn } from "@/lib/utils";

// Estado en texto plano con un marcador cuadrado: nada de pildoras de color.
// El color lo da el tono; el contraste de cada uno sobre el papel supera 4.5:1.
const TONE_CLASS = {
  pos: "text-pos",
  neg: "text-neg",
  warn: "text-warn",
  muted: "text-muted-foreground",
} as const;

export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: keyof typeof TONE_CLASS;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium",
        TONE_CLASS[tone],
        className
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 bg-current" />
      <span className="inline-block first-letter:uppercase">{children}</span>
    </span>
  );
}

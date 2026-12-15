import { cn } from "@/lib/utils";

// Seccion del "estado de cuenta": una regla de tinta arriba, titulo en serif
// y el contenido directamente sobre el papel. Sin caja, sin sombra.
// (El nombre es historico: antes era una card.)
export function SectionCard({
  id,
  title,
  action,
  children,
  className,
}: {
  id?: string;
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn("min-w-0 scroll-mt-6 border-t border-foreground/80 pt-5", className)}
    >
      {(title || action) && (
        <div className="mb-5 flex items-baseline justify-between gap-4">
          {title && (
            <h2 className="font-heading text-2xl leading-tight text-foreground">
              {title}
            </h2>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

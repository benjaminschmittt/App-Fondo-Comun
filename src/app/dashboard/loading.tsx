import { Skeleton } from "@/components/ui/skeleton";

// Esqueleto con la misma estructura que el dashboard: cabecera, bloque de
// cifra principal, fila de indicadores y secciones.
export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-foreground/80">
        <div className="mx-auto flex max-w-[1160px] items-baseline justify-between px-5 py-5 md:px-8">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>

      <main className="mx-auto max-w-[1160px] px-5 py-10 md:px-8">
        <div className="mb-10 grid gap-8 lg:grid-cols-[220px_1fr]">
          <div className="space-y-4">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-20 w-full max-w-lg" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <Skeleton className="mb-10 h-24 w-full" />
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </main>
    </div>
  );
}

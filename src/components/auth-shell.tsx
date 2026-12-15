import { cn } from "@/lib/utils";

// Marco de las pantallas sin sesion (login, recuperar, 2FA, errores):
// la misma cabecera de siempre y una columna de lectura. Funciona tanto en
// server como en client components (es solo presentacion).
export function AuthHeader() {
  return (
    <header className="border-b border-foreground/80">
      <div className="mx-auto flex max-w-[1160px] items-baseline gap-3 px-5 py-5 md:px-8">
        <span className="font-heading text-2xl leading-none whitespace-nowrap text-foreground">
          Fondo Privado
        </span>
        <span className="text-sm text-muted-foreground">Portal de clientes</span>
      </div>
    </header>
  );
}

export function AuthShell({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AuthHeader />
      <main className="flex flex-1 justify-center px-5 py-14 md:items-center md:py-20">
        <div className={cn("w-full max-w-100", className)}>
          <h1 className="font-heading text-[32px] leading-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </main>
    </div>
  );
}

import { logout } from "@/app/actions";

const LINK =
  "text-foreground underline-offset-4 hover:underline focus-visible:underline";

export function ClientTopbar() {
  return (
    <header className="border-b border-foreground/80">
      <div className="mx-auto flex max-w-[1160px] items-baseline justify-between gap-6 px-5 py-5 md:px-8">
        <div className="flex items-baseline gap-3">
          <span className="font-heading text-[22px] leading-none whitespace-nowrap text-foreground sm:text-2xl">
            Fondo Privado
          </span>
          <span className="hidden text-sm text-muted-foreground sm:inline">
            Portal de clientes
          </span>
        </div>
        <nav aria-label="Principal" className="flex items-baseline gap-4 text-sm sm:gap-5">
          <a href="#resumen" className={LINK}>
            Resumen
          </a>
          <a href="#documentos" className={`${LINK} hidden sm:inline`}>
            Documentos
          </a>
          <a href="/dashboard/reporte" download className={LINK}>
            Reporte
          </a>
          <form action={logout} className="inline">
            <button
              type="submit"
              className="cursor-pointer text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:underline"
            >
              Salir
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}

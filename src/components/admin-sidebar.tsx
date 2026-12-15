"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { logout } from "@/app/actions";

const NAV_ITEMS = [
  { href: "/admin", label: "Clientes" },
  { href: "/admin/movimientos", label: "Movimientos" },
  { href: "/admin/posiciones", label: "Posiciones" },
  { href: "/admin/valuaciones", label: "Valuaciones" },
  { href: "/admin/importar", label: "Importar Excel" },
  { href: "/admin/documentos", label: "Documentos" },
  { href: "/admin/comisiones", label: "Comisiones" },
  { href: "/admin/auditoria", label: "Auditoría" },
];

// Item del indice: sin caja ni icono; el activo lleva una regla verde a la
// izquierda y negrita.
const ITEM_CLASS =
  "h-9 rounded-none px-3 text-[15px] hover:bg-foreground/5 data-active:font-semibold data-active:shadow-[inset_2px_0_0_var(--green)]";

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentLabel =
    NAV_ITEMS.find((item) => item.href === pathname)?.label ?? "Administración";

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader className="px-4 pt-6 pb-5">
          <div className="font-heading text-2xl leading-none text-foreground">
            Fondo Privado
          </div>
          <div className="mt-1.5 text-sm text-muted-foreground">
            Administración
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      className={ITEM_CLASS}
                    >
                      <Link href={item.href}>
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="gap-1 border-t border-sidebar-border px-4 py-4">
          <div className="truncate text-sm text-muted-foreground">{email}</div>
          <form action={logout}>
            <button
              type="submit"
              className="cursor-pointer text-sm text-foreground underline-offset-4 hover:underline"
            >
              Salir
            </button>
          </form>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-3 border-b border-foreground/80 px-4 py-3 md:hidden">
          <SidebarTrigger />
          <span className="font-heading text-lg text-foreground">
            {currentLabel}
          </span>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

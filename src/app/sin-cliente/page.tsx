import type { Metadata } from "next";
import { requireUser } from "@/data/auth";
import { logout } from "@/app/actions";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sin inversión vinculada" };

// Pagina de destino para un usuario autenticado que no tiene (o ya no
// tiene) un cliente activo vinculado a su email. No es una ruta privada
// segun proxy.ts (no empieza con /dashboard ni /admin), asi que no hay
// riesgo de que el proxy la rebote — evita el ping-pong con /login.
export default async function SinClientePage() {
  await requireUser();

  return (
    <AuthShell
      title="Tu cuenta no tiene una inversión vinculada"
      description="Esta cuenta inició sesión correctamente, pero no está asociada a ningún cliente activo del fondo. Contactá al administrador si pensás que esto es un error."
    >
      <form action={logout}>
        <Button type="submit" size="lg">
          Cerrar sesión
        </Button>
      </form>
    </AuthShell>
  );
}

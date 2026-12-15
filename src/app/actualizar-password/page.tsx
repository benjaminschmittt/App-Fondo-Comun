import type { Metadata } from "next";
import { requireUser } from "@/data/auth";
import { AuthShell } from "@/components/auth-shell";
import { UpdatePasswordForm } from "./update-password-form";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default async function ActualizarPasswordPage() {
  await requireUser();

  return (
    <AuthShell title="Elegí tu nueva contraseña" description="Mínimo 8 caracteres.">
      <UpdatePasswordForm />
    </AuthShell>
  );
}

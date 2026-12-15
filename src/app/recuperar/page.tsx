import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { RecoverForm } from "./recover-form";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function RecuperarPage() {
  return (
    <AuthShell
      title="Recuperar contraseña"
      description="Ingresá tu email y te enviamos un link para elegir una nueva contraseña."
    >
      <RecoverForm />
    </AuthShell>
  );
}

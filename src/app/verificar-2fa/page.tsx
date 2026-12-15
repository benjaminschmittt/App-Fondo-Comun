import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/data/auth";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/components/auth-shell";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = { title: "Verificación en dos pasos" };

export default async function Verificar2FAPage() {
  const user = await requireUser();
  if (user.app_metadata?.role !== "admin") {
    redirect("/dashboard");
  }

  const supabase = await createClient();

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.currentLevel === aal.nextLevel) {
    // Ya esta al nivel que corresponde (aal2, o no tiene 2FA todavia).
    redirect("/admin");
  }

  const { data: factors } = await supabase.auth.mfa.listFactors();
  if (!factors || factors.totp.length === 0) {
    redirect("/configurar-2fa");
  }

  return (
    <AuthShell
      title="Verificación en dos pasos"
      description="Ingresá el código de tu app autenticadora para continuar."
    >
      <VerifyForm />
    </AuthShell>
  );
}

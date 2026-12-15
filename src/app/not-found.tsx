import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <AuthShell
      title="Página no encontrada"
      description="La página que buscás no existe o se movió."
    >
      <Button asChild size="lg">
        <Link href="/dashboard">Volver al inicio</Link>
      </Button>
    </AuthShell>
  );
}

import type { Metadata } from "next";
import { AuthHeader } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AuthHeader />

      <main className="flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-[1160px] gap-12 px-5 py-14 md:px-8 lg:grid-cols-[1fr_400px] lg:gap-24 lg:py-20">
          <div className="max-w-xl self-center">
            <h1 className="font-heading text-[44px] leading-[1.08] text-foreground sm:text-[56px]">
              Tu inversión, con el detalle completo.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              El valor de tu participación, tus cuotapartes y los movimientos de tu
              cuenta, al último corte del fondo.
            </p>
          </div>

          <div className="lg:border-l lg:border-border lg:pl-16">
            <h2 className="font-heading text-2xl text-foreground">
              Ingresá a tu cuenta
            </h2>
            <div className="mt-6">
              <LoginForm />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-[1160px] px-5 py-4 text-sm text-muted-foreground md:px-8">
          Acceso exclusivo para clientes del fondo.
        </div>
      </footer>
    </div>
  );
}

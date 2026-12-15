"use client";

import { useActionState } from "react";
import Link from "next/link";
import { solicitarRecuperacion, type RecoverState } from "../login/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: RecoverState = undefined;

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(
    solicitarRecuperacion,
    initialState
  );

  if (state?.ok) {
    return (
      <Alert className="border-pos/30 bg-pos-soft text-pos [&_[data-slot=alert-description]]:text-pos">
        <AlertDescription>
          Si el email existe en nuestro sistema, te enviamos un link para
          restablecer tu contraseña. Revisa tu casilla.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          placeholder="tu@email.com"
        />
      </div>

      {state?.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Enviando..." : "Enviar link de recuperacion"}
      </Button>

      <div>
        <Link
          href="/login"
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Volver al login
        </Link>
      </div>
    </form>
  );
}

"use client";

import { useEffect } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <AuthShell
      title="Algo salió mal"
      description={
        <>
          Ocurrió un error inesperado. Podés intentar de nuevo.
          {error.digest && (
            <>
              <br />
              <span className="text-sm">Referencia: {error.digest}</span>
            </>
          )}
        </>
      }
    >
      <Button onClick={reset} size="lg">
        Reintentar
      </Button>
    </AuthShell>
  );
}

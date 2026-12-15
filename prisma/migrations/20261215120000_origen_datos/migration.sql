-- Distingue lo cargado por el importador de Excel de lo cargado o editado a
-- mano desde el panel admin. Sin este campo, el importador (que reemplaza
-- movimientos/posiciones por completo y hace upsert de clientes y
-- valuaciones) pisaria o borraria en silencio lo hecho a mano — ver "Etapa 4
-- intentada y revertida" en CLAUDE.md. Migracion aditiva: todo lo existente
-- queda como "excel", que es de donde vino.

CREATE TYPE "DataOrigin" AS ENUM ('excel', 'manual');

ALTER TABLE "clients" ADD COLUMN "origen" "DataOrigin" NOT NULL DEFAULT 'excel';
ALTER TABLE "client_movements" ADD COLUMN "origen" "DataOrigin" NOT NULL DEFAULT 'excel';
ALTER TABLE "positions" ADD COLUMN "origen" "DataOrigin" NOT NULL DEFAULT 'excel';
ALTER TABLE "fund_nav" ADD COLUMN "origen" "DataOrigin" NOT NULL DEFAULT 'excel';
ALTER TABLE "fund_snapshot" ADD COLUMN "origen" "DataOrigin" NOT NULL DEFAULT 'excel';

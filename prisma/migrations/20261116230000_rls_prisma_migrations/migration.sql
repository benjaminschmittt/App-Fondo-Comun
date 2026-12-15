-- La tabla interna de Prisma tambien vive en public y Supabase la expone por
-- su API REST. Sin RLS, cualquiera con la anon key podria leer el historial
-- de migraciones. Prisma la escribe con el rol postgres (owner, exento).
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- AquaSelect: incorpora cantidad de cupos por vacante.
-- Ejecutar una sola vez desde Supabase SQL Editor antes de usar la nueva versión.
ALTER TABLE public.vacancies
    ADD COLUMN IF NOT EXISTS cupos INTEGER NOT NULL DEFAULT 1;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'vacancies_cupos_positive'
          AND conrelid = 'public.vacancies'::regclass
    ) THEN
        ALTER TABLE public.vacancies
            ADD CONSTRAINT vacancies_cupos_positive CHECK (cupos BETWEEN 1 AND 10000);
    END IF;
END $$;

-- Migration: Sinkronisasi Tabel Produksi Padi Kecamatan (2021-2025) & Konversi Beras (63,23%)
-- Non-destructive migration untuk dokumentasi & portabilitas kloning database PANCI.

CREATE TABLE IF NOT EXISTS public.produksi_padi_kecamatan (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  tahun integer NOT NULL,
  kecamatan text NOT NULL,
  produksi_gkg numeric(12,2) NOT NULL DEFAULT 0,
  faktor_konversi numeric(5,2) NOT NULL DEFAULT 63.23,
  produksi_beras numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE (tahun, kecamatan)
);

ALTER TABLE public.produksi_padi_kecamatan ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'produksi_padi_kecamatan' AND policyname = 'Public read produksi_padi_kecamatan'
  ) THEN
    CREATE POLICY "Public read produksi_padi_kecamatan"
      ON public.produksi_padi_kecamatan FOR SELECT USING (true);
  END IF;
END $$;

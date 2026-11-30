/**
 * Modul Terpusat Kalkulasi Neraca & Rantai Pasok Beras Kota Cilegon (PANCI)
 * -------------------------------------------------------------------------
 * Sumber Data Resmi:
 * 1. Statistik Pertanian 2025 DKPP Kota Cilegon — Tabel 6 (Produksi Padi GKG per Kecamatan 2021–2025)
 *    & Tabel 7 (Konversi GKG ke Beras 2021–2025 dengan faktor konversi resmi 63,23%).
 * 2. Data Jumlah Penduduk, Konsumsi Beras per Kapita (192,14 gram/kapita/hari), dan
 *    Produksi Beras Lokal 43 Kelurahan Tahun 2025 (public/konsumsi beras 2025).
 * 3. Observasi Lapangan Peta Pasokan Pangan AI Vision & Input Petugas (kamera_cerdas_observasi).
 * 4. Sinkronisasi dinamis dengan tabel Supabase `produksi_beras_data` dan `sp_cache_data`.
 */

import { supabase } from '@/lib/supabase';
import { WILAYAH, isKelurahanMatch, normalizeKelurahanName } from '@/lib/wilayah';
import {
  hitungEstimasiTahunan,
  hitungKalibrasi,
  type Kalibrasi,
} from '@/lib/estimasi-pasokan';
import type { ObservasiRecord } from '@/app/api/kamera-cerdas/observasi/route';

/** Faktor konversi resmi GKG -> Beras Kota Cilegon / Provinsi Banten (63,23%). */
export const KONVERSI_GKG_KE_BERAS_PCT = 63.23;
export const KONVERSI_GKG_KE_BERAS_FACTOR = KONVERSI_GKG_KE_BERAS_PCT / 100;

/** Konsumsi beras per kapita per hari tahun referensi 2025 (gram/kapita/hari). */
export const KONSUMSI_BERAS_GRAM_HARI_DEFAULT = 192.14;

export interface ProduksiTahunanKotaRow {
  tahun: number;
  produksi_gkg: number;
  konversi: number;
  produksi_beras: number;
}

export interface ProduksiKecamatanSeriesPoint {
  tahun: number;
  produksi_gkg_ton: number;
  produksi_beras_ton: number;
}

export interface ProduksiKecamatanRow {
  no: number;
  kecamatan: string;
  series: ProduksiKecamatanSeriesPoint[];
}

export interface NeracaKelurahanRow {
  no: number;
  tahun: number;
  kecamatan: string;
  kelurahan: string;
  jumlah_penduduk: number;
  konsumsi_gram_per_kapita_hari: number;
  produksi_beras_ton: number;
  produksi_gkg_ton: number;
}

export interface NeracaBerasDataset {
  faktorKonversiPct: number;
  faktorKonversi: number;
  tahunReferensiKonsumsi: number;
  konsumsiGramPerKapitaHari: number;
  rekapKotaTahunan: ProduksiTahunanKotaRow[];
  perKecamatan: ProduksiKecamatanRow[];
  perKelurahan: NeracaKelurahanRow[];
  sumberDatabase: 'supabase_live' | 'baseline_terverifikasi';
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Tabel 7 Resmi — Konversi Produksi GKG Menjadi Beras 2021–2025 (Faktor konversi: 63,23%). */
export const BASELINE_TABEL_7_TAHUNAN: ProduksiTahunanKotaRow[] = [
  { tahun: 2021, produksi_gkg: 11687.2, konversi: KONVERSI_GKG_KE_BERAS_PCT, produksi_beras: 7389.82 },
  { tahun: 2022, produksi_gkg: 11400.6, konversi: KONVERSI_GKG_KE_BERAS_PCT, produksi_beras: 7208.60 },
  { tahun: 2023, produksi_gkg: 9852.2,  konversi: KONVERSI_GKG_KE_BERAS_PCT, produksi_beras: 6229.55 },
  { tahun: 2024, produksi_gkg: 10460.8, konversi: KONVERSI_GKG_KE_BERAS_PCT, produksi_beras: 6614.36 },
  { tahun: 2025, produksi_gkg: 13772.3, konversi: KONVERSI_GKG_KE_BERAS_PCT, produksi_beras: 8708.23 },
];

const RAW_TABEL_6: Array<{
  no: number;
  kecamatan: string;
  gkg: Record<number, number>;
}> = [
  { no: 1, kecamatan: 'Ciwandan',   gkg: { 2021: 2127.0, 2022: 1612.2, 2023: 1953.5, 2024: 1932.4, 2025: 3118.1 } },
  { no: 2, kecamatan: 'Citangkil',  gkg: { 2021: 1991.3, 2022: 2124.8, 2023: 1408.0, 2024: 1387.4, 2025: 1363.0 } },
  { no: 3, kecamatan: 'Pulo Merak', gkg: { 2021: 233.3,  2022: 143.3,  2023: 156.5,  2024: 143.8,  2025: 110.2  } },
  { no: 4, kecamatan: 'Purwakarta', gkg: { 2021: 1134.4, 2022: 978.3,  2023: 1080.6, 2024: 1285.4, 2025: 1629.8 } },
  { no: 5, kecamatan: 'Gerogol',    gkg: { 2021: 869.0,  2022: 1092.6, 2023: 905.4,  2024: 782.5,  2025: 652.0  } },
  { no: 6, kecamatan: 'Cilegon',    gkg: { 2021: 437.0,  2022: 309.7,  2023: 457.1,  2024: 408.3,  2025: 473.0  } },
  { no: 7, kecamatan: 'Jombang',    gkg: { 2021: 3105.6, 2022: 2478.4, 2023: 1943.0, 2024: 2661.0, 2025: 4298.4 } },
  { no: 8, kecamatan: 'Cibeber',    gkg: { 2021: 1789.6, 2022: 2661.3, 2023: 1948.1, 2024: 1860.0, 2025: 2127.8 } },
];

/** Tabel 6 Resmi — Produksi Padi Sawah (GKG & Konversi Beras 63,23%) per Kecamatan 2021–2025. */
export const BASELINE_TABEL_6_KECAMATAN: ProduksiKecamatanRow[] = RAW_TABEL_6.map((item) => ({
  no: item.no,
  kecamatan: item.kecamatan,
  series: [2021, 2022, 2023, 2024, 2025].map((tahun) => {
    const gkg = item.gkg[tahun] || 0;
    return {
      tahun,
      produksi_gkg_ton: gkg,
      produksi_beras_ton: r2(gkg * KONVERSI_GKG_KE_BERAS_FACTOR),
    };
  }),
}));

/**
 * Data Terverifikasi 43 Kelurahan Tahun 2025 (`jumlah penduduk dan konsumsi beras.xlsx`).
 * Catatan penting hasil audit: nilai kolom ke-9 pada file Excel (total 8.708,22 Ton) sudah
 * merupakan Beras Bersih hasil konversi 63,23% dari Tabel 6 (13.772,3 Ton GKG), sehingga
 * TIDAK dikalikan 63,23% dua kali. Nilai GKG kelurahan diturunkan kembali dengan dibagi 0,6323.
 */
const RAW_KELURAHAN_2025: Array<[string, string, number, number]> = [
  // [Kecamatan, Kelurahan, Penduduk 2025, Produksi Beras Bersih Ton 2025]
  ['Ciwandan', 'Gunung Sugih', 6708, 120.59],
  ['Ciwandan', 'Kepuh', 9416, 452.09],
  ['Ciwandan', 'Randakari', 10021, 318.71],
  ['Ciwandan', 'Tegal Ratu', 12212, 591.13],
  ['Ciwandan', 'Banjar Negara', 8547, 235.07],
  ['Ciwandan', 'Kubangsari', 8279, 253.98],
  ['Citangkil', 'Deringo', 10780, 90.47],
  ['Citangkil', 'Lebak Denok', 12665, 185.91],
  ['Citangkil', 'Taman Baru', 10131, 288.58],
  ['Citangkil', 'Citangkil', 16666, 0],
  ['Citangkil', 'Kebonsari', 13300, 87.31],
  ['Citangkil', 'Warnasari', 14647, 63.68],
  ['Citangkil', 'Samangraya', 10831, 145.87],
  ['Pulo Merak', 'Mekarsari', 13735, 0],
  ['Pulo Merak', 'Tamansari', 16094, 0],
  ['Pulo Merak', 'Lebakgede', 14230, 69.68],
  ['Pulo Merak', 'Suralaya', 7418, 0],
  ['Purwakarta', 'Ramanuju', 2072, 4.93],
  ['Purwakarta', 'Kebon Dalem', 16050, 32.71],
  ['Purwakarta', 'Purwakarta', 7637, 385.92],
  ['Purwakarta', 'Tegal Bunder', 6014, 302.38],
  ['Purwakarta', 'Pabean', 3948, 304.59],
  ['Purwakarta', 'Kotabumi', 9231, 0],
  ['Gerogol', 'Kotasari', 9659, 22.77],
  ['Gerogol', 'Gerogol', 5070, 170.48],
  ['Gerogol', 'Rawa Arum', 16522, 101.07],
  ['Gerogol', 'Gerem', 15906, 117.94],
  ['Cilegon', 'Bagendung', 9470, 163.36],
  ['Cilegon', 'Ciwedus', 14400, 68.62],
  ['Cilegon', 'Bendungan', 11063, 1.09],
  ['Cilegon', 'Ciwaduk', 12775, 0],
  ['Cilegon', 'Ketileng', 7921, 66.0],
  ['Jombang', 'Jombang Wetan', 22256, 0.6],
  ['Jombang', 'Masigit', 15902, 77.98],
  ['Jombang', 'Panggung Rawi', 11440, 1244.01],
  ['Jombang', 'Gedong Dalem', 9209, 694.64],
  ['Jombang', 'Sukmajaya', 14977, 700.65],
  ['Cibeber', 'Bulakan', 6760, 138.81],
  ['Cibeber', 'Cikerai', 4600, 142.47],
  ['Cibeber', 'Kalitimbang', 8884, 44.14],
  ['Cibeber', 'Karang Asem', 13889, 86.58],
  ['Cibeber', 'Cibeber', 23588, 472.58],
  ['Cibeber', 'Kedaleman', 10845, 460.83],
];

export const BASELINE_NERACA_KELURAHAN_2025: NeracaKelurahanRow[] = RAW_KELURAHAN_2025.map(
  ([kecamatan, kelurahan, penduduk, berasTon], idx) => ({
    no: idx + 1,
    tahun: 2025,
    kecamatan,
    kelurahan,
    jumlah_penduduk: penduduk,
    konsumsi_gram_per_kapita_hari: KONSUMSI_BERAS_GRAM_HARI_DEFAULT,
    produksi_beras_ton: berasTon,
    produksi_gkg_ton: r2(berasTon / KONVERSI_GKG_KE_BERAS_FACTOR),
  })
);

export const DEFAULT_NERACA_BERAS_DATASET: NeracaBerasDataset = {
  faktorKonversiPct: KONVERSI_GKG_KE_BERAS_PCT,
  faktorKonversi: KONVERSI_GKG_KE_BERAS_FACTOR,
  tahunReferensiKonsumsi: 2025,
  konsumsiGramPerKapitaHari: KONSUMSI_BERAS_GRAM_HARI_DEFAULT,
  rekapKotaTahunan: BASELINE_TABEL_7_TAHUNAN,
  perKecamatan: BASELINE_TABEL_6_KECAMATAN,
  perKelurahan: BASELINE_NERACA_KELURAHAN_2025,
  sumberDatabase: 'baseline_terverifikasi',
};

export function normalizeKecamatanName(name: string | null | undefined): string {
  if (!name) return '';
  const clean = name.replace(/^kec(amatan|\.)?\s+/i, '').trim();
  const key = clean.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (key === 'grogol' || key === 'gerogol') return 'Gerogol';
  if (key === 'pulomerak') return 'Pulo Merak';
  for (const canonical of Object.keys(WILAYAH)) {
    if (canonical.toLowerCase().replace(/[^a-z0-9]/g, '') === key) {
      return canonical;
    }
  }
  return clean;
}

export function isKecamatanMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return normalizeKecamatanName(a) === normalizeKecamatanName(b);
}

/**
 * Mengambil data terbaru produksi & neraca beras dari Supabase (`produksi_beras_data`
 * dan `sp_cache_data`) sehingga penambahan baris tahun baru di Supabase otomatis terbaca.
 */
export async function fetchNeracaBerasSupabase(): Promise<NeracaBerasDataset> {
  try {
    const [prodRes, cacheRes] = await Promise.allSettled([
      supabase.from('produksi_beras_data').select('tahun,produksi_gkg,konversi,produksi_beras').order('tahun', { ascending: true }),
      supabase
        .from('sp_cache_data')
        .select('tabel_sumber,data')
        .in('tabel_sumber', ['produksi_padi_kecamatan', 'neraca_beras_kelurahan']),
    ]);

    let faktorPct = KONVERSI_GKG_KE_BERAS_PCT;
    let rekapKota = BASELINE_TABEL_7_TAHUNAN;
    let perKec = BASELINE_TABEL_6_KECAMATAN;
    let perKel = BASELINE_NERACA_KELURAHAN_2025;
    let tahunRef = 2025;
    let konsumsiGram = KONSUMSI_BERAS_GRAM_HARI_DEFAULT;
    let loadedFromDb = false;

    if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value.data) && prodRes.value.data.length > 0) {
      const mapped = prodRes.value.data
        .map((r) => {
          const konv = Number(r.konversi) || KONVERSI_GKG_KE_BERAS_PCT;
          const gkg = Number(r.produksi_gkg) || 0;
          const beras = Number(r.produksi_beras) || r2((gkg * konv) / 100);
          return {
            tahun: Number(r.tahun),
            produksi_gkg: gkg,
            konversi: konv,
            produksi_beras: beras,
          };
        })
        .filter((r) => r.tahun > 2000 && r.produksi_gkg >= 0);

      if (mapped.length > 0) {
        rekapKota = mapped;
        faktorPct = mapped[mapped.length - 1].konversi || KONVERSI_GKG_KE_BERAS_PCT;
        loadedFromDb = true;
      }
    }

    if (cacheRes.status === 'fulfilled' && Array.isArray(cacheRes.value.data)) {
      for (const row of cacheRes.value.data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const payload = row.data as any;
        if (row.tabel_sumber === 'produksi_padi_kecamatan' && payload?.per_kecamatan?.length) {
          perKec = payload.per_kecamatan;
          if (Number(payload.faktor_konversi_persen) > 0) {
            faktorPct = Number(payload.faktor_konversi_persen);
          }
          loadedFromDb = true;
        }
        if (row.tabel_sumber === 'neraca_beras_kelurahan' && payload?.kelurahan?.length) {
          perKel = payload.kelurahan.map((k: Record<string, unknown>, idx: number) => ({
            no: Number(k.no) || idx + 1,
            tahun: Number(k.tahun) || Number(payload.tahun_referensi) || 2025,
            kecamatan: normalizeKecamatanName(String(k.kecamatan || '')),
            kelurahan: normalizeKelurahanName(String(k.kelurahan || '')),
            jumlah_penduduk: Number(k.jumlah_penduduk) || 0,
            konsumsi_gram_per_kapita_hari:
              Number(k.konsumsi_gram_per_kapita_hari) || KONSUMSI_BERAS_GRAM_HARI_DEFAULT,
            produksi_beras_ton: Number(k.produksi_beras_ton) || 0,
            produksi_gkg_ton:
              Number(k.produksi_gkg_ton) ||
              r2((Number(k.produksi_beras_ton) || 0) / (faktorPct / 100)),
          }));
          if (Number(payload.tahun_referensi) > 2000) tahunRef = Number(payload.tahun_referensi);
          if (Number(payload.konsumsi_gram_per_kapita_hari) > 0) {
            konsumsiGram = Number(payload.konsumsi_gram_per_kapita_hari);
          }
          loadedFromDb = true;
        }
      }
    }

    return {
      faktorKonversiPct: faktorPct,
      faktorKonversi: faktorPct / 100,
      tahunReferensiKonsumsi: tahunRef,
      konsumsiGramPerKapitaHari: konsumsiGram,
      rekapKotaTahunan: rekapKota,
      perKecamatan: perKec,
      perKelurahan: perKel,
      sumberDatabase: loadedFromDb ? 'supabase_live' : 'baseline_terverifikasi',
    };
  } catch {
    return DEFAULT_NERACA_BERAS_DATASET;
  }
}

export interface AsalPasokanBreakdown {
  asal: string;
  jumlahTitik: number;
  tahunanTon: number;
  persenDariLuar: number;
}

export interface TrenPasokanItem {
  periode: string;
  tahun: number;
  produksiGkgTon: number;
  produksiLokalBerasTon: number;
  pasokanLuarTerdataTon: number | null;
  kebutuhanReferensiTon: number;
}

export interface InsightNeracaItem {
  tipe: 'aman' | 'dominasi' | 'kualitas_data' | 'alternatif';
  judul: string;
  isi: string;
}

export interface HasilNeracaPasokanBeras {
  scope: 'kota' | 'kecamatan' | 'kelurahan';
  wilayahLabel: string;
  wilayahPendek: string;
  konsumsi: {
    available: boolean;
    tahunData: number;
    penduduk: number;
    gramPerKapitaHari: number;
    kgPerKapitaTahun: number;
    kebutuhanTonTahun: number;
  };
  pasokanLuar: {
    estimasiTahunanTon: number;
    stokSesaatTon: number;
    persenKebutuhan: number;
    jumlahPemasok: number;
    jumlahTervalidasi: number;
    tervalidasiTon: number;
    jumlahPerluVerifikasi: number;
    perluVerifikasiTon: number;
    jumlahManualSedang: number;
    manualSedangTon: number;
    jumlahAiTurnover: number;
    aiTurnoverTon: number;
    sirkulasiLokalTon: number;
    jumlahSirkulasiLokal: number;
    asalDaerahBreakdown: AsalPasokanBreakdown[];
    periodeObservasiLabel: string;
  };
  produksiLokal: {
    available: boolean;
    tahunProduksi: number;
    gkgTon: number;
    faktorKonversiPct: number;
    berasTon: number;
    persenKebutuhan: number;
  };
  keseimbangan: {
    totalTerdataTon: number;
    cakupanRawPct: number;
    cakupanBarPct: number;
    belumTercakupBarPct: number;
    belumTercakupTon: number;
    isSurplus: boolean;
    surplusTon: number;
    proporsiLuarDariTerdataPct: number;
    proporsiLokalDariTerdataPct: number;
  };
  tren: {
    tersedia: boolean;
    alasanTidakTersedia?: string;
    data: TrenPasokanItem[];
  };
  tanamanAlternatifLapangan: {
    jumlahTitik: number;
    jumlahPohon: number;
    luasHa: number;
    estimasiProduksiTon: number;
  };
  insights: InsightNeracaItem[];
}

const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatPeriodeObservasi(records: ObservasiRecord[]): string {
  const timestamps = records
    .map((r) => (r.created_at ? Date.parse(r.created_at) : NaN))
    .filter((t) => !isNaN(t) && t > 0)
    .sort((a, b) => a - b);

  if (timestamps.length === 0) return 'Belum ada observasi lapangan';
  const dMin = new Date(timestamps[0]);
  const dMax = new Date(timestamps[timestamps.length - 1]);
  const mMin = `${BULAN_PENDEK[dMin.getMonth()]} ${dMin.getFullYear()}`;
  const mMax = `${BULAN_PENDEK[dMax.getMonth()]} ${dMax.getFullYear()}`;
  return mMin === mMax ? `Observasi ${mMax} (Annualisasi)` : `Observasi ${mMin} – ${mMax} (Annualisasi)`;
}

/**
 * Fungsi kalkulasi terpusat untuk seluruh kartu KPI, grafik perbandingan, balancing bar,
 * grafik tren historis, dan insight analitik pada tab Agregasi Peta Pasokan Pangan.
 */
export function hitungNeracaPasokanBeras(params: {
  observasiList: ObservasiRecord[];
  kalibrasi?: Kalibrasi;
  selectedKec?: string;
  selectedKel?: string;
  dataset?: NeracaBerasDataset;
}): HasilNeracaPasokanBeras {
  const {
    observasiList = [],
    selectedKec = 'semua',
    selectedKel = 'semua',
    dataset = DEFAULT_NERACA_BERAS_DATASET,
  } = params;

  const kalibrasi = params.kalibrasi ?? hitungKalibrasi(observasiList);

  const isKota = !selectedKec || selectedKec === 'semua';
  const isKelurahan = !isKota && Boolean(selectedKel && selectedKel !== 'semua');
  const scope: 'kota' | 'kecamatan' | 'kelurahan' = isKota
    ? 'kota'
    : isKelurahan
    ? 'kelurahan'
    : 'kecamatan';

  const kecNorm = isKota ? '' : normalizeKecamatanName(selectedKec);
  const kelNorm = isKelurahan ? normalizeKelurahanName(selectedKel) : '';

  const wilayahLabel =
    scope === 'kota'
      ? 'Kota Cilegon'
      : scope === 'kecamatan'
      ? `Kecamatan ${kecNorm}`
      : `Kelurahan ${kelNorm} (Kec. ${kecNorm})`;

  const wilayahPendek =
    scope === 'kota'
      ? 'Kota Cilegon'
      : scope === 'kecamatan'
      ? `Kec. ${kecNorm}`
      : `Kel. ${kelNorm}`;

  // 1. Filter data populasi & kebutuhan beras berdasarkan cakupan wilayah
  const matchingKelRows = dataset.perKelurahan.filter((row) => {
    if (scope === 'kota') return true;
    if (scope === 'kecamatan') return isKecamatanMatch(row.kecamatan, kecNorm);
    return isKelurahanMatch(row.kelurahan, kelNorm);
  });

  const konsumsiAvailable = matchingKelRows.length > 0;
  const totalPenduduk = matchingKelRows.reduce((s, r) => s + (Number(r.jumlah_penduduk) || 0), 0);
  const gramPerKapitaHari =
    matchingKelRows[0]?.konsumsi_gram_per_kapita_hari || dataset.konsumsiGramPerKapitaHari || KONSUMSI_BERAS_GRAM_HARI_DEFAULT;
  const kgPerKapitaTahun = r2((gramPerKapitaHari * 365) / 1000);
  // Rumus wajib Bagian 4: (Jumlah Penduduk × Konsumsi gram/kapita/hari × 365) ÷ 1.000.000
  const kebutuhanTonTahun = r2((totalPenduduk * gramPerKapitaHari * 365) / 1_000_000);

  // 2. Filter observasi lapangan Peta Pasokan sesuai wilayah
  const filteredObs = observasiList.filter((r) => {
    if (scope === 'kota') return true;
    if (scope === 'kecamatan') return isKecamatanMatch(r.kecamatan, kecNorm);
    return isKelurahanMatch(r.kelurahan, kelNorm);
  });

  const berasRecords = filteredObs.filter((r) => r.mode === 'pasokan_beras');
  const tanamanRecords = filteredObs.filter((r) => r.mode === 'tanaman_pangan');

  let estimasiLuarTon = 0;
  let stokSesaatLuarKg = 0;
  let jumlahPemasokLuar = 0;
  let jumlahTervalidasi = 0;
  let tervalidasiTon = 0;
  let jumlahPerluVerifikasi = 0;
  let perluVerifikasiTon = 0;
  let jumlahManualSedang = 0;
  let manualSedangTon = 0;
  let jumlahAiTurnover = 0;
  let aiTurnoverTon = 0;
  let sirkulasiLokalTon = 0;
  let jumlahSirkulasiLokal = 0;

  const asalMap = new Map<string, { jumlahTitik: number; tahunanTon: number }>();

  for (const rec of berasRecords) {
    const est = hitungEstimasiTahunan(rec, kalibrasi);
    if (est.isLokal) {
      // Sirkulasi antar-toko lokal dipisahkan agar TIDAK hitung ganda terhadap produksi padi lokal!
      jumlahSirkulasiLokal += 1;
      sirkulasiLokalTon += est.tahunanTon;
      continue;
    }

    jumlahPemasokLuar += 1;
    stokSesaatLuarKg += Number(rec.estimasi_pasokan_kg) || 0;
    estimasiLuarTon += est.tahunanTon;

    if (est.sumber === 'manual_tervalidasi') {
      jumlahTervalidasi += 1;
      tervalidasiTon += est.tahunanTon;
    } else if (est.sumber === 'manual') {
      if (est.perluVerifikasi) {
        jumlahPerluVerifikasi += 1;
        perluVerifikasiTon += est.tahunanTon;
      } else {
        jumlahManualSedang += 1;
        manualSedangTon += est.tahunanTon;
      }
    } else if (est.sumber === 'ai_turnover') {
      jumlahAiTurnover += 1;
      aiTurnoverTon += est.tahunanTon;
    }

    const rawAsal = (rec.asal_pasokan || '').trim();
    if (rawAsal) {
      const prev = asalMap.get(rawAsal) || { jumlahTitik: 0, tahunanTon: 0 };
      prev.jumlahTitik += 1;
      prev.tahunanTon += est.tahunanTon;
      asalMap.set(rawAsal, prev);
    }
  }

  estimasiLuarTon = r2(estimasiLuarTon);
  const stokSesaatTon = r2(stokSesaatLuarKg / 1000);
  tervalidasiTon = r2(tervalidasiTon);
  perluVerifikasiTon = r2(perluVerifikasiTon);
  manualSedangTon = r2(manualSedangTon);
  aiTurnoverTon = r2(aiTurnoverTon);
  sirkulasiLokalTon = r2(sirkulasiLokalTon);

  const asalDaerahBreakdown: AsalPasokanBreakdown[] = Array.from(asalMap.entries())
    .map(([asal, val]) => ({
      asal,
      jumlahTitik: val.jumlahTitik,
      tahunanTon: r2(val.tahunanTon),
      persenDariLuar: estimasiLuarTon > 0 ? r2((val.tahunanTon / estimasiLuarTon) * 100) : 0,
    }))
    .sort((a, b) => b.tahunanTon - a.tahunanTon || b.jumlahTitik - a.jumlahTitik);

  // 3. Produksi Beras Lokal (Tabel 6, Tabel 7, dan Data 43 Kelurahan — Faktor Konversi 63,23%)
  const faktorPct = dataset.faktorKonversiPct || KONVERSI_GKG_KE_BERAS_PCT;
  const faktor = faktorPct / 100;
  let produksiAvailable = false;
  let tahunProduksi = dataset.tahunReferensiKonsumsi || 2025;
  let gkgTon = 0;
  let berasLokalTon = 0;

  if (scope === 'kota') {
    const sortedKota = [...dataset.rekapKotaTahunan].sort((a, b) => a.tahun - b.tahun);
    const latestKota = sortedKota[sortedKota.length - 1];
    if (latestKota) {
      produksiAvailable = true;
      tahunProduksi = latestKota.tahun;
      gkgTon = r2(latestKota.produksi_gkg);
      berasLokalTon = r2(gkgTon * faktor);
    }
  } else if (scope === 'kecamatan') {
    const kecRow = dataset.perKecamatan.find((k) => isKecamatanMatch(k.kecamatan, kecNorm));
    if (kecRow && kecRow.series.length > 0) {
      const sortedSeries = [...kecRow.series].sort((a, b) => a.tahun - b.tahun);
      const latestKec = sortedSeries[sortedSeries.length - 1];
      produksiAvailable = true;
      tahunProduksi = latestKec.tahun;
      gkgTon = r2(latestKec.produksi_gkg_ton);
      berasLokalTon = r2(gkgTon * faktor);
    } else if (matchingKelRows.length > 0) {
      produksiAvailable = true;
      tahunProduksi = matchingKelRows[0].tahun || 2025;
      berasLokalTon = r2(matchingKelRows.reduce((s, r) => s + (Number(r.produksi_beras_ton) || 0), 0));
      gkgTon = r2(berasLokalTon / faktor);
    }
  } else {
    // Scope kelurahan: beberapa kelurahan perkotaan/industri memang berlahan sawah 0 Ha (0 Ton)
    if (matchingKelRows.length > 0) {
      produksiAvailable = true;
      tahunProduksi = matchingKelRows[0].tahun || 2025;
      berasLokalTon = r2(matchingKelRows[0].produksi_beras_ton || 0);
      gkgTon = r2(berasLokalTon / faktor);
    }
  }

  const persenLuarKebutuhan = kebutuhanTonTahun > 0 ? r2((estimasiLuarTon / kebutuhanTonTahun) * 100) : 0;
  const persenLokalKebutuhan = kebutuhanTonTahun > 0 ? r2((berasLokalTon / kebutuhanTonTahun) * 100) : 0;

  // 4. Keseimbangan Pasokan Beras (Balancing Bar Anti-Negatif & Penanganan Surplus > 100%)
  const totalTerdataTon = r2(estimasiLuarTon + berasLokalTon);
  const cakupanRawPct = kebutuhanTonTahun > 0 ? r2((totalTerdataTon / kebutuhanTonTahun) * 100) : 0;
  const cakupanBarPct = r2(Math.min(100, Math.max(0, cakupanRawPct)));
  const belumTercakupBarPct = r2(Math.max(0, 100 - cakupanBarPct));
  const belumTercakupTon = r2(Math.max(0, kebutuhanTonTahun - totalTerdataTon));
  const isSurplus = kebutuhanTonTahun > 0 && totalTerdataTon > kebutuhanTonTahun;
  const surplusTon = r2(Math.max(0, totalTerdataTon - kebutuhanTonTahun));

  const proporsiLuarDariTerdataPct =
    totalTerdataTon > 0 ? r2((estimasiLuarTon / totalTerdataTon) * 100) : 0;
  const proporsiLokalDariTerdataPct =
    totalTerdataTon > 0 ? r2((berasLokalTon / totalTerdataTon) * 100) : 0;

  // 5. Tren Historis Multi-Tahun (2021–2025 pada level Kota & Kecamatan; jujur pada level Kelurahan)
  let trenTersedia = false;
  let alasanTidakTersedia: string | undefined;
  const trenData: TrenPasokanItem[] = [];

  if (scope === 'kota') {
    const sortedKota = [...dataset.rekapKotaTahunan].sort((a, b) => a.tahun - b.tahun);
    if (sortedKota.length >= 2) {
      trenTersedia = true;
      sortedKota.forEach((item, idx) => {
        const isLatest = idx === sortedKota.length - 1;
        const gkg = r2(item.produksi_gkg);
        const beras = r2(gkg * faktor);
        trenData.push({
          periode: String(item.tahun),
          tahun: item.tahun,
          produksiGkgTon: gkg,
          produksiLokalBerasTon: beras,
          pasokanLuarTerdataTon: isLatest ? estimasiLuarTon : null,
          kebutuhanReferensiTon: kebutuhanTonTahun,
        });
      });
    } else {
      alasanTidakTersedia = 'Data historis belum mencukupi untuk menampilkan tren.';
    }
  } else if (scope === 'kecamatan') {
    const kecRow = dataset.perKecamatan.find((k) => isKecamatanMatch(k.kecamatan, kecNorm));
    if (kecRow && kecRow.series.length >= 2) {
      trenTersedia = true;
      const sortedSeries = [...kecRow.series].sort((a, b) => a.tahun - b.tahun);
      sortedSeries.forEach((item, idx) => {
        const isLatest = idx === sortedSeries.length - 1;
        const gkg = r2(item.produksi_gkg_ton);
        const beras = r2(gkg * faktor);
        trenData.push({
          periode: String(item.tahun),
          tahun: item.tahun,
          produksiGkgTon: gkg,
          produksiLokalBerasTon: beras,
          pasokanLuarTerdataTon: isLatest ? estimasiLuarTon : null,
          kebutuhanReferensiTon: kebutuhanTonTahun,
        });
      });
    } else {
      alasanTidakTersedia = 'Data historis belum mencukupi untuk menampilkan tren.';
    }
  } else {
    // Level kelurahan baru memiliki tahun referensi 2025 (1 titik waktu)
    trenTersedia = false;
    alasanTidakTersedia = 'Data historis belum mencukupi untuk menampilkan tren.';
  }

  // 6. Ringkasan Tanaman Pangan Alternatif Lapangan
  const totalProduksiTanamanKg = tanamanRecords.reduce(
    (acc, r) => acc + (Number(r.estimasi_produksi_kg) || 0),
    0
  );
  const totalPohon = tanamanRecords.reduce(
    (acc, r) => acc + (Number(r.jumlah_pohon_rumpun) || 0),
    0
  );
  const totalLuasM2 = tanamanRecords.reduce((acc, r) => acc + (Number(r.luas_lahan_m2) || 0), 0);

  const tanamanAlternatifLapangan = {
    jumlahTitik: tanamanRecords.length,
    jumlahPohon: totalPohon,
    luasHa: Number((totalLuasM2 / 10000).toFixed(3)),
    estimasiProduksiTon: r2(totalProduksiTanamanKg / 1000),
  };

  // 7. Generator Insight Analitik Kondisional (100% Deterministik Berbasis Data Aktual)
  const insights: InsightNeracaItem[] = [];

  if (konsumsiAvailable && kebutuhanTonTahun > 0) {
    if (isSurplus) {
      insights.push({
        tipe: 'aman',
        judul: 'Cakupan Pasokan Terdata Melampaui Kebutuhan Wilayah',
        isi: `Total pasokan beras terdata di ${wilayahLabel} mencapai ${totalTerdataTon.toLocaleString('id-ID')} Ton/Tahun (${cakupanRawPct.toLocaleString('id-ID')}% dari kebutuhan ${kebutuhanTonTahun.toLocaleString('id-ID')} Ton/Tahun), menunjukkan surplus terpetakan sebesar ${surplusTon.toLocaleString('id-ID')} Ton/Tahun sebagai simpul distribusi antarkelurahan/kecamatan.`,
      });
    } else if (cakupanRawPct >= 75) {
      insights.push({
        tipe: 'aman',
        judul: 'Cakupan Pemetaan Pasokan Beras Tinggi',
        isi: `Pasokan beras yang telah terpetakan di ${wilayahLabel} mencakup ${cakupanRawPct.toLocaleString('id-ID')}% (${totalTerdataTon.toLocaleString('id-ID')} Ton/Tahun) dari kebutuhan konsumsi warga sebesar ${kebutuhanTonTahun.toLocaleString('id-ID')} Ton/Tahun. Sisa ${belumTercakupBarPct.toLocaleString('id-ID')}% (${belumTercakupTon.toLocaleString('id-ID')} Ton/Tahun) merupakan kanal ritel/pasar yang masih dapat diperluas pendataannya.`,
      });
    } else {
      insights.push({
        tipe: 'aman',
        judul: 'Progres Cakupan Pemetaan Neraca Beras',
        isi: `Gabungan produksi lokal dan arus pasokan toko terdata di ${wilayahLabel} saat ini memetakan ${cakupanRawPct.toLocaleString('id-ID')}% (${totalTerdataTon.toLocaleString('id-ID')} Ton/Tahun) dari estimasi kebutuhan ${kebutuhanTonTahun.toLocaleString('id-ID')} Ton/Tahun. Selisih ${belumTercakupTon.toLocaleString('id-ID')} Ton/Tahun (${belumTercakupBarPct.toLocaleString('id-ID')}%) adalah arus distribusi ritel yang belum terdata di sistem, bukan defisit fisik di pasar.`,
      });
    }
  }

  // Insight 2: Komposisi Pasokan Luar Daerah vs Produksi Lokal
  if (produksiAvailable && berasLokalTon === 0) {
    insights.push({
      tipe: 'dominasi',
      judul: 'Karakteristik Wilayah Non-Sawah (Ketergantungan Distribusi)',
      isi: `${wilayahLabel} tidak memiliki realisasi produksi padi sawah lokal (0 Ton Beras), sehingga pemenuhan kebutuhan konsumsi ${kebutuhanTonTahun.toLocaleString('id-ID')} Ton/Tahun sepenuhnya mengandalkan kelancaran jaringan distribusi toko, pasar, dan pasokan antardaerah${jumlahPemasokLuar > 0 ? ` (${jumlahPemasokLuar} titik pemasok terdata: ${estimasiLuarTon.toLocaleString('id-ID')} Ton/Tahun)` : ''}.`,
    });
  } else if (estimasiLuarTon > 0 || berasLokalTon > 0) {
    const topAsal = asalDaerahBreakdown
      .slice(0, 3)
      .map((a) => a.asal)
      .join(', ');
    if (persenLokalKebutuhan < 50) {
      insights.push({
        tipe: 'dominasi',
        judul: 'Kemandirian Lokal & Peran Pasokan Antardaerah',
        isi: `Produksi beras lokal ${wilayahPendek} berkontribusi ${persenLokalKebutuhan.toLocaleString('id-ID')}% (${berasLokalTon.toLocaleString('id-ID')} Ton/Tahun dari ${gkgTon.toLocaleString('id-ID')} Ton GKG × ${faktorPct.toLocaleString('id-ID')}%), sedangkan pasokan luar daerah terdata menyumbang ${persenLuarKebutuhan.toLocaleString('id-ID')}% (${estimasiLuarTon.toLocaleString('id-ID')} Ton/Tahun${topAsal ? ` dari ${topAsal}` : ''}). Penguatan Kerja Sama Antar Daerah (KAD) dan perlindungan lahan sawah perlu dijaga beriringan.`,
      });
    } else {
      insights.push({
        tipe: 'dominasi',
        judul: 'Sentra Kontribusi Produksi Padi Lokal',
        isi: `Produksi beras lokal di ${wilayahLabel} mampu menopang ${persenLokalKebutuhan.toLocaleString('id-ID')}% kebutuhan konsumsi wilayah (${berasLokalTon.toLocaleString('id-ID')} Ton/Tahun dari ${gkgTon.toLocaleString('id-ID')} Ton GKG), menjadikannya lumbung penyangga penting bagi kawasan perkotaan Kota Cilegon.`,
      });
    }
  }

  // Insight 3: Kualitas Validasi Data Lapangan & Diversifikasi Pangan Alternatif
  if (jumlahPerluVerifikasi > 0) {
    insights.push({
      tipe: 'kualitas_data',
      judul: 'Prioritas Verifikasi Lapangan & Diversifikasi Pangan',
      isi: `Dari ${jumlahPemasokLuar} titik pemasok luar daerah (${tervalidasiTon.toLocaleString('id-ID')} Ton/Tahun tervalidasi konsisten Manual ✓ AI), terdapat ${jumlahPerluVerifikasi} titik (${perluVerifikasiTon.toLocaleString('id-ID')} Ton/Tahun) berstatus perlu verifikasi ulang frekuensi kiriman. Di tingkat daerah, diversifikasi karbohidrat lokal seperti singkong dan ubi jalar turut memperkuat penyangga pangan alternatif.`,
    });
  } else if (jumlahPemasokLuar === 0) {
    insights.push({
      tipe: 'kualitas_data',
      judul: 'Perluasan Survei Titik Sarana Distribusi Beras',
      isi: `Belum terdapat titik toko/distributor beras yang terekam pada kamera cerdas di ${wilayahLabel}. Enumerator dan petugas DKPP dapat menambahkan observasi toko beras atau agen sembako untuk melengkapi peta rantai pasok wilayah ini.`,
    });
  } else {
    insights.push({
      tipe: 'alternatif',
      judul: 'Validitas Observasi & Penyangga Pangan Alternatif',
      isi: `Seluruh ${jumlahPemasokLuar} titik pasokan beras di ${wilayahLabel} telah tercatat dengan estimasi tahunan konsisten (${estimasiLuarTon.toLocaleString('id-ID')} Ton/Tahun). Optimalisasi pangan alternatif lokal (singkong, ubi jalar, dan sukun) tetap potensial menekan beban konsumsi beras per kapita (${gramPerKapitaHari.toLocaleString('id-ID')} gram/hari).`,
    });
  }

  return {
    scope,
    wilayahLabel,
    wilayahPendek,
    konsumsi: {
      available: konsumsiAvailable,
      tahunData: dataset.tahunReferensiKonsumsi,
      penduduk: totalPenduduk,
      gramPerKapitaHari,
      kgPerKapitaTahun,
      kebutuhanTonTahun,
    },
    pasokanLuar: {
      estimasiTahunanTon: estimasiLuarTon,
      stokSesaatTon,
      persenKebutuhan: persenLuarKebutuhan,
      jumlahPemasok: jumlahPemasokLuar,
      jumlahTervalidasi,
      tervalidasiTon,
      jumlahPerluVerifikasi,
      perluVerifikasiTon,
      jumlahManualSedang,
      manualSedangTon,
      jumlahAiTurnover,
      aiTurnoverTon,
      sirkulasiLokalTon,
      jumlahSirkulasiLokal,
      asalDaerahBreakdown,
      periodeObservasiLabel: formatPeriodeObservasi(berasRecords),
    },
    produksiLokal: {
      available: produksiAvailable,
      tahunProduksi,
      gkgTon,
      faktorKonversiPct: faktorPct,
      berasTon: berasLokalTon,
      persenKebutuhan: persenLokalKebutuhan,
    },
    keseimbangan: {
      totalTerdataTon,
      cakupanRawPct,
      cakupanBarPct,
      belumTercakupBarPct,
      belumTercakupTon,
      isSurplus,
      surplusTon,
      proporsiLuarDariTerdataPct,
      proporsiLokalDariTerdataPct,
    },
    tren: {
      tersedia: trenTersedia,
      alasanTidakTersedia,
      data: trenData,
    },
    tanamanAlternatifLapangan,
    insights,
  };
}

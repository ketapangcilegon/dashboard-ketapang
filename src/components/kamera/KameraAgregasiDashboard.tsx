"use client";

import React, { useMemo, useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  LabelList,
} from 'recharts';
import { ObservasiRecord } from '@/app/api/kamera-cerdas/observasi/route';
import { WILAYAH, isKelurahanMatch } from '@/lib/wilayah';
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Truck,
  AlertCircle,
  Users,
  Mail,
  Edit3,
  Calculator,
  Scale,
  Lightbulb,
  CheckCircle2,
  Info,
  X,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { getEnumerator, jenisSumber } from '@/lib/arusPasokan';
import {
  hitungKalibrasi,
  hitungEstimasiTahunan,
  ringkasEstimasi,
  formatTonTahun,
  LABEL_SUMBER,
} from '@/lib/estimasi-pasokan';
import {
  DEFAULT_NERACA_BERAS_DATASET,
  fetchNeracaBerasSupabase,
  hitungNeracaPasokanBeras,
  isKecamatanMatch,
  type NeracaBerasDataset,
} from '@/lib/neraca-beras';
import KameraEstimasiTahunanTable, { type PatchPasokan } from './KameraEstimasiTahunanTable';

interface KameraAgregasiDashboardProps {
  observasiList: ObservasiRecord[];
  focusSection?: 'rantai_pasok' | 'agregasi' | null;
  onEdit?: (record: ObservasiRecord) => void;
  /** Governance: hanya Admin atau user pendata yang boleh mengedit */
  canEdit?: (record: ObservasiRecord) => boolean;
  /** Simpan cepat frekuensi & jumlah pasokan langsung dari daftar toko */
  onQuickSave?: (record: ObservasiRecord, patch: PatchPasokan) => Promise<void>;
}

/** Ilustrasi Mangkuk Beras (Sesuai Mockup Gambar 2 - Kartu Konsumsi Beras) */
function RiceBowlIllustration() {
  return (
    <svg viewBox="0 0 80 54" className="w-16 h-11 mx-auto drop-shadow-sm" fill="none" aria-hidden="true">
      {/* Butiran nasi putih menggunung */}
      <path
        d="M16 25C18 14 29 8 40 8C51 8 62 14 64 25H16Z"
        fill="#FFFFFF"
        stroke="#15803D"
        strokeWidth="2.4"
      />
      <path d="M27 18C29 16 32 16 34 18" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 14C43 12 46 12 48 14" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
      <path d="M47 20C49 18 52 18 54 20" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
      {/* Badan mangkuk hijau */}
      <path
        d="M12 25H68C67 38 56 46 40 46C24 46 13 38 12 25Z"
        fill="#16A34A"
        stroke="#14532D"
        strokeWidth="2.2"
      />
      {/* Kaki mangkuk */}
      <rect x="29" y="45" width="22" height="4.5" rx="2" fill="#14532D" />
    </svg>
  );
}

/** Ilustrasi Truk Distribusi Beras (Sesuai Mockup Gambar 2 - Kartu Pasokan Luar Daerah) */
function LogisticsTruckIllustration() {
  return (
    <svg viewBox="0 0 88 54" className="w-18 h-11 mx-auto drop-shadow-sm" fill="none" aria-hidden="true">
      {/* Boks Kargo Biru */}
      <rect x="10" y="10" width="44" height="27" rx="3.5" fill="#0284C7" stroke="#075985" strokeWidth="2" />
      <path d="M18 18H46M18 24H38" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
      {/* Kabin Truk */}
      <path
        d="M54 16H68L76 26V37H54V16Z"
        fill="#38BDF8"
        stroke="#075985"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M58 19H66.5L72 26H58V19Z" fill="#E0F2FE" />
      {/* Sasis & Roda */}
      <line x1="8" y1="38" x2="78" y2="38" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="25" cy="41" r="6.5" fill="#0F172A" stroke="#E0F2FE" strokeWidth="2.2" />
      <circle cx="65" cy="41" r="6.5" fill="#0F172A" stroke="#E0F2FE" strokeWidth="2.2" />
    </svg>
  );
}

/** Ilustrasi Lumbung Beras Lokal (Sesuai Mockup Gambar 2 - Kartu Pasokan Beras Lokal) */
function LocalBarnIllustration() {
  return (
    <svg viewBox="0 0 84 54" className="w-16 h-11 mx-auto drop-shadow-sm" fill="none" aria-hidden="true">
      {/* Atap Lumbung */}
      <path
        d="M10 24L42 8L74 24H10Z"
        fill="#15803D"
        stroke="#14532D"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Badan Lumbung */}
      <rect x="17" y="24" width="50" height="23" rx="2" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" />
      {/* Pintu Gudang */}
      <rect x="33" y="30" width="18" height="17" rx="1.5" fill="#DCFCE7" stroke="#14532D" strokeWidth="1.8" />
      <line x1="42" y1="30" x2="42" y2="47" stroke="#15803D" strokeWidth="1.6" />
      {/* Jendela Atap */}
      <rect x="38" y="15" width="8" height="6" rx="1" fill="#DCFCE7" />
    </svg>
  );
}

export default function KameraAgregasiDashboard({
  observasiList = [],
  focusSection = null,
  onEdit,
  canEdit,
  onQuickSave,
}: KameraAgregasiDashboardProps) {
  const [selectedKec, setSelectedKec] = useState<string>('semua');
  const [selectedKel, setSelectedKel] = useState<string>('semua');
  const [neracaDataset, setNeracaDataset] = useState<NeracaBerasDataset>(DEFAULT_NERACA_BERAS_DATASET);
  const [isChartReady, setIsChartReady] = useState<boolean>(false);
  const [showMethodModal, setShowMethodModal] = useState<boolean>(false);

  useEffect(() => {
    setIsChartReady(true);
    let active = true;
    fetchNeracaBerasSupabase().then((ds) => {
      if (active) setNeracaDataset(ds);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (focusSection === 'rantai_pasok') {
      const el = document.getElementById('rantai-pasok-section');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
      }
    }
  }, [focusSection]);

  // Daftar kelurahan mengikuti kecamatan terpilih
  const kelurahanOptions = useMemo(() => {
    if (selectedKec === 'semua') {
      return Object.entries(WILAYAH).flatMap(([kec, kels]) =>
        kels.map((kel) => ({ kel, kec }))
      );
    }
    const list = WILAYAH[selectedKec] || [];
    return list.map((kel) => ({ kel, kec: selectedKec }));
  }, [selectedKec]);

  const handleKecamatanChange = (val: string) => {
    setSelectedKec(val);
    setSelectedKel('semua');
  };

  const handleKelurahanChange = (val: string) => {
    setSelectedKel(val);
    if (val !== 'semua' && selectedKec === 'semua') {
      const found = Object.entries(WILAYAH).find(([, kels]) => kels.includes(val));
      if (found) setSelectedKec(found[0]);
    }
  };

  // Filtered dataset untuk tabel operasional di bawah (mengikuti Kecamatan & Kelurahan)
  const filteredData = useMemo(() => {
    return observasiList.filter((d) => {
      if (selectedKec !== 'semua' && !isKecamatanMatch(d.kecamatan, selectedKec)) return false;
      if (selectedKel !== 'semua' && !isKelurahanMatch(d.kelurahan, selectedKel)) return false;
      return true;
    });
  }, [observasiList, selectedKec, selectedKel]);

  // Kalibrasi perputaran stok (median P_manual / S_AI per kategori) dari seluruh data kota
  const kalibrasi = useMemo(() => hitungKalibrasi(observasiList), [observasiList]);

  // Ringkasan pasokan tahunan untuk badge header daftar toko editable di bawah
  const ringkasanTahunan = useMemo(
    () => ringkasEstimasi(filteredData, kalibrasi),
    [filteredData, kalibrasi]
  );

  // Kalkulasi Terpusat Neraca & Keseimbangan Pasokan Beras
  const neraca = useMemo(
    () =>
      hitungNeracaPasokanBeras({
        observasiList,
        kalibrasi,
        selectedKec,
        selectedKel,
        dataset: neracaDataset,
      }),
    [observasiList, kalibrasi, selectedKec, selectedKel, neracaDataset]
  );

  // Data Grafik Perbandingan Pasokan Luar Daerah vs Produksi Lokal
  const comparisonChartData = useMemo(() => {
    return [
      {
        kategori: 'Pasokan Luar Daerah',
        labelPendek: 'Luar Daerah (Terdata)',
        ton: neraca.pasokanLuar.estimasiTahunanTon,
        persenKebutuhan: neraca.pasokanLuar.persenKebutuhan,
        periode: neraca.pasokanLuar.periodeObservasiLabel,
        detail: `${neraca.pasokanLuar.jumlahPemasok} titik toko/gudang`,
        warna: '#0284c7',
      },
      {
        kategori: 'Produksi Beras Lokal',
        labelPendek: `Produksi Lokal (${neraca.produksiLokal.tahunProduksi})`,
        ton: neraca.produksiLokal.berasTon,
        persenKebutuhan: neraca.produksiLokal.persenKebutuhan,
        periode: `Statistik Pertanian ${neraca.produksiLokal.tahunProduksi}`,
        detail: `${neraca.produksiLokal.gkgTon.toLocaleString('id-ID')} Ton GKG × ${neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%`,
        warna: '#16a34a',
      },
    ];
  }, [neraca]);

  // Daftar kontribusi terbaru (nama + Gmail enumerator) mengikuti filter wilayah
  const kontribusiTerbaru = useMemo(() => {
    return [...filteredData]
      .sort((a, b) => (Date.parse(b.created_at || '') || 0) - (Date.parse(a.created_at || '') || 0))
      .slice(0, 50);
  }, [filteredData]);

  // Papan kontributor: jumlah submit & total estimasi pasokan per enumerator
  const kontributor = useMemo(() => {
    const map = new Map<
      string,
      { nama: string; email: string; jumlah: number; pasokanKg: number; terakhir: number }
    >();
    filteredData.forEach((r) => {
      const en = getEnumerator(r);
      const key = (en.email || en.nama).toLowerCase();
      const cur = map.get(key) || { ...en, jumlah: 0, pasokanKg: 0, terakhir: 0 };
      cur.jumlah += 1;
      if (r.mode === 'pasokan_beras') cur.pasokanKg += Number(r.estimasi_pasokan_kg) || 0;
      cur.terakhir = Math.max(cur.terakhir, Date.parse(r.created_at || '') || 0);
      map.set(key, cur);
    });
    return [...map.values()].sort((a, b) => b.jumlah - a.jumlah).slice(0, 8);
  }, [filteredData]);

  // Agregasi per Kecamatan (Tabel Rekapitulasi bawah)
  const rekapKecamatan = useMemo(() => {
    return Object.keys(WILAYAH).map((kec) => {
      const listKec = observasiList.filter((d) => isKecamatanMatch(d.kecamatan, kec));
      const pasokanKec = listKec.filter((d) => d.mode === 'pasokan_beras');
      const tanamanKec = listKec.filter((d) => d.mode === 'tanaman_pangan');

      const pasokanKg = pasokanKec.reduce(
        (acc, r) => acc + (Number(r.estimasi_pasokan_kg) || 0),
        0
      );
      const pasokanTahunanTon = pasokanKec.reduce(
        (acc, r) => acc + hitungEstimasiTahunan(r, kalibrasi).tahunanTon,
        0
      );
      const produksiKg = tanamanKec.reduce(
        (acc, r) => acc + (Number(r.estimasi_produksi_kg) || 0),
        0
      );

      const kecProd = neracaDataset.perKecamatan.find((k) => isKecamatanMatch(k.kecamatan, kec));
      const latestBerasLokal =
        kecProd && kecProd.series.length > 0
          ? kecProd.series[kecProd.series.length - 1].produksi_beras_ton
          : 0;

      return {
        kecamatan: kec,
        jumlahSarana: pasokanKec.length,
        estimasiPasokanTon: Number((pasokanKg / 1000).toFixed(2)),
        estimasiPasokanTahunanTon: Number(pasokanTahunanTon.toFixed(1)),
        produksiBerasLokalTon: latestBerasLokal,
        jumlahTanamanTitik: tanamanKec.length,
        estimasiProduksiTon: Number((produksiKg / 1000).toFixed(2)),
      };
    });
  }, [observasiList, kalibrasi, neracaDataset]);

  const fmtTon = (val: number, maxDec = 2) =>
    val.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxDec,
    });

  return (
    <div className="w-full h-full bg-[#F5FAF2] text-slate-800 p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-6">
      {/* =====================================================================
          HEADER ANALITIK RANTAI PASOK & KESEIMBANGAN PANGAN
      ===================================================================== */}
      <div
        id="rantai-pasok-section"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-emerald-200/80 scroll-mt-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-sm shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 tracking-tight uppercase">
              Analisis Rantai Pasok &amp; Keseimbangan Pangan {neraca.wilayahPendek}
            </h2>
            <button
              type="button"
              onClick={() => setShowMethodModal(true)}
              title="Penjelasan Metodologi Neraca & Konversi Beras"
              className="p-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-600 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 lamp-blink-glow" />
            </button>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-600 font-medium">
            Pemetaan kebutuhan konsumsi beras, kontribusi produksi lokal, dan pasokan beras yang masuk dari luar daerah.
          </p>
        </div>

        {/* Filter Wilayah: Kecamatan & Kelurahan */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-white border border-emerald-200 rounded-xl px-2.5 py-1.5 shadow-xs">
            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="text-[11px] text-slate-500 font-bold">Kecamatan:</span>
            <select
              value={selectedKec}
              onChange={(e) => handleKecamatanChange(e.target.value)}
              className="bg-transparent text-xs text-slate-900 font-extrabold focus:outline-none cursor-pointer"
            >
              <option value="semua">Seluruh Kota Cilegon</option>
              {Object.keys(WILAYAH).map((kec) => (
                <option key={kec} value={kec}>
                  Kec. {kec}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-emerald-200 rounded-xl px-2.5 py-1.5 shadow-xs">
            <span className="text-[11px] text-slate-500 font-bold">Kelurahan:</span>
            <select
              value={selectedKel}
              onChange={(e) => handleKelurahanChange(e.target.value)}
              className="bg-transparent text-xs text-slate-900 font-extrabold focus:outline-none cursor-pointer max-w-[170px]"
            >
              <option value="semua">
                {selectedKec === 'semua' ? 'Semua (43 Kelurahan)' : `Semua di ${selectedKec}`}
              </option>
              {kelurahanOptions.map((item) => (
                <option key={`${item.kec}-${item.kel}`} value={item.kel}>
                  Kel. {item.kel}
                </option>
              ))}
            </select>
          </div>

          {(selectedKec !== 'semua' || selectedKel !== 'semua') && (
            <button
              type="button"
              onClick={() => {
                setSelectedKec('semua');
                setSelectedKel('semua');
              }}
              className="text-[11px] font-extrabold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
            >
              Reset Kota
            </button>
          )}
        </div>
      </div>

      {/* Modal Metodologi & Sumber Data Resmi */}
      {showMethodModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowMethodModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-emerald-200 space-y-3.5 text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    Metodologi Neraca &amp; Keseimbangan Pasokan Beras
                  </h3>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    Sumber Data Resmi DKPP Kota Cilegon &amp; Observasi AI Vision
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMethodModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-slate-700">
              <p>
                <b>1. Kebutuhan Konsumsi Beras ({neraca.konsumsi.tahunData}):</b> Dihitung dari jumlah penduduk resmi
                ({neraca.konsumsi.penduduk.toLocaleString('id-ID')} jiwa pada cakupan aktif) dikalikan konsumsi beras
                per kapita <b>{neraca.konsumsi.gramPerKapitaHari.toLocaleString('id-ID')} gram/kapita/hari</b> (≈{' '}
                {neraca.konsumsi.kgPerKapitaTahun.toLocaleString('id-ID')} kg/kapita/tahun).
              </p>
              <p>
                <b>2. Produksi Beras Lokal ({neraca.produksiLokal.tahunProduksi}):</b> Bersumber dari{' '}
                <i>Statistik Pertanian 2025 DKPP Kota Cilegon (Tabel 6 &amp; Tabel 7)</i> dengan faktor konversi resmi
                Gabah Kering Giling (GKG) menjadi beras bersih sebesar{' '}
                <b>{neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%</b>.
              </p>
              <p>
                <b>3. Pasokan Masuk dari Luar Daerah:</b> Merupakan estimasi arus tahunan (<i>annualized flow</i>) dari
                frekuensi × volume pengiriman toko/gudang pemasok luar Cilegon yang disurvei melalui Peta Pasokan AI
                Vision &amp; petugas. Pasokan antartoko di dalam Cilegon dipisahkan agar tidak terjadi penghitungan
                ganda terhadap produksi sawah lokal.
              </p>
              <p className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                <b>Catatan Interpretasi Penting:</b> Bagian berwarna merah (<i>Kebutuhan Belum Tercakup Pasokan Terdata</i>)
                menunjukkan porsi konsumsi masyarakat yang disuplai melalui jalur ritel/pasar yang belum masuk ke dalam
                sampel pendataan kamera cerdas saat ini — <b>bukan</b> berarti terjadi kelangkaan beras di lapangan.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          BARIS 1: 3 KARTU KPI UTAMA (SESUAI KOMPOSISI MOCKUP GAMBAR 2)
      ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
        {/* KARTU 1: KONSUMSI BERAS */}
        <div className="bg-[#E7F7EC] border border-emerald-200/90 rounded-2xl p-5 shadow-sm flex flex-col justify-between text-center relative overflow-hidden">
          <div>
            <RiceBowlIllustration />
            <h3 className="mt-2.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug">
              Konsumsi Beras
              <span className="block text-emerald-800">{neraca.wilayahPendek}</span>
            </h3>

            {neraca.konsumsi.available ? (
              <>
                <div className="mt-2 text-3xl sm:text-[34px] font-black text-[#0F5132] tracking-tight leading-none">
                  {fmtTon(neraca.konsumsi.kebutuhanTonTahun, 1)}
                </div>
                <div className="text-xs font-extrabold text-slate-700 mt-1">Ton/Tahun</div>
              </>
            ) : (
              <div className="mt-3 py-2 px-3 rounded-xl bg-white/80 text-xs font-semibold text-slate-600">
                Data penduduk dan konsumsi beras wilayah ini belum tersedia.
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-emerald-300/60 space-y-1">
            <div className="text-xs font-bold text-emerald-900">
              ≈ {fmtTon(neraca.konsumsi.kgPerKapitaTahun, 2)} kg/kapita/tahun
            </div>
            <div className="text-[11px] text-emerald-800/90 font-semibold">
              {neraca.konsumsi.penduduk.toLocaleString('id-ID')} Jiwa • Data Tahun {neraca.konsumsi.tahunData}
            </div>
          </div>
        </div>

        {/* KARTU 2: PASOKAN BERAS MASUK DARI LUAR DAERAH */}
        <div className="bg-[#E6F2FC] border border-sky-200/90 rounded-2xl p-5 shadow-sm flex flex-col justify-between text-center relative overflow-hidden">
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-700 text-white shadow-2xs">
              Estimasi Tahunan
            </span>
          </div>

          <div>
            <LogisticsTruckIllustration />
            <h3 className="mt-2.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug">
              Pasokan Beras
              <span className="block text-sky-900">Masuk dari Luar Daerah</span>
            </h3>

            <div className="mt-2 text-3xl sm:text-[34px] font-black text-[#0B2545] tracking-tight leading-none">
              {fmtTon(neraca.pasokanLuar.estimasiTahunanTon, 1)}
            </div>
            <div className="text-xs font-extrabold text-slate-700 mt-1">Ton/Tahun</div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-sky-300/60 space-y-1">
            <div className="text-xs font-bold text-sky-950">
              ≈ {fmtTon(neraca.pasokanLuar.persenKebutuhan, 1)}% dari kebutuhan
            </div>
            <div className="text-[11px] text-sky-900/85 font-semibold">
              {neraca.pasokanLuar.jumlahPemasok} titik pemasok • Stok sesaat: {fmtTon(neraca.pasokanLuar.stokSesaatTon, 2)} Ton
            </div>
            {neraca.pasokanLuar.asalDaerahBreakdown.length > 0 && (
              <div
                className="text-[10px] text-sky-800 font-medium truncate"
                title={neraca.pasokanLuar.asalDaerahBreakdown.map((a) => a.asal).join(', ')}
              >
                Asal: {neraca.pasokanLuar.asalDaerahBreakdown.slice(0, 3).map((a) => a.asal).join(', ')}
              </div>
            )}
          </div>
        </div>

        {/* KARTU 3: PASOKAN BERAS PRODUK LOKAL CILEGON */}
        <div className="bg-[#E7F7EC] border border-emerald-200/90 rounded-2xl p-5 shadow-sm flex flex-col justify-between text-center relative overflow-hidden">
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-700 text-white shadow-2xs">
              GKG × {neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%
            </span>
          </div>

          <div>
            <LocalBarnIllustration />
            <h3 className="mt-2.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug">
              Pasokan Beras
              <span className="block text-emerald-800">Lokal ({neraca.wilayahPendek})</span>
            </h3>

            {neraca.produksiLokal.available ? (
              <>
                <div className="mt-2 text-3xl sm:text-[34px] font-black text-[#0F5132] tracking-tight leading-none">
                  {fmtTon(neraca.produksiLokal.berasTon, 2)}
                </div>
                <div className="text-xs font-extrabold text-slate-700 mt-1">Ton/Tahun</div>
              </>
            ) : (
              <div className="mt-3 py-2.5 px-3 rounded-xl bg-white/85 border border-emerald-200 text-xs font-semibold text-slate-600">
                Data produksi padi lokal belum tersedia pada database aktif.
              </div>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-emerald-300/60 space-y-1">
            {neraca.produksiLokal.available ? (
              <>
                <div className="text-xs font-bold text-emerald-900">
                  ≈ {fmtTon(neraca.produksiLokal.persenKebutuhan, 1)}% dari kebutuhan
                </div>
                <div className="text-[11px] text-emerald-800/90 font-semibold">
                  {neraca.produksiLokal.gkgTon > 0
                    ? `${fmtTon(neraca.produksiLokal.gkgTon, 1)} Ton GKG • Tahun ${neraca.produksiLokal.tahunProduksi}`
                    : `Wilayah non-sawah (0 Ton GKG) • Tahun ${neraca.produksiLokal.tahunProduksi}`}
                </div>
              </>
            ) : (
              <div className="text-[11px] text-slate-500 font-semibold">Menunggu sinkronisasi data GKG</div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          BARIS 2: VISUALISASI KESEIMBANGAN PASOKAN (BALANCING BAR GAMBAR 2)
                   & GRAFIK PERBANDINGAN PASOKAN LUAR VS PRODUKSI LOKAL
      ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* PANEL KIRI (7 KOLOM): KESEIMBANGAN PASOKAN BERAS (BALANCING BAR UTAMA) */}
        <div className="xl:col-span-7 bg-white border border-emerald-100 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2 uppercase tracking-tight">
                <Scale className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>Keseimbangan Pasokan Beras {neraca.wilayahPendek}</span>
              </h3>
              {neraca.keseimbangan.isSurplus && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Surplus Terpetakan +{fmtTon(neraca.keseimbangan.surplusTon, 1)} Ton/Thn
                </span>
              )}
            </div>
            <p className="text-xs sm:text-[13px] text-slate-600 font-semibold">
              Dari total kebutuhan beras warga {neraca.wilayahLabel}:{' '}
              <span className="font-black text-slate-900">
                {fmtTon(neraca.konsumsi.kebutuhanTonTahun, 2)} Ton/Tahun
              </span>
            </p>
          </div>

          {/* Horizontal Balancing Bar Hijau vs Merah + Kartu 192,14 gram/hari (Sesuai Gambar 2) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8 space-y-3">
              {/* Bar Utama */}
              <div className="w-full h-13 sm:h-14 rounded-2xl overflow-hidden flex bg-slate-100 border border-slate-200 shadow-inner">
                {neraca.keseimbangan.cakupanBarPct > 0 && (
                  <div
                    style={{ width: `${neraca.keseimbangan.cakupanBarPct}%` }}
                    className="h-full bg-gradient-to-r from-[#259E2C] to-[#34B83C] text-white flex flex-col items-center justify-center px-2 transition-all duration-500"
                    title={`Pasokan Beras Terdata / Terpetakan: ${fmtTon(neraca.keseimbangan.totalTerdataTon, 2)} Ton/Tahun (${fmtTon(neraca.keseimbangan.cakupanRawPct, 1)}%)`}
                  >
                    <span className="text-base sm:text-lg font-black leading-none">
                      {fmtTon(neraca.keseimbangan.cakupanBarPct, 1)}%
                    </span>
                    {neraca.keseimbangan.cakupanBarPct >= 24 && (
                      <span className="text-[10px] font-bold opacity-95 truncate max-w-full mt-0.5">
                        Terdata / Terpetakan
                      </span>
                    )}
                  </div>
                )}

                {neraca.keseimbangan.belumTercakupBarPct > 0 && (
                  <div
                    style={{ width: `${neraca.keseimbangan.belumTercakupBarPct}%` }}
                    className="h-full bg-gradient-to-r from-[#E02424] to-[#EF4444] text-white flex flex-col items-center justify-center px-2 transition-all duration-500"
                    title={`Kebutuhan Belum Tercakup Pasokan Terdata: ${fmtTon(neraca.keseimbangan.belumTercakupTon, 2)} Ton/Tahun (${fmtTon(neraca.keseimbangan.belumTercakupBarPct, 1)}%)`}
                  >
                    <span className="text-base sm:text-lg font-black leading-none">
                      {fmtTon(neraca.keseimbangan.belumTercakupBarPct, 1)}%
                    </span>
                    {neraca.keseimbangan.belumTercakupBarPct >= 24 && (
                      <span className="text-[10px] font-bold opacity-95 truncate max-w-full mt-0.5">
                        Belum Terpetakan
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Keterangan 2 Kolom di Bawah Bar (Sesuai Kanan Atas Gambar 2) */}
              <div className="grid grid-cols-2 gap-3 pt-0.5">
                <div className="p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#259E2C] shrink-0" />
                    <span>Sudah Terpetakan</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                    ≈ {fmtTon(neraca.keseimbangan.totalTerdataTon, 1)}{' '}
                    <span className="text-[11px] font-bold text-slate-600">Ton/Thn</span>
                  </div>
                  <div className="text-[10px] text-emerald-800 font-semibold mt-0.5">
                    Luar {fmtTon(neraca.pasokanLuar.estimasiTahunanTon, 1)} T + Lokal{' '}
                    {fmtTon(neraca.produksiLokal.berasTon, 1)} T
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-rose-50/90 border border-rose-200/80">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-900">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E02424] shrink-0" />
                    <span>Belum Terpetakan</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                    ≈ {fmtTon(neraca.keseimbangan.belumTercakupTon, 1)}{' '}
                    <span className="text-[11px] font-bold text-slate-600">Ton/Thn</span>
                  </div>
                  <div className="text-[10px] text-rose-800 font-semibold mt-0.5">
                    {neraca.keseimbangan.isSurplus
                      ? 'Seluruh kebutuhan wilayah tercakup'
                      : 'Ritel/pasar belum terdata sistem'}
                  </div>
                </div>
              </div>
            </div>

            {/* Kartu Samping Hijau Checkmark: Konsumsi per Kapita 192,14 gram (Sesuai Kiri Bawah Gambar 2) */}
            <div className="sm:col-span-4 bg-[#E7F7EC] border border-emerald-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center h-full">
              <div className="w-10 h-10 rounded-full bg-[#259E2C] text-white flex items-center justify-center shadow-sm mb-2">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold text-emerald-900 leading-snug">
                Konsumsi beras per kapita per hari
              </div>
              <div className="text-lg sm:text-xl font-black text-[#0F5132] mt-1">
                {neraca.konsumsi.gramPerKapitaHari.toLocaleString('id-ID')} gram
              </div>
              <div className="text-[10px] font-bold text-emerald-800/80 mt-0.5">
                ({fmtTon(neraca.konsumsi.kgPerKapitaTahun, 2)} kg/kapita/thn)
              </div>
            </div>
          </div>

          {/* Rincian Kualitas Validasi Sumber Pasokan & Catatan Interpretasi */}
          <div className="space-y-2.5 pt-2 border-t border-emerald-100">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Tervalidasi (Manual ✓ AI): {neraca.pasokanLuar.jumlahTervalidasi} toko ({fmtTon(neraca.pasokanLuar.tervalidasiTon, 1)} T/Thn)
              </span>
              {neraca.pasokanLuar.jumlahPerluVerifikasi > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  Perlu Verifikasi: {neraca.pasokanLuar.jumlahPerluVerifikasi} toko ({fmtTon(neraca.pasokanLuar.perluVerifikasiTon, 1)} T/Thn)
                </span>
              )}
              {neraca.pasokanLuar.jumlahAiTurnover > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 font-bold">
                  Estimasi AI × Perputaran: {neraca.pasokanLuar.jumlahAiTurnover} toko ({fmtTon(neraca.pasokanLuar.aiTurnoverTon, 1)} T/Thn)
                </span>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 text-[11px] text-slate-600 leading-relaxed">
              <b className="text-slate-800">Catatan Interpretasi:</b> Bagian merah (
              <b>{fmtTon(neraca.keseimbangan.belumTercakupBarPct, 1)}%</b>) menunjukkan estimasi kebutuhan konsumsi
              warga yang belum terpetakan dari sampel toko pada sistem saat ini,{' '}
              <b>bukan menunjukkan kelangkaan fisik beras di pasar</b>.
            </div>
          </div>
        </div>

        {/* PANEL KANAN (5 KOLOM): GRAFIK PERBANDINGAN PASOKAN LUAR DAERAH DAN PRODUKSI LOKAL */}
        <div className="xl:col-span-5 bg-white border border-emerald-100 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2 uppercase tracking-tight">
              <BarChart3 className="w-5 h-5 text-sky-700 shrink-0" />
              <span>Perbandingan Pasokan Luar &amp; Produksi Lokal</span>
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Perbandingan volume beras tahunan (Ton Beras/Tahun) terhadap kebutuhan {neraca.wilayahPendek}
            </p>
          </div>

          {!neraca.produksiLokal.available ? (
            <div className="py-12 px-4 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-semibold">
              Data produksi padi lokal belum tersedia pada database aktif sehingga grafik perbandingan belum dapat ditampilkan penuh.
            </div>
          ) : (
            <div className="w-full h-[230px] min-w-0">
              {isChartReady && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={comparisonChartData}
                    margin={{ top: 24, right: 16, left: 4, bottom: 8 }}
                    barSize={56}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="labelPendek"
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fontWeight: 600, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${Number(v).toLocaleString('id-ID')}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(16, 185, 129, 0.06)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const row = payload[0].payload as (typeof comparisonChartData)[number];
                        return (
                          <div className="bg-white border border-emerald-200 rounded-xl p-3 shadow-lg text-xs space-y-1">
                            <div className="font-black text-slate-900">{row.kategori}</div>
                            <div className="font-extrabold text-emerald-800 text-sm">
                              {fmtTon(row.ton, 2)} Ton Beras/Tahun
                            </div>
                            <div className="text-slate-700 font-bold">
                              Kontribusi: {fmtTon(row.persenKebutuhan, 2)}% dari kebutuhan wilayah
                            </div>
                            <div className="text-[11px] text-slate-500">{row.detail}</div>
                            <div className="text-[10px] text-slate-400 font-semibold">{row.periode}</div>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="ton" name="Volume Beras (Ton/Tahun)" radius={[10, 10, 0, 0]}>
                      {comparisonChartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.warna} />
                      ))}
                      <LabelList
                        dataKey="persenKebutuhan"
                        position="top"
                        formatter={(val) => `${Number(val ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 1 })}% keb.`}
                        style={{ fontSize: 11, fontWeight: 800, fill: '#0F172A' }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {/* Legenda & Rincian Daerah Asal Pasokan Aktual */}
          <div className="pt-2 border-t border-emerald-100 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-sky-800">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0284c7]" />
                Luar Daerah ({neraca.pasokanLuar.periodeObservasiLabel})
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-800">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#16a34a]" />
                Produksi Lokal (Tahun {neraca.produksiLokal.tahunProduksi})
              </span>
            </div>

            {neraca.pasokanLuar.asalDaerahBreakdown.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {neraca.pasokanLuar.asalDaerahBreakdown.slice(0, 5).map((item) => (
                  <span
                    key={item.asal}
                    className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200/80 text-[10px] font-bold text-sky-900"
                  >
                    {item.asal}: {fmtTon(item.tahunanTon, 1)} T/Thn ({item.jumlahTitik} toko)
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 font-medium">
                Belum ada titik pemasok luar daerah yang tercatat pada filter wilayah ini.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          BARIS 3: TREN PASOKAN BERAS MULTI-TAHUN & PANEL INSIGHT UTAMA (GAMBAR 2)
      ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* PANEL KIRI (7 KOLOM): GRAFIK TREN PASOKAN BERAS */}
        <div className="xl:col-span-7 bg-white border border-emerald-100 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2 uppercase tracking-tight">
                <TrendingUp className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>Tren Pasokan Beras {neraca.wilayahPendek}</span>
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">
                Perkembangan produksi beras lokal hasil konversi GKG ({neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%) &amp; posisi pasokan luar terdata
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[10px] font-extrabold text-emerald-800">
              <Database className="w-3 h-3" />
              {neracaDataset.sumberDatabase === 'supabase_live' ? 'Supabase Live' : 'Statistik Resmi DKPP'}
            </span>
          </div>

          {!neraca.tren.tersedia ? (
            <div className="my-auto py-10 px-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
              <div className="text-sm font-extrabold text-slate-800">
                {neraca.tren.alasanTidakTersedia || 'Data historis belum mencukupi untuk menampilkan tren.'}
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Data produksi beras tingkat kelurahan saat ini baru memuat tahun referensi {neraca.produksiLokal.tahunProduksi}. Pilih cakupan{' '}
                <b>Kecamatan</b> atau <b>Seluruh Kota Cilegon</b> untuk melihat tren 5 tahun (2021–2025).
              </p>
            </div>
          ) : (
            <div className="w-full h-[250px] min-w-0">
              {isChartReady && (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={neraca.tren.data}
                    margin={{ top: 16, right: 16, left: 4, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="periode"
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fontWeight: 600, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${Number(v).toLocaleString('id-ID')}`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload || !payload.length) return null;
                        const row = payload[0].payload as (typeof neraca.tren.data)[number];
                        return (
                          <div className="bg-white border border-emerald-200 rounded-xl p-3 shadow-lg text-xs space-y-1">
                            <div className="font-black text-slate-900">Tahun {label}</div>
                            <div className="text-emerald-700 font-bold">
                              Produksi Beras Lokal: {fmtTon(row.produksiLokalBerasTon, 2)} Ton
                            </div>
                            <div className="text-slate-500 text-[11px]">
                              (Dari {fmtTon(row.produksiGkgTon, 1)} Ton GKG × {neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%)
                            </div>
                            {row.pasokanLuarTerdataTon !== null && (
                              <div className="text-sky-700 font-bold pt-0.5">
                                Pasokan Luar Terdata (Aktif): {fmtTon(row.pasokanLuarTerdataTon, 1)} Ton/Thn
                              </div>
                            )}
                          </div>
                        );
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: 700 }} />
                    <Bar
                      dataKey="produksiLokalBerasTon"
                      name="Produksi Beras Lokal (Ton)"
                      fill="#16A34A"
                      radius={[6, 6, 0, 0]}
                      barSize={30}
                    />
                    <Bar
                      dataKey="pasokanLuarTerdataTon"
                      name="Pasokan Luar Terdata Aktif (Ton/Thn)"
                      fill="#0284C7"
                      radius={[6, 6, 0, 0]}
                      barSize={30}
                    />
                    <Line
                      type="monotone"
                      dataKey="produksiLokalBerasTon"
                      name="Garis Tren Lokal"
                      stroke="#14532D"
                      strokeWidth={2.2}
                      dot={{ r: 3.5, fill: '#14532D' }}
                      legendType="none"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          <div className="text-[11px] text-slate-500 font-medium pt-1 border-t border-emerald-100">
            Sumber seri historis: Tabel 6 &amp; Tabel 7 Statistik Pertanian 2025 DKPP Kota Cilegon (2021–2025) &amp; Observasi Lapangan AI Vision.
          </div>
        </div>

        {/* PANEL KANAN (5 KOLOM): INSIGHT UTAMA (SESUAI GAMBAR 2) */}
        <div className="xl:col-span-5 bg-white border border-emerald-100 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-emerald-100 pb-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">Insight Utama</h3>
                <p className="text-[11px] text-slate-500 font-semibold">
                  Ringkasan analitik otomatis berbasis data {neraca.wilayahLabel}
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {neraca.insights.map((ins, idx) => (
                <li
                  key={`${ins.tipe}-${idx}`}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FBF6] border border-emerald-100/90"
                >
                  {ins.tipe === 'aman' ? (
                    <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : ins.tipe === 'dominasi' ? (
                    <div className="w-6 h-6 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Info className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-extrabold text-slate-900">{ins.judul}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{ins.isi}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Ringkasan Kompak Tanaman Pangan Alternatif Lapangan */}
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-extrabold text-emerald-950">Observasi Tanaman Pangan Alternatif</div>
              <div className="text-[11px] text-emerald-800 font-medium">
                Sukun, singkong, ubi jalar, jagung ({neraca.tanamanAlternatifLapangan.jumlahTitik} titik / ~
                {neraca.tanamanAlternatifLapangan.luasHa} Ha)
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-black text-emerald-800">
                {fmtTon(neraca.tanamanAlternatifLapangan.estimasiProduksiTon, 2)} Ton
              </div>
              <div className="text-[10px] text-emerald-700 font-bold">Potensi Normatif</div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          BAGIAN BAWAH: DAFTAR TOKO EDITABLE & TABEL OPERASIONAL EKSISTING
          (TETAP DIPERTAHANKAN 100% UTUH SESUAI INSTRUKSI USER)
      ===================================================================== */}

      {/* Tabel Agregasi per Kecamatan */}
      <div className="bg-white/80 border border-emerald-100 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-700" />
          <span>Tabel Rekapitulasi per Kecamatan (Kota Cilegon)</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-emerald-100 text-slate-500 text-[11px]">
                <th className="py-2.5 px-3 font-bold">Kecamatan</th>
                <th className="py-2.5 px-3 font-bold text-center">Sarana Beras</th>
                <th className="py-2.5 px-3 font-bold text-right">Pasokan Terdata</th>
                <th className="py-2.5 px-3 font-bold text-right">Estimasi Pasokan Luar / Tahun</th>
                <th className="py-2.5 px-3 font-bold text-right">Produksi Beras Lokal (2025)</th>
                <th className="py-2.5 px-3 font-bold text-center">Spot Tanaman</th>
                <th className="py-2.5 px-3 font-bold text-right">Estimasi Produksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100 font-medium">
              {rekapKecamatan.map((row) => (
                <tr
                  key={row.kecamatan}
                  onClick={() => handleKecamatanChange(row.kecamatan)}
                  className={`hover:bg-emerald-50/60 transition-colors cursor-pointer ${
                    isKecamatanMatch(selectedKec, row.kecamatan) ? 'bg-emerald-50/80' : ''
                  }`}
                  title={`Klik untuk memfilter Kecamatan ${row.kecamatan}`}
                >
                  <td className="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{row.kecamatan}</span>
                  </td>
                  <td className="py-2.5 px-3 text-center text-sky-700 font-bold">{row.jumlahSarana} Toko</td>
                  <td className="py-2.5 px-3 text-right text-amber-700 font-bold">{row.estimasiPasokanTon} Ton</td>
                  <td className="py-2.5 px-3 text-right text-indigo-700 font-black">
                    {row.estimasiPasokanTahunanTon.toLocaleString('id-ID')} T/Thn
                  </td>
                  <td className="py-2.5 px-3 text-right text-emerald-700 font-black">
                    {row.produksiBerasLokalTon.toLocaleString('id-ID', { maximumFractionDigits: 2 })} T/Thn
                  </td>
                  <td className="py-2.5 px-3 text-center text-emerald-700 font-bold">{row.jumlahTanamanTitik} Titik</td>
                  <td className="py-2.5 px-3 text-right text-violet-700 font-bold">{row.estimasiProduksiTon} Ton</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daftar Toko & Input Cepat Frekuensi × Jumlah Pasokan Beras per Tahun (100% Editable Utuh) */}
      <div className="bg-white/90 border border-emerald-100 rounded-2xl p-4 sm:p-5 lg:p-6 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm lg:text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 lg:w-5 lg:h-5 text-emerald-700" />
              <span>Daftar Toko &amp; Estimasi Pasokan Beras per Tahun</span>
            </h3>
            <p className="text-[11px] lg:text-xs text-slate-500 mt-0.5 font-medium">
              Isi frekuensi &amp; jumlah kiriman langsung pada baris toko untuk memperbarui estimasi tahunan. Jika belum diisi, sistem memakai stok AI × koefisien perputaran awal.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] lg:text-xs font-extrabold">
            <span className="px-2.5 py-1 lg:px-3 lg:py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
              Total Luar Cilegon: {ringkasanTahunan.totalKotaTon.toLocaleString('id-ID', { maximumFractionDigits: 1 })} T/Thn
            </span>
            {ringkasanTahunan.lokalTon > 0 && (
              <span
                className="px-2.5 py-1 lg:px-3 lg:py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                title="Tidak dijumlahkan ke total kota agar tidak hitung ganda"
              >
                Sirkulasi Lokal: {ringkasanTahunan.lokalTon.toLocaleString('id-ID', { maximumFractionDigits: 1 })} T/Thn
              </span>
            )}
          </div>
        </div>

        <KameraEstimasiTahunanTable
          records={filteredData}
          kalibrasi={kalibrasi}
          canEdit={canEdit}
          onQuickSave={onQuickSave}
        />
      </div>

      {/* Daftar Kontribusi Enumerator (Crowdsourcing) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white border border-emerald-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-700" />
            <span>Daftar Data Crowdsourcing &amp; Enumerator</span>
            <span className="ml-auto text-[10px] font-bold text-slate-500">{kontribusiTerbaru.length} terbaru</span>
          </h3>

          {kontribusiTerbaru.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-medium">
              Belum ada data kiriman enumerator untuk wilayah ini.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-emerald-100">
              <table className="w-full min-w-[640px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-emerald-50 text-slate-500 text-[10px] uppercase tracking-wider">
                    <th className="py-2 px-3 font-bold">Waktu</th>
                    <th className="py-2 px-3 font-bold">Enumerator (Nama &amp; Gmail)</th>
                    <th className="py-2 px-3 font-bold">Data</th>
                    <th className="py-2 px-3 font-bold">Lokasi</th>
                    <th className="py-2 px-3 font-bold text-right">Estimasi</th>
                    <th className="py-2 px-3 font-bold text-right">Pasokan/Thn</th>
                    <th className="py-2 px-3 font-bold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {kontribusiTerbaru.map((r, i) => {
                    const en = getEnumerator(r);
                    const sumber = jenisSumber(r);
                    const estimasiKg =
                      r.mode === 'pasokan_beras'
                        ? Number(r.estimasi_pasokan_kg) || 0
                        : Number(r.estimasi_produksi_kg) || 0;
                    return (
                      <tr key={r.id || `kontribusi-${i}`} className="hover:bg-emerald-50/60 transition-colors align-top">
                        <td className="py-2 px-3 whitespace-nowrap text-slate-600">
                          {r.created_at
                            ? new Date(r.created_at).toLocaleString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '-'}
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-bold text-slate-900 leading-tight">{en.nama}</div>
                          <div className="text-[10px] text-slate-500 break-all">{en.email || 'Gmail tidak tercatat'}</div>
                          <span
                            className={`inline-block mt-1 text-[9px] font-black px-1.5 py-0.5 rounded-full border ${
                              sumber === 'petugas'
                                ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                                : sumber === 'enumerator'
                                ? 'bg-sky-100 text-sky-700 border-sky-300'
                                : 'bg-slate-100 text-slate-600 border-slate-300'
                            }`}
                          >
                            {sumber === 'petugas' ? 'PETUGAS DKPP' : sumber === 'enumerator' ? 'ENUMERATOR' : 'LAINNYA'}
                          </span>
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className={`font-bold ${r.mode === 'pasokan_beras' ? 'text-sky-700' : 'text-emerald-700'}`}>
                            {r.mode === 'pasokan_beras' ? 'Pasokan Beras' : 'Tanaman Pangan'}
                          </span>
                          <div className="text-[10px] text-slate-500">{r.kategori_label || r.kategori}</div>
                        </td>
                        <td className="py-2 px-3 text-slate-700">
                          <div className="font-semibold leading-tight">
                            {r.nama_lokasi || r.kategori_label || 'Titik Observasi'}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {r.kelurahan}, {r.kecamatan}
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right font-black text-amber-700 whitespace-nowrap">
                          {estimasiKg > 0
                            ? `${(estimasiKg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} Ton`
                            : '-'}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-indigo-700 whitespace-nowrap">
                          {r.mode === 'pasokan_beras' ? (
                            (() => {
                              const est = hitungEstimasiTahunan(r, kalibrasi);
                              return est.tahunanTon > 0 ? (
                                <div>
                                  <div>{formatTonTahun(est.tahunanTon)}</div>
                                  <div className="text-[9px] text-slate-500 font-medium">{LABEL_SUMBER[est.sumber]}</div>
                                </div>
                              ) : (
                                '-'
                              );
                            })()
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {onEdit && (!canEdit || canEdit(r)) ? (
                            <button
                              type="button"
                              onClick={() => onEdit(r)}
                              className="text-[10px] text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg mx-auto transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                          ) : (
                            <span
                              className="text-[10px] text-slate-400"
                              title="Hanya Admin atau pendata yang dapat mengedit"
                            >
                              🔒
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-emerald-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-700" />
            <span>Kontributor Teratas</span>
          </h3>
          {kontributor.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 font-medium">Belum ada kontributor.</div>
          ) : (
            <ol className="space-y-2">
              {kontributor.map((k, idx) => (
                <li
                  key={k.email || k.nama}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100"
                >
                  <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{k.nama}</div>
                    <div className="text-[10px] text-slate-500 truncate">{k.email || 'Gmail tidak tercatat'}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-black text-emerald-700">{k.jumlah} foto</div>
                    <div className="text-[10px] text-amber-700 font-bold">
                      {(k.pasokanKg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} Ton
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Info Footnote */}
      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <AlertCircle className="w-4 h-4 shrink-0 text-slate-500" />
        <span>
          Seluruh data bersumber dari Statistik Pertanian Resmi DKPP Kota Cilegon (konversi GKG → Beras{' '}
          {neraca.produksiLokal.faktorKonversiPct.toLocaleString('id-ID')}%) &amp; observasi lapangan terverifikasi AI Vision.
        </span>
      </div>
    </div>
  );
}

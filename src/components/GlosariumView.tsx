"use client";

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  X,
  RotateCcw,
  ArrowLeft,
  AlertCircle,
  Tag,
} from 'lucide-react';
import {
  GLOSSARY_ITEMS,
  GLOSSARY_CATEGORIES,
  ALPHABET_LETTERS,
  type GlossaryCategory,
  type GlossaryItem,
} from '@/data/glossary';

interface GlosariumViewProps {
  onBack?: () => void;
}

const CATEGORY_BADGE_STYLES: Record<GlossaryCategory, string> = {
  'Ketahanan Pangan': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Statistik & Indikator': 'bg-blue-50 text-blue-800 border-blue-200',
  'Analitik & Peramalan': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Teknologi & AI': 'bg-violet-50 text-violet-800 border-violet-200',
  'Data & Sistem Informasi': 'bg-teal-50 text-teal-800 border-teal-200',
  'Istilah Operasional': 'bg-amber-50 text-amber-800 border-amber-200',
};

function getInitialLetter(term: string): string {
  const first = term.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
}

export default function GlosariumView({ onBack }: GlosariumViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua Istilah' | GlossaryCategory>('Semua Istilah');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // 1. Filter berdasarkan pencarian & kategori terlebih dahulu (untuk menentukan huruf mana yang aktif)
  const itemsAfterSearchAndCategory = useMemo(() => {
    return GLOSSARY_ITEMS.filter((item) => {
      if (selectedCategory !== 'Semua Istilah' && item.category !== selectedCategory) {
        return false;
      }

      if (!normalizedQuery) return true;

      const matchTerm = item.term.toLowerCase().includes(normalizedQuery);
      const matchAbbr = item.abbreviation?.toLowerCase().includes(normalizedQuery) ?? false;
      const matchFull = item.fullName?.toLowerCase().includes(normalizedQuery) ?? false;
      const matchDef = item.definition.toLowerCase().includes(normalizedQuery);
      const matchAlias = item.aliases?.some((al) => al.toLowerCase().includes(normalizedQuery)) ?? false;

      return matchTerm || matchAbbr || matchFull || matchDef || matchAlias;
    });
  }, [normalizedQuery, selectedCategory]);

  // 2. Hitung ketersediaan huruf A–Z berdasarkan hasil pencarian & kategori saat ini
  const availableLettersSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of itemsAfterSearchAndCategory) {
      set.add(getInitialLetter(item.term));
    }
    return set;
  }, [itemsAfterSearchAndCategory]);

  // 3. Terapkan filter huruf alfabet bila dipilih
  const filteredItems = useMemo(() => {
    if (!selectedLetter) return itemsAfterSearchAndCategory;
    return itemsAfterSearchAndCategory.filter(
      (item) => getInitialLetter(item.term) === selectedLetter
    );
  }, [itemsAfterSearchAndCategory, selectedLetter]);

  // 4. Kelompokkan hasil per huruf abjad agar mudah dipindai
  const groupedByLetter = useMemo(() => {
    const groups: Array<{ letter: string; items: GlossaryItem[] }> = [];
    const map = new Map<string, GlossaryItem[]>();

    for (const item of filteredItems) {
      const letter = getInitialLetter(item.term);
      const list = map.get(letter);
      if (list) {
        list.push(item);
      } else {
        map.set(letter, [item]);
      }
    }

    for (const letter of ALPHABET_LETTERS) {
      const list = map.get(letter);
      if (list && list.length > 0) {
        groups.push({ letter, items: list });
      }
    }
    return groups;
  }, [filteredItems]);

  // Hitung jumlah istilah per kategori (untuk indikator chip)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 'Semua Istilah': GLOSSARY_ITEMS.length };
    for (const item of GLOSSARY_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua Istilah');
    setSelectedLetter(null);
  };

  const hasActiveFilter =
    normalizedQuery.length > 0 || selectedCategory !== 'Semua Istilah' || selectedLetter !== null;

  return (
    <div className="space-y-5 pb-8 max-w-6xl mx-auto">
      {/* Tombol Kembali ke Beranda (Khusus Desktop / Sub-view) */}
      {onBack && (
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-xs active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-600" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      )}

      {/* A. HEADER HALAMAN GLOSARIUM PANCI */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#03593b] via-[#047857] to-[#10b981] text-white p-5 sm:p-7 shadow-md border border-emerald-700/30">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-12 w-40 h-40 rounded-full bg-emerald-300/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-black uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>Referensi Resmi Terminologi Platform</span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight">
              GLOSARIUM PANCI
            </h1>

            <p className="text-xs sm:text-sm font-bold text-emerald-100">
              Kamus istilah ketahanan pangan, analitik data, statistik, dan teknologi.
            </p>

            <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed font-medium pt-0.5">
              Temukan penjelasan berbagai singkatan dan istilah yang digunakan dalam sistem PANCI untuk membantu memahami informasi dan hasil analisis ketahanan pangan Kota Cilegon.
            </p>
          </div>

          {/* Statistik Ringkas Glosarium */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 bg-black/15 backdrop-blur-xs border border-white/15 rounded-2xl px-4 py-3">
            <div className="text-left sm:text-right">
              <div className="text-2xl sm:text-3xl font-black leading-none text-white">
                {GLOSSARY_ITEMS.length}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-200 mt-1">
                Total Istilah Terdaftar
              </div>
            </div>
            <div className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/20 text-white">
              Menampilkan {filteredItems.length} istilah
            </div>
          </div>
        </div>
      </div>

      {/* PANEL FILTER TERPADU: B. KOTAK PENCARIAN, C. FILTER KATEGORI, D. NAVIGASI ALFABET */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
        {/* B. Kotak Pencarian */}
        <div className="relative">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari singkatan atau istilah, misalnya FSVA, SKPG, Forecast, Machine Learning..."
            aria-label="Cari singkatan atau istilah di Glosarium PANCI"
            className="w-full pl-10 sm:pl-12 pr-24 py-2.5 sm:py-3 rounded-2xl bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 placeholder:font-medium focus:outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
              aria-label="Bersihkan kata kunci pencarian"
            >
              <X className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          )}
        </div>

        {/* C. Filter Kategori (Chip / Tab Responsif) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-600" />
              Filter Kategori
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:flex-wrap pb-1 no-scrollbar">
            {GLOSSARY_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedLetter(null);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 hover:bg-emerald-50/70 text-slate-700 hover:text-emerald-800 border-slate-200 hover:border-emerald-200'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {categoryCounts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* D. Navigasi Alfabet A–Z */}
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-500 block">
            Navigasi Abjad (A – Z)
          </span>
          <div className="flex items-center gap-1 overflow-x-auto sm:flex-wrap pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedLetter(null)}
              className={`shrink-0 px-2.5 h-8 rounded-lg text-[11px] font-black border transition-all cursor-pointer ${
                selectedLetter === null
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                  : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-200'
              }`}
            >
              Semua
            </button>

            {ALPHABET_LETTERS.map((letter) => {
              const isAvailable = availableLettersSet.has(letter);
              const isSelected = selectedLetter === letter;

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    if (!isAvailable) return;
                    setSelectedLetter((prev) => (prev === letter ? null : letter));
                  }}
                  aria-label={`Huruf ${letter}`}
                  title={isAvailable ? `Tampilkan istilah berawalan huruf ${letter}` : `Tidak ada istilah berawalan huruf ${letter}`}
                  className={`shrink-0 w-8 h-8 rounded-lg text-xs font-black border flex items-center justify-center transition-all ${
                    !isAvailable
                      ? 'bg-slate-100/80 text-slate-300 border-slate-100 cursor-not-allowed select-none'
                      : isSelected
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm scale-105 cursor-pointer'
                      : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-200 hover:border-emerald-300 cursor-pointer active:scale-95'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* E & F. DAFTAR ISTILAH ATAU KONDISI KOSONG */}
      {filteredItems.length === 0 ? (
        /* F. Kondisi Hasil Pencarian Kosong */
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black text-slate-800">
              Istilah belum ditemukan.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-md mx-auto">
              Silakan gunakan kata kunci lain atau periksa kembali penulisan istilah.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Pencarian</span>
            </button>
          </div>
        </div>
      ) : (
        /* E. Tampilan Daftar Kartu Istilah Terkelompok per Abjad */
        <div className="space-y-6">
          {groupedByLetter.map(({ letter, items }) => (
            <section key={letter} aria-labelledby={`glossary-heading-${letter}`} className="space-y-3">
              {/* Pembatas Abjad */}
              <div className="flex items-center gap-3">
                <div
                  id={`glossary-heading-${letter}`}
                  className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white font-black text-base flex items-center justify-center shadow-xs shrink-0"
                >
                  {letter}
                </div>
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-bold text-slate-400">
                  {items.length} istilah
                </span>
              </div>

              {/* Grid Kartu Istilah */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white hover:bg-emerald-50/20 rounded-2xl border border-slate-200/90 hover:border-emerald-300/80 p-4 sm:p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      {/* Baris Judul Istilah & Kategori */}
                      <div className="flex items-start justify-between gap-2.5">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug">
                          {item.term}
                        </h3>
                        <span
                          className={`shrink-0 text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                            CATEGORY_BADGE_STYLES[item.category]
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>

                      {/* Kepanjangan Istilah (bila tersedia) */}
                      {item.fullName && (
                        <div className="text-xs sm:text-[13px] font-bold text-emerald-800 leading-snug">
                          {item.fullName}
                        </div>
                      )}

                      {/* Penjelasan Singkat */}
                      <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed font-medium pt-0.5">
                        {item.definition}
                      </p>
                    </div>

                    {/* Footer Kartu (Sumber / Status Verifikasi bila perlu verifikasi) */}
                    {(item.verificationStatus === 'perlu_verifikasi' || item.source) && (
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                        {item.source && (
                          <span className="text-slate-400 font-semibold">
                            Rujukan: {item.source}
                          </span>
                        )}
                        {item.verificationStatus === 'perlu_verifikasi' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                            <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>Perlu Verifikasi Konteks</span>
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

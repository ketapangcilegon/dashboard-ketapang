"use client";

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { MessageSquare, Layers, Lightbulb, X } from 'lucide-react';
import AIIntelligencePanel, { MatchedPin, MapAction } from './AIIntelligencePanel';
import ErrorBoundary from './ErrorBoundary';

// ============================================================
// AIIntelligenceView
// Full-view split layout: 40% peta GIS kiri | 60% chat AI kanan
// Dilengkapi Single-Tree Rendering, Memory-Leak Prevention, & ErrorBoundary
// ============================================================

// Dynamic import peta agar tidak SSR
const AIIntelligenceMap = dynamic(
  () => import('./AIIntelligenceMap'),
  { 
    ssr: false, 
    loading: () => (
      <div className="w-full h-full min-h-[300px] flex items-center justify-center bg-slate-100/80 rounded-2xl">
        <div className="flex flex-col items-center gap-2.5 text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
          <span className="text-xs font-bold text-slate-600">Memuat Peta Spasial GIS…</span>
        </div>
      </div>
    )
  }
);

export default function AIIntelligenceView() {
  const [highlightWilayah, setHighlightWilayah] = useState<string[]>([]);
  const [highlightPins, setHighlightPins] = useState<MatchedPin[]>([]);
  const [mapAction, setMapAction] = useState<MapAction | null>(null);
  const [activeTab, setActiveTab] = useState<'split' | 'map' | 'chat'>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 'split' : 'chat'
  );
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [showRagInfo, setShowRagInfo] = useState<boolean>(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const checkScreen = () => {
        const desktop = window.innerWidth >= 768;
        setIsDesktop(desktop);
        setActiveTab((prev) => {
          if (!desktop && prev === 'split') return 'chat';
          return prev;
        });
      };
      checkScreen();
      window.addEventListener('resize', checkScreen);
      return () => window.removeEventListener('resize', checkScreen);
    }
  }, []);

  const handleWilayahHighlight = useCallback((wilayah: string[]) => {
    setHighlightWilayah(wilayah);
  }, []);

  const handlePinsHighlight = useCallback((pins: MatchedPin[]) => {
    setHighlightPins(pins);
  }, []);

  const handleMapAction = useCallback((action: MapAction) => {
    setMapAction({ ...action });
    if (typeof window !== 'undefined') {
      if (window.innerWidth >= 768) {
        setActiveTab((prev) => (prev === 'chat' ? 'split' : prev));
      } else {
        setActiveTab('map');
      }
    }
  }, []);

  // Handler Reverse Intelligence & Agri-Advisory dari klik peta
  const handleTriggerChatPrompt = useCallback((prompt: string) => {
    setPendingPrompt(prompt);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setActiveTab('chat');
    }
  }, []);

  const handleClearPendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  return (
    <ErrorBoundary fallbackTitle="Kendala Memuat Food Security Intelligence">
      <div className="flex flex-col md:h-[calc(100dvh-7.5rem)] md:min-h-[540px] min-h-0 w-full">
        
        {/* Page Header */}
        <div className="mb-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-stretch gap-3 min-w-0">
              <div className="w-1 bg-gradient-to-b from-emerald-500 to-emerald-700 rounded-full shrink-0" />
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-slate-800 text-sm sm:text-base tracking-wide leading-snug">
                  Chat PANCI - Food Security Intelligence
                </h2>
                <button
                  type="button"
                  onClick={() => setShowRagInfo((prev) => !prev)}
                  className={`p-1.5 rounded-full transition-all border flex items-center justify-center cursor-pointer shrink-0 ${
                    showRagInfo
                      ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm ring-2 ring-amber-300 scale-105'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-300 shadow-2xs'
                  }`}
                  title="Penjelasan Metode Grounded RAG Chat PANCI"
                  aria-label="Penjelasan Metode Grounded RAG Chat PANCI"
                >
                  <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400 text-amber-600 lamp-blink-glow" />
                </button>
              </div>
            </div>

            {/* Desktop Layout Tabs Toggle */}
            {isDesktop && (
              <div className="flex items-center gap-1 bg-slate-100 border border-slate-200/80 rounded-xl p-1 shadow-sm shrink-0">
                {[
                  { key: 'split', label: 'SPLIT', icon: <span className="text-[11px] font-bold">⊞</span> },
                  { key: 'map', label: 'PETA', icon: <Layers className="w-3 h-3" /> },
                  { key: 'chat', label: 'CHAT', icon: <MessageSquare className="w-3 h-3" /> },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as typeof activeTab)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      activeTab === tab.key
                        ? 'bg-white text-emerald-800 shadow-sm border border-slate-200 font-black'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {showRagInfo && (
            <div className="mt-2.5 bg-gradient-to-br from-amber-50 via-yellow-50/80 to-emerald-50 border border-amber-300/90 rounded-2xl p-3.5 text-slate-800 shadow-sm text-left animate-in fade-in slide-in-from-top-2 duration-200 max-w-4xl">
              <div className="flex items-center justify-between pb-1.5 border-b border-amber-200">
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-tight text-amber-950 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 fill-amber-500 text-amber-700 shrink-0" />
                  Konsep &amp; Metodologi Chat PANCI (Grounded RAG Intelligence)
                </span>
                <button
                  type="button"
                  onClick={() => setShowRagInfo(false)}
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded-md hover:bg-black/5 cursor-pointer"
                  aria-label="Tutup Info"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="pt-2 text-[11px] sm:text-xs leading-relaxed text-slate-700 space-y-1.5">
                <p>
                  <strong>Metode Retrieval-Augmented Generation (RAG) Terverifikasi:</strong> Chat PANCI dirancang menggunakan arsitektur <em>Grounded RAG</em>, di mana model kecerdasan buatan tidak mengarang bebas, melainkan terlebih dahulu menelusuri dan mengikat (<em>grounding</em>) jawabannya secara ketat pada <strong>Dokumen Pengetahuan Internal (<em>Internal Knowledge Documents</em>)</strong> resmi pemerintah.
                </p>
                <p>
                  <strong>Sumber Grounding Internal &amp; Database Aktif:</strong>
                  <br />• <strong>Dokumen Resmi Internal (Knowledge Base):</strong> Perda RPJMD Kota Cilegon, Renstra DKPP 2025–2030, Petunjuk Teknis FSVA &amp; SKPG Badan Pangan Nasional, UU No. 18/2012 tentang Pangan, publikasi Susenas &amp; DKB BPS, serta Laporan Neraca Bahan Makanan (NBM).
                  <br />• <strong>Integrasi Real-Time Supabase &amp; Spasial GIS:</strong> Terhubung langsung dengan tabel harga harian SAGON 3 pasar, pemetaan FSVA 43 kelurahan terbaru, surveilans bulanan SKPG, peramalan ML &amp; EWS, serta poligon sawah dan kelembagaan tani-nelayan di peta GIS.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Area - Single Render Tree */}
        <div className="flex-1 min-h-0 relative">
          
          {isDesktop ? (
            /* Desktop View */
            <div className="flex h-full gap-4 items-stretch">
              
              {/* Peta GIS */}
              {(activeTab === 'split' || activeTab === 'map') && (
                <div className={`relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 h-full transition-all duration-200 ${
                  activeTab === 'split' ? 'w-[42%] lg:w-[40%] shrink-0' : 'w-full flex-1'
                }`}>
                  <ErrorBoundary fallbackTitle="Kendala Memuat Peta GIS">
                    <AIIntelligenceMap 
                      activeTab={activeTab}
                      highlightWilayah={highlightWilayah} 
                      highlightPins={highlightPins}
                      mapAction={mapAction}
                      onTriggerChatPrompt={handleTriggerChatPrompt}
                    />
                  </ErrorBoundary>
                </div>
              )}

              {/* Panel Chat AI */}
              {(activeTab === 'split' || activeTab === 'chat') && (
                <div className={`h-full min-h-0 flex flex-col ${activeTab === 'split' ? 'w-[58%] lg:w-[60%] flex-1 min-w-0' : 'w-full'}`}>
                  <ErrorBoundary fallbackTitle="Kendala Memuat Chat AI">
                    <AIIntelligencePanel
                      onWilayahHighlight={handleWilayahHighlight}
                      onPinsHighlight={handlePinsHighlight}
                      onMapAction={handleMapAction}
                      externalPrompt={pendingPrompt}
                      onClearExternalPrompt={handleClearPendingPrompt}
                      isFullScreen={true}
                      isFullChat={activeTab === 'chat'}
                    />
                  </ErrorBoundary>
                </div>
              )}
            </div>
          ) : (
            /* Mobile View (Single Mounted Component, No Duplicate DOM / Leaflet instances) */
            <div className="flex flex-col gap-3 w-full pb-6">
              {/* Mobile Tab Selector */}
              <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-sm shrink-0">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-2 rounded-lg text-xs font-black text-center uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === 'chat' || activeTab === 'split' 
                      ? 'bg-white text-emerald-800 shadow-sm border border-slate-200 font-extrabold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  💬 Chat AI
                </button>
                <button
                  onClick={() => setActiveTab('map')}
                  className={`flex-1 py-2 rounded-lg text-xs font-black text-center uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === 'map' 
                      ? 'bg-white text-emerald-800 shadow-sm border border-slate-200 font-extrabold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🗺️ Peta GIS
                </button>
              </div>

              {/* Mobile Tab Content */}
              {(activeTab === 'chat' || activeTab === 'split') && (
                <div className="h-[70vh] min-h-[460px] max-h-[720px] w-full shrink-0">
                  <ErrorBoundary fallbackTitle="Kendala Memuat Chat AI">
                    <AIIntelligencePanel
                      onWilayahHighlight={handleWilayahHighlight}
                      onPinsHighlight={handlePinsHighlight}
                      onMapAction={handleMapAction}
                      externalPrompt={pendingPrompt}
                      onClearExternalPrompt={handleClearPendingPrompt}
                      isFullScreen={true}
                      isFullChat={activeTab === 'chat'}
                    />
                  </ErrorBoundary>
                </div>
              )}

              {activeTab === 'map' && (
                <div className="h-[70vh] min-h-[460px] max-h-[720px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 relative shrink-0 w-full">
                  <ErrorBoundary fallbackTitle="Kendala Memuat Peta GIS">
                    <AIIntelligenceMap 
                      activeTab={activeTab}
                      highlightWilayah={highlightWilayah} 
                      highlightPins={highlightPins}
                      mapAction={mapAction}
                      onTriggerChatPrompt={handleTriggerChatPrompt}
                    />
                  </ErrorBoundary>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
}

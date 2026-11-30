/**
 * Database Terpusat Glosarium & Terminologi PANCI
 * (Partner Analisis Pangan Cilegon — Dinas Ketahanan Pangan dan Pertanian Kota Cilegon)
 *
 * Dirancang modular & konsisten agar dapat digunakan ulang oleh:
 * - Halaman Glosarium & Terminologi
 * - Tooltip indikator & grafik dashboard
 * - Keterangan peta FSVA & SKPG
 * - Modul ML Forecasting & EWS
 * - Referensi terminologi Chat PANCI
 */

export type GlossaryCategory =
  | 'Ketahanan Pangan'
  | 'Statistik & Indikator'
  | 'Analitik & Peramalan'
  | 'Teknologi & AI'
  | 'Data & Sistem Informasi'
  | 'Istilah Operasional';

export type VerificationStatus = 'verified' | 'perlu_verifikasi';

export interface GlossaryItem {
  id: string;
  term: string;
  abbreviation?: string;
  fullName?: string;
  definition: string;
  category: GlossaryCategory;
  aliases?: string[];
  source?: string;
  verificationStatus: VerificationStatus;
}

export const GLOSSARY_CATEGORIES: ReadonlyArray<'Semua Istilah' | GlossaryCategory> = [
  'Semua Istilah',
  'Ketahanan Pangan',
  'Statistik & Indikator',
  'Analitik & Peramalan',
  'Teknologi & AI',
  'Data & Sistem Informasi',
  'Istilah Operasional',
];

const RAW_GLOSSARY_ITEMS: GlossaryItem[] = [
  // ─── A ──────────────────────────────────────────────────────────────────────
  {
    id: 'ai',
    term: 'AI',
    abbreviation: 'AI',
    fullName: 'Artificial Intelligence (Kecerdasan Buatan)',
    definition:
      'Teknologi komputasi yang memungkinkan sistem menganalisis data kompleks, mengenali pola tersembunyi, serta menyusun sintesis dan rekomendasi kebijakan secara otomatis.',
    category: 'Teknologi & AI',
    aliases: ['Artificial Intelligence', 'Kecerdasan Buatan'],
    source: 'Modul AI Insight & Chat PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'ai-insight',
    term: 'AI Insight',
    fullName: 'Analisis dan Interpretasi Otomatis Berbasis AI',
    definition:
      'Fitur analisis dan interpretasi data indikator ketahanan pangan menggunakan kecerdasan buatan untuk menghasilkan rangkuman eksekutif serta rekomendasi intervensi kebijakan daerah.',
    category: 'Teknologi & AI',
    aliases: ['Insight Ketahanan Pangan'],
    source: 'Modul AI Insight PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'ai-vision',
    term: 'AI Vision',
    fullName: 'Computer Vision Berbasis Kecerdasan Buatan',
    definition:
      'Teknologi AI untuk menganalisis citra atau foto lapangan secara visual, seperti mengenali stok karung beras di toko pemasok maupun jenis tanaman pangan lokal pada modul Kamera Cerdas.',
    category: 'Teknologi & AI',
    aliases: ['Kamera Cerdas AI Vision', 'Multimodal Vision'],
    source: 'Modul Kamera Cerdas & Peta Pasokan',
    verificationStatus: 'verified',
  },
  {
    id: 'aman',
    term: 'Aman',
    definition:
      'Status operasional yang menunjukkan nilai suatu indikator berada dalam ambang batas terkendali dan tidak mengindikasikan tekanan harga, kerawanan pangan, maupun gangguan gizi.',
    category: 'Istilah Operasional',
    aliases: ['Status Aman', 'Hijau'],
    source: 'SKPG, SAGON & Integrated EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'api',
    term: 'API',
    abbreviation: 'API',
    fullName: 'Application Programming Interface',
    definition:
      'Antarmuka standar pemrograman yang memungkinkan dua aplikasi atau sistem (seperti dashboard PANCI, database Supabase, BMKG, dan SAGON) bertukar data secara otomatis.',
    category: 'Data & Sistem Informasi',
    aliases: ['Application Programming Interface', 'REST API'],
    source: 'Arsitektur Backend PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'auto-scraping',
    term: 'Auto-Scraping',
    fullName: 'Pengambilan Data Web Otomatis',
    definition:
      'Proses ekstraksi dan sinkronisasi data secara otomatis dan terjadwal dari sumber web resmi pemerintah ke dalam basis data analitik aplikasi.',
    category: 'Data & Sistem Informasi',
    aliases: ['Web Scraping', 'Sinkronisasi Otomatis SAGON'],
    source: 'Pipeline Integrasi Harga SAGON',
    verificationStatus: 'verified',
  },
  {
    id: 'availability',
    term: 'Availability',
    fullName: 'Ketersediaan Pangan (Pilar Ketahanan Pangan)',
    definition:
      'Pilar pertama ketahanan pangan yang mencerminkan kondisi tersedianya pangan dalam jumlah cukup dan bermutu, baik dari produksi domestik/lokal, cadangan pangan, maupun pasokan luar daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Aspek Ketersediaan'],
    source: 'UU No. 18/2012 & Bapanas',
    verificationStatus: 'verified',
  },

  // ─── B ──────────────────────────────────────────────────────────────────────
  {
    id: 'backtesting',
    term: 'Backtesting',
    fullName: 'Pengujian Historis Model Peramalan',
    definition:
      'Metode evaluasi model peramalan dengan mengujinya pada data historis aktual guna mengukur tingkat ketepatan prediksi sebelum digunakan untuk proyeksi masa depan.',
    category: 'Analitik & Peramalan',
    aliases: ['Walk-Forward Validation', 'Uji Historis'],
    source: 'Modul Validasi Model ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'bapanas',
    term: 'BAPANAS',
    abbreviation: 'BAPANAS',
    fullName: 'Badan Pangan Nasional',
    definition:
      'Lembaga pemerintah tingkat nasional yang melaksanakan tugas pemerintahan di bidang ketahanan pangan, termasuk penetapan standar IKP, FSVA, SKPG, CPPD, dan stabilisasi harga.',
    category: 'Ketahanan Pangan',
    aliases: ['Badan Pangan Nasional', 'NFA'],
    source: 'Perpres No. 66 Tahun 2021',
    verificationStatus: 'verified',
  },
  {
    id: 'baseline',
    term: 'Baseline',
    fullName: 'Data Dasar / Periode Acuan',
    definition:
      'Nilai dasar atau periode tahun/bulan acuan yang digunakan sebagai titik tolak pembanding untuk mengukur perubahan, capaian kinerja, maupun tren indikator.',
    category: 'Istilah Operasional',
    aliases: ['Tahun Dasar', 'Data Acuan'],
    source: 'RPJMD, Renstra DKPP & Dashboard PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'bb-u',
    term: 'BB/U',
    abbreviation: 'BB/U',
    fullName: 'Berat Badan menurut Umur',
    definition:
      'Indikator antropometri standar kesehatan untuk menilai status gizi balita (Sangat Kurang, Kurang, Normal, atau Risiko Berat Badan Lebih) berdasarkan perbandingan berat badan terhadap umur.',
    category: 'Statistik & Indikator',
    aliases: ['Berat Badan menurut Umur', 'Antropometri Balita'],
    source: 'Permenkes No. 2/2020 & Juknis SKPG Bapanas',
    verificationStatus: 'verified',
  },
  {
    id: 'bmkg',
    term: 'BMKG',
    abbreviation: 'BMKG',
    fullName: 'Badan Meteorologi, Klimatologi, dan Geofisika',
    definition:
      'Lembaga pemerintah nonkementerian penyedia informasi resmi prakiraan cuaca, curah hujan, suhu, dan iklim yang digunakan sebagai data dukung kewaspadaan agroklimat pada SKPG.',
    category: 'Ketahanan Pangan',
    aliases: ['Badan Meteorologi Klimatologi dan Geofisika'],
    source: 'Data Dukung Cuaca SKPG PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'borda-count',
    term: 'Borda Count',
    fullName: 'Metode Pemeringkatan Komposit Borda',
    definition:
      'Metode pengambilan keputusan multikriteria yang menggabungkan beberapa urutan peringkat indikator (seperti peringkat FSVA dan peringkat gizi kurang SKPG) menjadi satu skor prioritas lokus terpadu.',
    category: 'Analitik & Peramalan',
    aliases: ['Metode Borda', 'Skor Borda'],
    source: 'Modul Peta Tematik Layer Borda PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'bpan',
    term: 'BPAN',
    abbreviation: 'BPAN',
    fullName: 'Bantuan Premi Asuransi Nelayan',
    definition:
      'Program perlindungan jaminan sosial ketenagakerjaan/asuransi bagi nelayan kecil terhadap risiko kecelakaan kerja di laut maupun di darat.',
    category: 'Ketahanan Pangan',
    aliases: ['Asuransi Nelayan'],
    source: 'Profil Perikanan DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'bps',
    term: 'BPS',
    abbreviation: 'BPS',
    fullName: 'Badan Pusat Statistik',
    definition:
      'Lembaga pemerintah penyedia data statistik resmi Indonesia, seperti data Susenas, inflasi, kemiskinan, dan kependudukan yang menjadi rujukan perhitungan indikator pangan.',
    category: 'Statistik & Indikator',
    aliases: ['Badan Pusat Statistik'],
    source: 'Satu Data Indonesia',
    verificationStatus: 'verified',
  },

  // ─── C ──────────────────────────────────────────────────────────────────────
  {
    id: 'champion-model',
    term: 'Champion Model',
    fullName: 'Model Pemenang Seleksi Akurasi (Champion–Challenger)',
    definition:
      'Arsitektur model Machine Learning terbaik pada suatu komoditas yang otomatis dipilih sistem karena menghasilkan tingkat kesalahan (MAPE) paling rendah dalam pengujian backtesting.',
    category: 'Analitik & Peramalan',
    aliases: ['Skema Champion-Challenger', 'Model Utama'],
    source: 'Engine ML Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'confidence-interval',
    term: 'Confidence Interval',
    fullName: 'Interval Kepercayaan (Rentang Estimasi Prediksi)',
    definition:
      'Rentang batas bawah hingga batas atas di sekitar angka peramalan yang menggambarkan tingkat kepastian maupun potensi simpangan prediksi harga di masa depan.',
    category: 'Statistik & Indikator',
    aliases: ['Selang Kepercayaan', 'Rentang Prediksi'],
    source: 'Modul Peramalan Harga ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'cpp',
    term: 'CPP',
    abbreviation: 'CPP',
    fullName: 'Cadangan Pangan Pemerintah',
    definition:
      'Persediaan pangan pokok strategis yang dikuasai dan dikelola oleh pemerintah pusat untuk menanggulangi kerawanan pangan, keadaan darurat, bencana, dan gejolak harga.',
    category: 'Ketahanan Pangan',
    aliases: ['Cadangan Pangan Pemerintah'],
    source: 'UU No. 18/2012 & Perpres No. 125/2022',
    verificationStatus: 'verified',
  },
  {
    id: 'cppd',
    term: 'CPPD',
    abbreviation: 'CPPD',
    fullName: 'Cadangan Pangan Pemerintah Daerah',
    definition:
      'Persediaan pangan pokok (khususnya beras) yang dikelola oleh Pemerintah Kota Cilegon bekerja sama dengan Perum Bulog untuk antisipasi darurat bencana dan intervensi kerawanan pangan daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Cadangan Pangan Pemerintah Daerah', 'Cadangan Beras Pemkot'],
    source: 'DKPP Kota Cilegon & RPJMD',
    verificationStatus: 'verified',
  },
  {
    id: 'csr',
    term: 'CSR',
    abbreviation: 'CSR',
    fullName: 'Client-Side Rendering / Corporate Social Responsibility (Sesuai Konteks)',
    definition:
      'Dalam konteks arsitektur web (sepasang dengan SSR) berarti Client-Side Rendering, yaitu perenderan antarmuka di peramban pengguna; sedangkan dalam konteks kemitraan program daerah merujuk pada Corporate Social Responsibility dunia usaha.',
    category: 'Data & Sistem Informasi',
    aliases: ['Client-Side Rendering', 'Corporate Social Responsibility'],
    source: 'Catatan Konfirmasi Terminologi PANCI',
    verificationStatus: 'perlu_verifikasi',
  },
  {
    id: 'cv',
    term: 'CV',
    abbreviation: 'CV',
    fullName: 'Coefficient of Variation (Koefisien Variasi)',
    definition:
      'Ukuran statistik berupa rasio simpangan baku terhadap nilai rata-rata (dalam persen) untuk mengetahui seberapa besar gejolak atau fluktuasi harga pangan; semakin kecil CV, harga semakin stabil.',
    category: 'Statistik & Indikator',
    aliases: ['Coefficient of Variation', 'Koefisien Variasi'],
    source: 'Bapanas & Modul Stabilitas Harga PANCI',
    verificationStatus: 'verified',
  },

  // ─── D ──────────────────────────────────────────────────────────────────────
  {
    id: 'data-real-time',
    term: 'Data Real-Time',
    fullName: 'Data Waktu Nyata Terkini',
    definition:
      'Aliran data operasional yang diperbarui secara langsung ke basis data dan ditampilkan pada dashboard segera setelah proses pencatatan atau sinkronisasi berlangsung.',
    category: 'Data & Sistem Informasi',
    aliases: ['Live Data'],
    source: 'Panel SAGON Live & Kamera Cerdas PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'desil',
    term: 'Desil',
    fullName: 'Pengelompokan Persepuluhan Peringkat (Desil 1–10)',
    definition:
      'Pembagian wilayah atau populasi terurut menjadi sepuluh kelompok sama besar; pada peta Metode Borda PANCI, Desil 1 menunjukkan kelompok kelurahan dengan prioritas intervensi paling tinggi.',
    category: 'Statistik & Indikator',
    aliases: ['Desil Borda', 'Desil 1-10'],
    source: 'Modul Peta Tematik Layer Borda PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'dss',
    term: 'DSS',
    abbreviation: 'DSS',
    fullName: 'Decision Support System (Sistem Pendukung Keputusan)',
    definition:
      'Sistem informasi berbasis analitik data, pemodelan spasial, dan simulasi yang membantu pimpinan daerah menyusun keputusan kebijakan pangan secara cepat, terukur, dan berbasis bukti.',
    category: 'Data & Sistem Informasi',
    aliases: ['Decision Support System', 'Sistem Pendukung Keputusan'],
    source: 'Arsitektur Utama PANCI',
    verificationStatus: 'verified',
  },

  // ─── E ──────────────────────────────────────────────────────────────────────
  {
    id: 'etl',
    term: 'ETL',
    abbreviation: 'ETL',
    fullName: 'Extract, Transform, Load',
    definition:
      'Rangkaian proses otomatis untuk mengekstrak data mentah dari berbagai sumber, membersihkan serta menyeragamkan formatnya, lalu memuatnya ke dalam tabel basis data siap analisis.',
    category: 'Data & Sistem Informasi',
    aliases: ['Extract Transform Load', 'Pipeline Data'],
    source: 'Pipeline ETL Dataset ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'ews',
    term: 'EWS',
    abbreviation: 'EWS',
    fullName: 'Early Warning System (Sistem Peringatan Dini)',
    definition:
      'Sistem pemantauan terpadu untuk mendeteksi potensi lonjakan harga maupun risiko kerawanan pangan lebih awal (melalui sinyal Aman, Waspada, dan Awas) agar intervensi antisipatif dapat segera dilakukan.',
    category: 'Analitik & Peramalan',
    aliases: ['Early Warning System', 'Sistem Peringatan Dini'],
    source: 'Modul Integrated Food Price EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── F ──────────────────────────────────────────────────────────────────────
  {
    id: 'feature-engineering',
    term: 'Feature Engineering',
    fullName: 'Rekayasa Variabel / Fitur Prediktif',
    definition:
      'Proses membentuk variabel-variabel input turunan dari data mentah (seperti lag harga, rata-rata bergerak, musiman HBKN, dan inflasi) agar model Machine Learning dapat mengenali pola secara optimal.',
    category: 'Analitik & Peramalan',
    aliases: ['Rekayasa Fitur'],
    source: 'Engine ML Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'forecast',
    term: 'Forecast',
    fullName: 'Nilai Perkiraan / Hasil Prediksi',
    definition:
      'Angka estimasi kuantitatif mengenai kondisi atau nilai suatu indikator yang diperkirakan akan terjadi pada periode waktu mendatang.',
    category: 'Analitik & Peramalan',
    aliases: ['Proyeksi', 'Prediksi'],
    source: 'Modul Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'forecast-harga',
    term: 'Forecast Harga',
    fullName: 'Perkiraan Harga Komoditas Pangan',
    definition:
      'Hasil proyeksi harga konsumen komoditas pangan strategis pada periode mendatang (+1 bulan dan +3 bulan) sebagai rujukan antisipasi stabilisasi pasokan dan harga daerah.',
    category: 'Istilah Operasional',
    aliases: ['Proyeksi Harga Pangan', 'Prediksi Harga'],
    source: 'Panel Peramalan Harga Pangan PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'forecasting',
    term: 'Forecasting',
    fullName: 'Metode dan Proses Peramalan Deret Waktu',
    definition:
      'Keseluruhan proses ilmiah memodelkan pola data historis, tren, dan faktor musiman menggunakan metode statistik maupun Machine Learning untuk memproyeksikan kondisi masa depan.',
    category: 'Analitik & Peramalan',
    aliases: ['Pemodelan Peramalan'],
    source: 'Modul Forecast Harga Pangan & EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'fsva',
    term: 'FSVA',
    abbreviation: 'FSVA',
    fullName: 'Food Security and Vulnerability Atlas (Peta Ketahanan dan Kerentanan Pangan)',
    definition:
      'Instrumen pemetaan tematik tahunan yang mengklasifikasikan tingkat ketahanan dan kerentanan pangan struktural wilayah (43 kelurahan di Kota Cilegon) ke dalam Prioritas 1 hingga Prioritas 6.',
    category: 'Ketahanan Pangan',
    aliases: ['Food Security and Vulnerability Atlas', 'Peta Kerentanan Pangan'],
    source: 'Juknis FSVA Badan Pangan Nasional',
    verificationStatus: 'verified',
  },

  // ─── G ──────────────────────────────────────────────────────────────────────
  {
    id: 'gbdt',
    term: 'GBDT',
    abbreviation: 'GBDT',
    fullName: 'Gradient Boosted Decision Trees',
    definition:
      'Algoritma Machine Learning berbasis rangkaian pohon keputusan bertahap yang unggul menangkap pola non-linear dan guncangan harga musiman pada peramalan komoditas.',
    category: 'Teknologi & AI',
    aliases: ['Gradient Boosting', 'Gradient Boosted Decision Trees'],
    source: 'Engine 3-Model ML Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'generative-ai',
    term: 'Generative AI',
    fullName: 'Kecerdasan Buatan Generatif',
    definition:
      'Cabang teknologi AI yang mampu menyintesis berbagai sumber data dan dokumen menjadi narasi penjelasan, ringkasan analitis, visualisasi, serta rekomendasi kebijakan yang terstruktur.',
    category: 'Teknologi & AI',
    aliases: ['GenAI', 'AI Generatif'],
    source: 'Chat PANCI & AI Insight',
    verificationStatus: 'verified',
  },
  {
    id: 'geojson',
    term: 'GeoJSON',
    fullName: 'Geographic JavaScript Object Notation',
    definition:
      'Format standar pertukaran data geospasial berbasis JSON untuk merepresentasikan objek peta digital seperti titik lokasi (pin), garis jaringan, dan batas poligon wilayah.',
    category: 'Data & Sistem Informasi',
    aliases: ['Format Spasial GeoJSON'],
    source: 'Modul WebGIS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'gis',
    term: 'GIS',
    abbreviation: 'GIS',
    fullName: 'Geographic Information System (Sistem Informasi Geografis)',
    definition:
      'Sistem terkomputerisasi untuk menyimpan, memvisualisasikan, dan menganalisis data ketahanan pangan, pertanian, serta perikanan berdasarkan koordinat dan batas spasial wilayah.',
    category: 'Data & Sistem Informasi',
    aliases: ['Geographic Information System', 'SIG', 'Sistem Informasi Geografis'],
    source: 'Peta Spasial PANCI & Serumpun-Padi',
    verificationStatus: 'verified',
  },
  {
    id: 'gkg',
    term: 'GKG',
    abbreviation: 'GKG',
    fullName: 'Gabah Kering Giling',
    definition:
      'Satuan baku hasil panen padi yang telah dikeringkan dan siap digiling menjadi beras konsumsi (menggunakan faktor konversi rendemen resmi BPS/Bapanas).',
    category: 'Ketahanan Pangan',
    aliases: ['Gabah Kering Giling', 'Produksi Padi GKG'],
    source: 'BPS & Statistik Pertanian DKPP Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'gpm',
    term: 'GPM',
    abbreviation: 'GPM',
    fullName: 'Gerakan Pangan Murah',
    definition:
      'Program intervensi stabilisasi pasokan dan harga pangan oleh pemerintah daerah melalui penyediaan komoditas pokok di bawah harga pasar bagi masyarakat.',
    category: 'Ketahanan Pangan',
    aliases: ['Gerakan Pangan Murah', 'Operasi Pasar Murah'],
    source: 'DKPP Kota Cilegon & Bapanas',
    verificationStatus: 'verified',
  },
  {
    id: 'growth-yoy',
    term: 'Growth YoY',
    fullName: 'Pertumbuhan Tahunan (Year-on-Year Growth)',
    definition:
      'Persentase pertumbuhan atau perubahan nilai suatu indikator (seperti harga komoditas) pada bulan berjalan dibandingkan dengan bulan yang sama satu tahun sebelumnya.',
    category: 'Statistik & Indikator',
    aliases: ['Pertumbuhan YoY', 'Perubahan Tahunan'],
    source: 'Panel Harga SAGON, SKPG & EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── H ──────────────────────────────────────────────────────────────────────
  {
    id: 'hbkn',
    term: 'HBKN',
    abbreviation: 'HBKN',
    fullName: 'Hari Besar Keagamaan Nasional',
    definition:
      'Periode perayaan keagamaan utama (seperti Ramadan, Idulfitri, Iduladha, Natal) yang secara historis memicu peningkatan permintaan konsumsi dan perlu diantisipasi stabilitas harganya.',
    category: 'Ketahanan Pangan',
    aliases: ['Hari Besar Keagamaan Nasional'],
    source: 'TPID & Pemantauan Harga DKPP',
    verificationStatus: 'verified',
  },

  // ─── I ──────────────────────────────────────────────────────────────────────
  {
    id: 'ia',
    term: 'IA',
    abbreviation: 'IA',
    fullName: 'Indeks Keterjangkauan Pangan (Indeks Akses Pangan)',
    definition:
      'Komponen indeks bulanan pada analisis SKPG yang menilai keterjangkauan harga pangan masyarakat berdasarkan perubahan harga tahunan (YoY) komoditas strategis (Beras Medium, Minyak Kemasan, dan Telur Ayam Ras).',
    category: 'Statistik & Indikator',
    aliases: ['Indeks Akses Pangan', 'Indeks Keterjangkauan Pangan'],
    source: 'Juknis SKPG 2026 & Form Resmi Bapanas',
    verificationStatus: 'verified',
  },
  {
    id: 'ihk',
    term: 'IHK',
    abbreviation: 'IHK',
    fullName: 'Indeks Harga Konsumen',
    definition:
      'Indikator ekonomi resmi BPS yang mengukur rata-rata perubahan harga sekelompok barang dan jasa yang dikonsumsi rumah tangga dari waktu ke waktu sebagai dasar penghitungan inflasi.',
    category: 'Statistik & Indikator',
    aliases: ['Indeks Harga Konsumen', 'CPI'],
    source: 'Badan Pusat Statistik (BPS)',
    verificationStatus: 'verified',
  },
  {
    id: 'ikp',
    term: 'IKP',
    abbreviation: 'IKP',
    fullName: 'Indeks Ketahanan Pangan',
    definition:
      'Skor komposit skala 0–100 yang ditetapkan Badan Pangan Nasional untuk mengukur capaian ketahanan pangan suatu daerah secara menyeluruh lintas pilar ketersediaan, keterjangkauan, dan pemanfaatan.',
    category: 'Statistik & Indikator',
    aliases: ['Indeks Ketahanan Pangan', 'Food Security Index'],
    source: 'Badan Pangan Nasional (Bapanas)',
    verificationStatus: 'verified',
  },
  {
    id: 'indeks-komposit',
    term: 'Indeks Komposit',
    fullName: 'Nilai Gabungan Multivariabel / Multi-Indikator',
    definition:
      'Nilai tunggal hasil penggabungan tertimbang dari beberapa indikator penyusun (seperti pada FSVA, IKP, SKPG Komposit IA+IP, maupun EWS 4 Dimensi) untuk merangkum kondisi wilayah secara utuh.',
    category: 'Istilah Operasional',
    aliases: ['Skor Komposit', 'Composite Index'],
    source: 'Metodologi FSVA, SKPG & EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'indikator',
    term: 'Indikator',
    fullName: 'Parameter Ukuran Kinerja / Kondisi',
    definition:
      'Ukuran kuantitatif maupun kualitatif yang terstandar untuk menilai capaian, perubahan, atau status suatu aspek ketahanan pangan pada wilayah dan waktu tertentu.',
    category: 'Istilah Operasional',
    aliases: ['Parameter', 'Metrik'],
    source: 'Dashboard KPI & Benchmark PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'inflasi',
    term: 'Inflasi',
    fullName: 'Kenaikan Tingkat Harga Umum Berkelanjutan',
    definition:
      'Kecenderungan naiknya harga barang dan jasa secara umum dan terus-menerus dalam periode tertentu, di mana kelompok pangan bergejolak (volatile food) menjadi salah satu komponen pemantauan utama daerah.',
    category: 'Statistik & Indikator',
    aliases: ['Volatile Food Inflation', 'Inflasi Pangan'],
    source: 'BPS & TPID Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'intervensi-pangan',
    term: 'Intervensi Pangan',
    fullName: 'Tindakan Kebijakan Penanganan Pangan & Gizi',
    definition:
      'Langkah konkret pemerintah daerah (seperti GPM, penyaluran CPPD, bantuan pangan, PMT balita, maupun KAD) untuk meredam gejolak harga dan menanggulangi kerawanan pangan di lokus sasaran.',
    category: 'Istilah Operasional',
    aliases: ['Program Intervensi', 'Penanganan Rawan Pangan'],
    source: 'DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'iot',
    term: 'IoT',
    abbreviation: 'IoT',
    fullName: 'Internet of Things',
    definition:
      'Jaringan perangkat sensor fisik atau instrumen telemetri yang terhubung melalui internet untuk mengirimkan data pemantauan lingkungan dan agroklimat secara otomatis.',
    category: 'Teknologi & AI',
    aliases: ['Internet of Things', 'Sensor Telemetri'],
    source: 'Telemetri Agroklimat PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'ip',
    term: 'IP',
    abbreviation: 'IP',
    fullName: 'Indeks Pemanfaatan Pangan',
    definition:
      'Komponen indeks bulanan pada analisis SKPG yang menilai aspek pemanfaatan pangan dan status gizi masyarakat berdasarkan persentase balita berat badan kurang dan sangat kurang (BB/U).',
    category: 'Statistik & Indikator',
    aliases: ['Indeks Pemanfaatan Pangan'],
    source: 'Juknis SKPG 2026 & Form Resmi Bapanas',
    verificationStatus: 'verified',
  },

  // ─── J ──────────────────────────────────────────────────────────────────────
  {
    id: 'jsonb',
    term: 'JSONB',
    abbreviation: 'JSONB',
    fullName: 'JavaScript Object Notation Binary',
    definition:
      'Tipe penyimpanan data terstruktur dalam format biner terindeks pada basis data PostgreSQL/Supabase yang memungkinkan pencarian dan pembacaan atribut kompleks berlangsung sangat cepat.',
    category: 'Data & Sistem Informasi',
    aliases: ['Binary JSON'],
    source: 'Skema PostgreSQL Supabase PANCI',
    verificationStatus: 'verified',
  },

  // ─── K ──────────────────────────────────────────────────────────────────────
  {
    id: 'kad',
    term: 'KAD',
    abbreviation: 'KAD',
    fullName: 'Kerja Sama Antar Daerah',
    definition:
      'Kemitraan resmi distribusi dan perdagangan pangan antara Pemerintah Kota Cilegon dengan daerah sentra produksi guna menjamin kesinambungan pasokan serta stabilitas harga komoditas.',
    category: 'Ketahanan Pangan',
    aliases: ['Kerja Sama Antar Daerah', 'Kerjasama Antar Daerah'],
    source: 'DKPP & TPID Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'keterjangkauan-pangan',
    term: 'Keterjangkauan Pangan',
    fullName: 'Aksesibilitas Pangan (Accessibility)',
    definition:
      'Pilar kedua ketahanan pangan yang menggambarkan kemampuan rumah tangga dan individu memperoleh pangan yang cukup secara fisik (kemudahan distribusi/pasar) maupun ekonomi (daya beli dan stabilitas harga).',
    category: 'Ketahanan Pangan',
    aliases: ['Akses Pangan', 'Accessibility'],
    source: 'UU No. 18/2012 & Bapanas',
    verificationStatus: 'verified',
  },
  {
    id: 'ketersediaan-pangan',
    term: 'Ketersediaan Pangan',
    fullName: 'Kecukupan Pasokan Pangan Wilayah',
    definition:
      'Kondisi tersedianya pangan pokok dan strategis bagi seluruh penduduk dari hasil produksi pertanian/perikanan lokal, stok cadangan pemerintah/masyarakat, serta pasokan masuk dari luar daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Pilar Ketersediaan'],
    source: 'UU No. 18/2012 & NBM DKPP',
    verificationStatus: 'verified',
  },
  {
    id: 'komoditas-strategis',
    term: 'Komoditas Strategis',
    fullName: 'Komoditas Pangan Pokok dan Penting',
    definition:
      'Kelompok bahan pangan utama (seperti beras, minyak goreng, telur, daging ayam, daging sapi, gula pasir, cabai, dan bawang) yang dikonsumsi luas masyarakat dan sangat memengaruhi inflasi daerah.',
    category: 'Istilah Operasional',
    aliases: ['Pangan Strategis', '13 Komoditas SAGON'],
    source: 'Bapanas & Panel Harga SAGON PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'kpi',
    term: 'KPI',
    abbreviation: 'KPI',
    fullName: 'Key Performance Indicator (Indikator Kinerja Utama)',
    definition:
      'Parameter terukur yang ditampilkan pada bagian utama dashboard untuk mengevaluasi pencapaian target strategis ketahanan pangan Kota Cilegon terhadap standar nasional dan RPJMD.',
    category: 'Statistik & Indikator',
    aliases: ['Key Performance Indicator', 'IKU', 'Indikator Kinerja Utama'],
    source: 'RPJMD & Renstra DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'kub',
    term: 'KUB',
    abbreviation: 'KUB',
    fullName: 'Kelompok Usaha Bersama (Perikanan Tangkap)',
    definition:
      'Wadah kelembagaan kelompok nelayan tangkap di Kota Cilegon untuk penguatan kapasitas usaha penangkapan ikan, pengelolaan sarana perahu/alat tangkap, dan penyaluran pembinaan dinas.',
    category: 'Ketahanan Pangan',
    aliases: ['Kelompok Usaha Bersama Nelayan'],
    source: 'Profil Perikanan DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'kwt',
    term: 'KWT',
    abbreviation: 'KWT',
    fullName: 'Kelompok Wanita Tani',
    definition:
      'Kelompok masyarakat berbasis pemberdayaan perempuan di tingkat kelurahan yang aktif mengembangkan pertanian pekarangan, budidaya sayuran/pangan lokal, dan pengolahan pangan keluarga.',
    category: 'Ketahanan Pangan',
    aliases: ['Kelompok Wanita Tani'],
    source: 'DKPP Kota Cilegon (84 KWT Tergeokode)',
    verificationStatus: 'verified',
  },

  // ─── L ──────────────────────────────────────────────────────────────────────
  {
    id: 'lag',
    term: 'Lag',
    fullName: 'Variabel Nilai Periode Sebelumnya (Time-Lag)',
    definition:
      'Nilai historis suatu indikator pada satu atau beberapa periode waktu ke belakang (misal harga 1 bulan lalu atau 3 bulan lalu) yang dijadikan fitur prediktor dalam model peramalan.',
    category: 'Analitik & Peramalan',
    aliases: ['Time Lag', 'Lag Harga'],
    source: 'Engine ML Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'layer-peta',
    term: 'Layer Peta',
    fullName: 'Lapisan Informasi Tematik Geospasial',
    definition:
      'Lapisan visual pada peta digital yang dapat diaktifkan atau disembunyikan pengguna untuk menampilkan informasi spesifik seperti batas kelurahan, poligon sawah baku, FSVA, SKPG, maupun titik KWT dan nelayan.',
    category: 'Data & Sistem Informasi',
    aliases: ['Map Layer', 'Lapisan GIS'],
    source: 'Modul WebGIS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'lbs',
    term: 'LBS',
    abbreviation: 'LBS',
    fullName: 'Luas Baku Sawah',
    definition:
      'Luas fisik hamparan lahan sawah resmi yang telah ditetapkan secara geospasial (di Kota Cilegon tercatat 1.151,97 Ha dalam 407 petak poligon GIS) sebagai basis pemantauan produksi padi.',
    category: 'Ketahanan Pangan',
    aliases: ['Luas Baku Sawah', 'Sawah Baku'],
    source: 'ATR/BPN & GIS Serumpun-Padi DKPP',
    verificationStatus: 'verified',
  },
  {
    id: 'lower-bound',
    term: 'Lower Bound',
    fullName: 'Batas Bawah Rentang Estimasi',
    definition:
      'Nilai estimasi terendah dalam selang kepercayaan hasil peramalan yang menunjukkan skenario batas bawah pergerakan harga pada periode mendatang.',
    category: 'Analitik & Peramalan',
    aliases: ['Batas Bawah Prediksi'],
    source: 'Modul Peramalan Harga ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'lp2b',
    term: 'LP2B',
    abbreviation: 'LP2B',
    fullName: 'Lahan Pertanian Pangan Berkelanjutan',
    definition:
      'Bidang lahan pertanian yang ditetapkan untuk dilindungi secara konsisten guna mencegah alih fungsi lahan dan menjamin keberlanjutan produksi pangan pokok daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Lahan Pertanian Pangan Berkelanjutan'],
    source: 'UU No. 41 Tahun 2009 & DKPP Cilegon',
    verificationStatus: 'verified',
  },

  // ─── M ──────────────────────────────────────────────────────────────────────
  {
    id: 'machine-learning',
    term: 'Machine Learning (ML)',
    abbreviation: 'ML',
    fullName: 'Pembelajaran Mesin',
    definition:
      'Metode kecerdasan buatan yang memungkinkan sistem komputer mempelajari pola historis, tren musiman, dan hubungan antarvariabel secara mandiri dari data untuk menghasilkan peramalan harga maupun klasifikasi risiko.',
    category: 'Teknologi & AI',
    aliases: ['ML', 'Machine Learning', 'Pembelajaran Mesin'],
    source: 'Modul ML Forecasting & EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'mape',
    term: 'MAPE',
    abbreviation: 'MAPE',
    fullName: 'Mean Absolute Percentage Error',
    definition:
      'Ukuran statistik rata-rata persentase selisih absolut antara angka hasil peramalan model dan harga aktual di lapangan; semakin kecil nilai MAPE, semakin tinggi akurasi model (Akurasi = 100% − MAPE).',
    category: 'Statistik & Indikator',
    aliases: ['Mean Absolute Percentage Error', 'Tingkat Kesalahan Prediksi'],
    source: 'Modul Validasi & Peramalan ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'materialized-view',
    term: 'Materialized View',
    fullName: 'Tampilan Tabel Hasil Kueri Tersimpan',
    definition:
      'Objek basis data yang menyimpan hasil perhitungan atau agregasi kueri secara fisik sehingga pembacaan data kompleks pada dashboard berlangsung jauh lebih cepat dan hemat sumber daya.',
    category: 'Data & Sistem Informasi',
    aliases: ['Precomputed View'],
    source: 'Optimasi PostgreSQL/Supabase',
    verificationStatus: 'verified',
  },
  {
    id: 'micro-targeting',
    term: 'Micro-Targeting',
    fullName: 'Penentuan Sasaran Intervensi Mikro Presisi',
    definition:
      'Pendekatan perumusan kebijakan yang menajamkan sasaran program intervensi hingga ke unit wilayah terkecil (kelurahan atau kantong kelompok rentan) agar alokasi anggaran tepat sasaran.',
    category: 'Analitik & Peramalan',
    aliases: ['Sasaran Mikro Kelurahan'],
    source: 'Analisis FSVA, SKPG & Borda PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'mom',
    term: 'MoM',
    abbreviation: 'MoM',
    fullName: 'Month-on-Month (Perubahan Bulanan)',
    definition:
      'Persentase perubahan suatu indikator atau harga komoditas pada bulan berjalan dibandingkan langsung dengan satu bulan sebelumnya.',
    category: 'Statistik & Indikator',
    aliases: ['Month-on-Month', 'Perubahan Bulanan'],
    source: 'Statistik Harga & Inflasi',
    verificationStatus: 'verified',
  },
  {
    id: 'moving-average',
    term: 'Moving Average',
    fullName: 'Rata-Rata Bergerak',
    definition:
      'Metode perhitungan rata-rata dari sejumlah periode berurutan untuk menghaluskan fluktuasi harian/bulanan acak sehingga arah tren jangka pendek dan menengah terlihat lebih jelas.',
    category: 'Statistik & Indikator',
    aliases: ['Rata-Rata Bergerak', 'MA'],
    source: 'Fitur Statistik Time-Series PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'multi-model',
    term: 'Multi-Model',
    fullName: 'Pendekatan Ensembel / Multi-Arsitektur Paralel',
    definition:
      'Pendekatan analitik di PANCI yang menjalankan beberapa algoritma peramalan (OLS, GBDT, dan Random Forest) maupun rantai model AI secara paralel untuk memperoleh akurasi dan keandalan terbaik.',
    category: 'Analitik & Peramalan',
    aliases: ['Multi-Model Forecasting'],
    source: 'Engine ML & AI PANCI',
    verificationStatus: 'verified',
  },

  // ─── N ──────────────────────────────────────────────────────────────────────
  {
    id: 'nataru',
    term: 'Nataru',
    abbreviation: 'Nataru',
    fullName: 'Natal dan Tahun Baru',
    definition:
      'Periode libur akhir dan awal tahun (Desember–Januari) yang menjadi fokus pemantauan ketersediaan stok serta stabilisasi harga pangan strategis daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Natal dan Tahun Baru'],
    source: 'Pemantauan HBKN & TPID',
    verificationStatus: 'verified',
  },
  {
    id: 'nbm',
    term: 'NBM',
    abbreviation: 'NBM',
    fullName: 'Neraca Bahan Makanan',
    definition:
      'Tabel keseimbangan resmi yang menyajikan gambaran menyeluruh penyediaan (produksi, stok, pemasukan) dan pemanfaatan bahan makanan untuk konsumsi penduduk dalam bentuk volume, energi (kkal), protein, dan lemak per kapita.',
    category: 'Ketahanan Pangan',
    aliases: ['Neraca Bahan Makanan', 'Food Balance Sheet'],
    source: 'Bapanas & DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'ncpr',
    term: 'NCPR',
    abbreviation: 'NCPR',
    fullName: 'Normative Consumption to Production Ratio',
    definition:
      'Rasio perbandingan antara kebutuhan konsumsi normatif pangan pokok penduduk terhadap ketersediaan produksi bersih lokal, yang menjadi salah satu indikator kunci penyusun peta FSVA.',
    category: 'Statistik & Indikator',
    aliases: ['Rasio Konsumsi Normatif terhadap Produksi'],
    source: 'Juknis FSVA Badan Pangan Nasional',
    verificationStatus: 'verified',
  },
  {
    id: 'neraca-pangan',
    term: 'Neraca Pangan',
    fullName: 'Keseimbangan Pasokan dan Kebutuhan Konsumsi Pangan',
    definition:
      'Perhitungan perbandingan antara ketersediaan produksi bersih komoditas pangan lokal dengan total kebutuhan konsumsi masyarakat Kota Cilegon untuk mengidentifikasi status surplus atau ketergantungan pasokan luar daerah.',
    category: 'Istilah Operasional',
    aliases: ['Keseimbangan Pangan', 'Surplus Defisit Pangan'],
    source: 'Modul Analisis Rantai Pasok & Chat PANCI',
    verificationStatus: 'verified',
  },

  // ─── O ──────────────────────────────────────────────────────────────────────
  {
    id: 'ols',
    term: 'OLS',
    abbreviation: 'OLS',
    fullName: 'Ordinary Least Squares (Regresi Kuadrat Terkecil)',
    definition:
      'Metode statistik regresi linear yang mengestimasi hubungan antara pergerakan harga pangan dengan tren waktu, musiman, dan variabel makro melalui peminimalan jumlah kuadrat kesalahan.',
    category: 'Analitik & Peramalan',
    aliases: ['Ordinary Least Squares', 'Regresi Linear OLS'],
    source: 'Engine 3-Model ML Forecasting PANCI',
    verificationStatus: 'verified',
  },

  // ─── P ──────────────────────────────────────────────────────────────────────
  {
    id: 'p1-p6',
    term: 'P1–P6',
    abbreviation: 'P1–P6',
    fullName: 'Kategori Prioritas 1 sampai Prioritas 6 FSVA',
    definition:
      'Klasifikasi resmi 6 tingkat ketahanan pangan wilayah pada FSVA: Prioritas 1 (Sangat Rentan), Prioritas 2 (Rentan), Prioritas 3 (Agak Rentan), Prioritas 4 (Agak Tahan), Prioritas 5 (Tahan), dan Prioritas 6 (Sangat Tahan).',
    category: 'Ketahanan Pangan',
    aliases: ['Prioritas 1-6', 'Prioritas FSVA', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
    source: 'Juknis FSVA Badan Pangan Nasional',
    verificationStatus: 'verified',
  },
  {
    id: 'p2l',
    term: 'P2L',
    abbreviation: 'P2L',
    fullName: 'Pekarangan Pangan Lestari',
    definition:
      'Kegiatan pemberdayaan kelompok masyarakat/KWT untuk memanfaatkan lahan pekarangan rumah secara intensif sebagai sumber pangan bergizi keluarga sekaligus peredam gejolak harga hortikultura.',
    category: 'Ketahanan Pangan',
    aliases: ['Pekarangan Pangan Lestari'],
    source: 'Program Pemberdayaan KWT DKPP Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'pasokan-belum-tervalidasi',
    term: 'Pasokan Belum Tervalidasi',
    fullName: 'Data Pasokan Lapangan Menunggu Konfirmasi Petugas',
    definition:
      'Data titik atau volume pasokan pangan dari hasil observasi lapangan/crowdsourcing yang telah terekam di sistem namun masih memerlukan pemeriksaan silang oleh petugas/administrator.',
    category: 'Istilah Operasional',
    aliases: ['Perlu Verifikasi Pasokan'],
    source: 'Modul Kamera Cerdas & Agregasi Pasokan PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'pasokan-terdata',
    term: 'Pasokan Terdata',
    fullName: 'Volume Pasokan Tercatat dalam Basis Data',
    definition:
      'Jumlah stok atau pasokan komoditas pangan pada titik sarana distribusi (toko, agen, gudang) yang telah berhasil dicatat dan dihitung ke dalam basis data aplikasi PANCI.',
    category: 'Istilah Operasional',
    aliases: ['Stok Terdata'],
    source: 'Modul Peta Pasokan Beras PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'pasokan-tervalidasi',
    term: 'Pasokan Tervalidasi',
    fullName: 'Data Pasokan Terkonfirmasi Petugas / Konsisten AI',
    definition:
      'Data volume dan frekuensi kiriman pasokan pangan yang telah melalui verifikasi petugas atau konsisten dalam uji silang rasio estimasi AI dan isian lapangan.',
    category: 'Istilah Operasional',
    aliases: ['Keyakinan Tinggi Pasokan'],
    source: 'Modul Estimasi Tahunan Pasokan Beras PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'pmt',
    term: 'PMT',
    abbreviation: 'PMT',
    fullName: 'Pemberian Makanan Tambahan',
    definition:
      'Program intervensi pemenuhan gizi berupa pemberian pangan bergizi seimbang (khususnya berbahan pangan lokal) bagi balita gizi kurang maupun ibu hamil berisiko.',
    category: 'Ketahanan Pangan',
    aliases: ['Pemberian Makanan Tambahan'],
    source: 'Dinas Kesehatan & Intervensi SKPG',
    verificationStatus: 'verified',
  },
  {
    id: 'pokdakan',
    term: 'POKDAKAN',
    abbreviation: 'POKDAKAN',
    fullName: 'Kelompok Pembudidaya Ikan',
    definition:
      'Kelembagaan pelaku usaha perikanan budidaya air tawar maupun payau (seperti lele, nila, dan gurame) di Kota Cilegon yang menjadi mitra pembinaan peningkatan produksi protein ikan.',
    category: 'Ketahanan Pangan',
    aliases: ['Kelompok Pembudidaya Ikan'],
    source: 'Profil Perikanan DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'poklashar',
    term: 'POKLASHAR',
    abbreviation: 'POKLASHAR',
    fullName: 'Kelompok Pengolah dan Pemasar Hasil Perikanan',
    definition:
      'Kelompok masyarakat pelaku usaha pengolahan produk olahan ikan dan pemasaran hasil perikanan guna meningkatkan nilai tambah serta konsumsi protein hewani.',
    category: 'Ketahanan Pangan',
    aliases: ['Kelompok Pengolah dan Pemasar'],
    source: 'Profil Perikanan DKPP Kota Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'postgresql',
    term: 'PostgreSQL',
    fullName: 'Sistem Manajemen Basis Data Relasional Objek',
    definition:
      'Mesin basis data relasional sumber terbuka berkinerja tinggi yang digunakan sebagai fondasi penyimpanan seluruh tabel indikator, deret waktu harga, dan dokumen pengetahuan di PANCI.',
    category: 'Data & Sistem Informasi',
    aliases: ['Postgres'],
    source: 'Infrastruktur Database Supabase PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'pou',
    term: 'PoU',
    abbreviation: 'PoU',
    fullName: 'Prevalence of Undernourishment (Prevalensi Ketidakcukupan Konsumsi Pangan)',
    definition:
      'Persentase penduduk yang mengonsumsi pangan di bawah standar kebutuhan energi minimum untuk dapat hidup sehat, aktif, dan produktif; semakin rendah angka PoU, semakin baik akses gizi masyarakat.',
    category: 'Statistik & Indikator',
    aliases: ['Prevalence of Undernourishment', 'Prevalensi Ketidakcukupan Konsumsi Pangan'],
    source: 'BPS & Badan Pangan Nasional (SDGs 2.1.1)',
    verificationStatus: 'verified',
  },
  {
    id: 'pph',
    term: 'PPH',
    abbreviation: 'PPH',
    fullName: 'Pola Pangan Harapan',
    definition:
      'Instrumen skor mutu gizi (skala ideal 100) untuk menilai tingkat keragaman dan keseimbangan konsumsi pangan masyarakat berdasarkan kontribusi energi dari 9 kelompok pangan.',
    category: 'Statistik & Indikator',
    aliases: ['Pola Pangan Harapan', 'Skor PPH'],
    source: 'Badan Pangan Nasional & Susenas BPS',
    verificationStatus: 'verified',
  },
  {
    id: 'prioritas-intervensi',
    term: 'Prioritas Intervensi',
    fullName: 'Urutan Wilayah Sasaran Utama Program',
    definition:
      'Daftar pemeringkatan wilayah kelurahan/kecamatan yang perlu didahulukan dalam penyaluran bantuan pangan, operasi pasar, maupun intervensi gizi berdasarkan analisis FSVA, SKPG, dan Borda.',
    category: 'Ketahanan Pangan',
    aliases: ['Urutan Prioritas Penanganan'],
    source: 'DSS Peta Tematik & Analisis SKPG PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'prioritas-lokus',
    term: 'Prioritas Lokus',
    fullName: 'Titik Lokasi Wilayah Sasaran Fokus Intervensi',
    definition:
      'Lokasi geografis spesifik (kelurahan atau kantong wilayah) yang direkomendasikan sistem menjadi sasaran fokus pelaksanaan program ketahanan pangan daerah.',
    category: 'Istilah Operasional',
    aliases: ['Lokus Prioritas', 'Lokus Intervensi'],
    source: 'Panel Peta Tematik FSVA & SKPG PANCI',
    verificationStatus: 'verified',
  },

  // ─── R ──────────────────────────────────────────────────────────────────────
  {
    id: 'rag',
    term: 'RAG',
    abbreviation: 'RAG',
    fullName: 'Retrieval-Augmented Generation',
    definition:
      'Metode kecerdasan buatan pada Chat PANCI yang menelusuri kutipan relevan dari dokumen pengetahuan internal resmi dan tabel basis data aktif sebelum menyusun jawaban, sehingga analisis akurat dan terbebas dari halusinasi.',
    category: 'Teknologi & AI',
    aliases: ['Retrieval-Augmented Generation', 'Grounded RAG'],
    source: 'Arsitektur Chat PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'random-forest',
    term: 'Random Forest',
    fullName: 'Algoritma Ensembel Pohon Keputusan Acak',
    definition:
      'Algoritma Machine Learning yang menggabungkan prediksi dari banyak pohon keputusan independen (bagging) untuk meredam variansi dan menghasilkan peramalan harga yang stabil.',
    category: 'Teknologi & AI',
    aliases: ['RF', 'Hutan Acak'],
    source: 'Engine 3-Model ML Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'real-time',
    term: 'Real-Time',
    fullName: 'Pemrosesan Waktu Nyata',
    definition:
      'Kemampuan sistem komputer dalam memproses permintaan, menghitung indikator komposit, dan menyajikan informasi secara langsung sesaat setelah kejadian atau input pengguna diterima.',
    category: 'Teknologi & AI',
    aliases: ['Waktu Nyata', 'Live Processing'],
    source: 'Sistem PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'rentan',
    term: 'Rentan',
    fullName: 'Status Risiko Kerawanan Tinggi',
    definition:
      'Klasifikasi wilayah atau indikator yang menunjukkan tekanan risiko tinggi (seperti lonjakan harga tajam, skor komposit SKPG rendah, atau prevalensi gizi kurang > 15%) sehingga membutuhkan intervensi segera.',
    category: 'Istilah Operasional',
    aliases: ['Status Rentan', 'Merah', 'Rawan'],
    source: 'FSVA & SKPG Badan Pangan Nasional',
    verificationStatus: 'verified',
  },
  {
    id: 'rolling-standard-deviation',
    term: 'Rolling Standard Deviation',
    fullName: 'Standar Deviasi Bergerak',
    definition:
      'Perhitungan simpangan baku secara bergulir pada jendela waktu tertentu (misal 12 bulan terakhir) untuk memantau perubahan tingkat volatilitas harga komoditas dari waktu ke waktu.',
    category: 'Statistik & Indikator',
    aliases: ['Simpangan Baku Bergerak'],
    source: 'Engine Volatilitas & EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── S ──────────────────────────────────────────────────────────────────────
  {
    id: 'sagon',
    term: 'SAGON',
    abbreviation: 'SAGON',
    fullName: 'Sistem Aplikasi Harga Pangan Kota Cilegon',
    definition:
      'Sistem informasi pemantauan harga pangan resmi Pemerintah Kota Cilegon (sagon.cilegon.go.id) yang menjadi sumber data harian dan bulanan komoditas strategis dari Pasar Kranggot, Pasar Blok F, dan Pasar Baru Merak pada PANCI.',
    category: 'Data & Sistem Informasi',
    aliases: ['sagon.cilegon.go.id', 'Harga SAGON'],
    source: 'DKPP / Pemkot Cilegon',
    verificationStatus: 'verified',
  },
  {
    id: 'sangat-tahan',
    term: 'Sangat Tahan',
    fullName: 'Kategori Ketahanan Pangan Tertinggi (Prioritas 6 FSVA)',
    definition:
      'Klasifikasi ketahanan pangan paling prima pada pemetaan FSVA (skor IKP ≥ 77,29) yang mencerminkan ketersediaan, akses ekonomi, dan pemanfaatan gizi wilayah yang sangat kokoh.',
    category: 'Istilah Operasional',
    aliases: ['Prioritas 6', 'Hijau Tua FSVA'],
    source: 'Juknis FSVA Badan Pangan Nasional',
    verificationStatus: 'verified',
  },
  {
    id: 'serverless',
    term: 'Serverless',
    fullName: 'Arsitektur Komputasi Awan Tanpa Kelola Server Fisik',
    definition:
      'Model infrastruktur cloud modern di mana fungsi API dan analitik aplikasi dieksekusi sesuai permintaan secara otomatis dan elastis tanpa perlu mengelola mesin server secara manual.',
    category: 'Teknologi & AI',
    aliases: ['Serverless Functions'],
    source: 'Infrastruktur Deployment Next.js PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'skpg',
    term: 'SKPG',
    abbreviation: 'SKPG',
    fullName: 'Sistem Kewaspadaan Pangan dan Gizi',
    definition:
      'Instrumen pemantauan berkala (bulanan) pada aspek keterjangkauan harga, pemanfaatan gizi balita, serta data dukung cuaca dan kebencanaan untuk mendeteksi dini potensi kerawanan pangan dan gizi.',
    category: 'Ketahanan Pangan',
    aliases: ['Sistem Kewaspadaan Pangan dan Gizi', 'Sistem Peringatan Dini Kerawanan Pangan dan Gizi'],
    source: 'Juknis SKPG 2026 Badan Pangan Nasional',
    verificationStatus: 'verified',
  },
  {
    id: 'ssr',
    term: 'SSR',
    abbreviation: 'SSR',
    fullName: 'Server-Side Rendering',
    definition:
      'Teknik penyusunan struktur halaman web di sisi server sebelum dikirimkan ke peramban pengguna agar pemuatan awal halaman berlangsung cepat dan optimal.',
    category: 'Teknologi & AI',
    aliases: ['Server-Side Rendering'],
    source: 'Arsitektur Next.js App Router PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'standard-deviation',
    term: 'Standard Deviation',
    fullName: 'Standar Deviasi (Simpangan Baku)',
    definition:
      'Ukuran statistik yang menunjukkan seberapa jauh sebaran nilai data (seperti harga komoditas harian/bulanan) menyimpang dari nilai rata-ratanya.',
    category: 'Statistik & Indikator',
    aliases: ['Simpangan Baku', 'STDEV'],
    source: 'Perhitungan CV & Statistik Harga PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'supabase',
    term: 'Supabase',
    fullName: 'Platform Backend-as-a-Service Berbasis PostgreSQL',
    definition:
      'Platform layanan backend modern berbasis PostgreSQL yang digunakan PANCI untuk mengelola basis data indikator real-time, autentikasi administrator, serta penyimpanan vektor dokumen pengetahuan.',
    category: 'Data & Sistem Informasi',
    aliases: ['Database Supabase'],
    source: 'Infrastruktur Data PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'susenas',
    term: 'SUSENAS',
    abbreviation: 'SUSENAS',
    fullName: 'Survei Sosial Ekonomi Nasional',
    definition:
      'Survei resmi berkala oleh BPS terhadap rumah tangga yang menghasilkan data pengeluaran konsumsi pangan per kapita, kecukupan energi-protein, skor PPH, dan angka PoU.',
    category: 'Statistik & Indikator',
    aliases: ['Survei Sosial Ekonomi Nasional'],
    source: 'Badan Pusat Statistik (BPS)',
    verificationStatus: 'verified',
  },

  // ─── T ──────────────────────────────────────────────────────────────────────
  {
    id: 't-plus-1',
    term: 'T+1',
    abbreviation: 'T+1',
    fullName: 'Proyeksi Satu Periode ke Depan (+1 Bulan)',
    definition:
      'Notasi horison peramalan satu langkah waktu setelah periode acuan saat ini; pada modul peramalan bulanan PANCI berarti proyeksi harga untuk 1 bulan ke depan.',
    category: 'Analitik & Peramalan',
    aliases: ['+1 Bulan', 'Proyeksi 1 Bulan'],
    source: 'Modul ML Forecasting & EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 't-plus-3',
    term: 'T+3',
    abbreviation: 'T+3',
    fullName: 'Proyeksi Tiga Periode ke Depan (+3 Bulan)',
    definition:
      'Notasi horison peramalan tiga langkah waktu setelah periode acuan saat ini; pada modul peramalan bulanan PANCI berarti proyeksi harga jangka menengah 3 bulan ke depan.',
    category: 'Analitik & Peramalan',
    aliases: ['+3 Bulan', 'Proyeksi 3 Bulan'],
    source: 'Modul ML Forecasting & EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'time-series',
    term: 'Time Series',
    fullName: 'Data Deret Waktu',
    definition:
      'Sekumpulan data pengamatan yang dicatat secara berurutan menurut interval waktu tetap (harian, bulanan, atau tahunan), seperti riwayat harga SAGON maupun tren IKP 5 tahun.',
    category: 'Statistik & Indikator',
    aliases: ['Deret Waktu', 'Data Berkala'],
    source: 'Modul Analitik & Forecasting PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'tpid',
    term: 'TPID',
    abbreviation: 'TPID',
    fullName: 'Tim Pengendalian Inflasi Daerah',
    definition:
      'Tim koordinasi lintas perangkat daerah, Bank Indonesia, BPS, dan instansi terkait yang bertugas memantau keterjangkauan harga, kelancaran distribusi, serta mengendalikan inflasi di daerah.',
    category: 'Ketahanan Pangan',
    aliases: ['Tim Pengendalian Inflasi Daerah'],
    source: 'Koordinasi Stabilisasi Harga Daerah',
    verificationStatus: 'verified',
  },
  {
    id: 'transform',
    term: 'Transform',
    fullName: 'Tahap Transformasi & Standardisasi Data',
    definition:
      'Tahapan tengah dalam alur ETL yang membersihkan anomali, menyamakan nama wilayah/komoditas, serta menghitung agregasi rata-rata sebelum data disimpan ke basis data analitik.',
    category: 'Data & Sistem Informasi',
    aliases: ['Data Transformation', 'Pembersihan Data'],
    source: 'Pipeline ETL PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'trl',
    term: 'TRL',
    abbreviation: 'TRL',
    fullName: 'Technology Readiness Level (Tingkat Kesiapterapan Teknologi)',
    definition:
      'Ukuran sistematis skala 1–9 untuk menilai tingkat kematangan, kesiapan operasional, dan keterujian suatu inovasi sistem teknologi informasi di lingkungan nyata.',
    category: 'Teknologi & AI',
    aliases: ['Technology Readiness Level', 'TKT'],
    source: 'Dokumentasi Inovasi Sistem PANCI',
    verificationStatus: 'verified',
  },

  // ─── U ──────────────────────────────────────────────────────────────────────
  {
    id: 'underweight',
    term: 'Underweight',
    fullName: 'Berat Badan Kurang pada Balita (BB/U)',
    definition:
      'Kondisi status gizi balita dengan berat badan di bawah standar umur (gabungan kategori BB/U Sangat Kurang dan BB/U Kurang) yang digunakan untuk menghitung Indeks Pemanfaatan Pangan pada SKPG.',
    category: 'Ketahanan Pangan',
    aliases: ['Gizi Kurang Balita', 'BB Kurang'],
    source: 'Dinas Kesehatan & Juknis SKPG Bapanas',
    verificationStatus: 'verified',
  },
  {
    id: 'upper-bound',
    term: 'Upper Bound',
    fullName: 'Batas Atas Rentang Estimasi',
    definition:
      'Nilai estimasi tertinggi dalam selang kepercayaan hasil peramalan yang menggambarkan skenario batas atas potensi kenaikan harga komoditas pada periode mendatang.',
    category: 'Analitik & Peramalan',
    aliases: ['Batas Atas Prediksi'],
    source: 'Modul Peramalan Harga ML PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'utilization',
    term: 'Utilization',
    fullName: 'Pemanfaatan Pangan (Pilar Ketahanan Pangan)',
    definition:
      'Pilar ketiga ketahanan pangan yang mencakup cara rumah tangga mengolah dan mengonsumsi pangan bergizi, akses air bersih, sanitasi, serta penyerapan zat gizi oleh tubuh yang tercermin pada status gizi anak.',
    category: 'Ketahanan Pangan',
    aliases: ['Pemanfaatan Pangan', 'Aspek Pemanfaatan'],
    source: 'UU No. 18/2012 & Bapanas',
    verificationStatus: 'verified',
  },

  // ─── V ──────────────────────────────────────────────────────────────────────
  {
    id: 'volatilitas',
    term: 'Volatilitas',
    fullName: 'Tingkat Gejolak / Fluktuasi Harga',
    definition:
      'Besarnya kecepatan dan rentang naik-turunnya harga suatu komoditas pangan dalam kurun waktu tertentu; pada PANCI diukur secara kuantitatif menggunakan Koefisien Variasi (CV).',
    category: 'Statistik & Indikator',
    aliases: ['Fluktuasi Harga', 'Gejolak Harga'],
    source: 'Panel Harga SAGON & EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── W ──────────────────────────────────────────────────────────────────────
  {
    id: 'waspada',
    term: 'Waspada',
    fullName: 'Status Indikasi Risiko Menengah',
    definition:
      'Status peringatan dini yang menandakan munculnya gejala kenaikan harga atau peningkatan kasus kerentanan gizi melewati batas aman awal sehingga memerlukan pemantauan intensif dan kesiapsiagaan intervensi.',
    category: 'Istilah Operasional',
    aliases: ['Status Waspada', 'Kuning'],
    source: 'SKPG, SAGON & Integrated EWS PANCI',
    verificationStatus: 'verified',
  },
  {
    id: 'webgis',
    term: 'WebGIS',
    abbreviation: 'WebGIS',
    fullName: 'Web Geographic Information System',
    definition:
      'Aplikasi Sistem Informasi Geografis interaktif berbasis peramban web yang memungkinkan pengguna menjelajahi peta tematik kelurahan, citra satelit sawah, dan titik distribusi pangan secara langsung tanpa instalasi perangkat lunak khusus.',
    category: 'Data & Sistem Informasi',
    aliases: ['Peta Interaktif Web', 'Leaflet WebGIS'],
    source: 'Modul Spasial PANCI',
    verificationStatus: 'verified',
  },

  // ─── X ──────────────────────────────────────────────────────────────────────
  {
    id: 'xai',
    term: 'XAI',
    abbreviation: 'XAI',
    fullName: 'Explainable Artificial Intelligence',
    definition:
      'Pendekatan kecerdasan buatan yang transparan sehingga sistem dapat menguraikan alasan, bobot dimensi, dan faktor pendorong utama di balik suatu prediksi harga maupun rekomendasi peringatan dini.',
    category: 'Teknologi & AI',
    aliases: ['Explainable AI', 'Explainable AI (XAI)', 'AI Terjelaskan'],
    source: 'Modul Penjelasan Faktor Pendorong ML & EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── Y ──────────────────────────────────────────────────────────────────────
  {
    id: 'yoy',
    term: 'YoY',
    abbreviation: 'YoY',
    fullName: 'Year-on-Year (Perbandingan Tahunan)',
    definition:
      'Metode perbandingan nilai suatu indikator pada bulan atau triwulan tertentu terhadap periode yang persis sama pada satu tahun sebelumnya guna mengeliminasi bias musiman.',
    category: 'Statistik & Indikator',
    aliases: ['Year-on-Year', 'Tahun ke Tahun'],
    source: 'Panel Harga SAGON, SKPG & EWS PANCI',
    verificationStatus: 'verified',
  },

  // ─── Z ──────────────────────────────────────────────────────────────────────
  {
    id: 'z-score',
    term: 'Z-Score',
    fullName: 'Skor Baku Standar Deviasi',
    definition:
      'Nilai statistik yang menunjukkan seberapa jauh suatu pengamatan berada di atas atau di bawah nilai rata-rata dalam satuan simpangan baku; digunakan baik pada deteksi anomali harga maupun standar antropometri gizi anak (WHO).',
    category: 'Statistik & Indikator',
    aliases: ['Nilai Z', 'Skor Baku'],
    source: 'Standar Antropometri WHO & Statistik Anomali',
    verificationStatus: 'verified',
  },
];

/**
 * Daftar seluruh istilah Glosarium PANCI yang dijamin selalu terurut berdasarkan abjad (A–Z).
 */
export const GLOSSARY_ITEMS: ReadonlyArray<GlossaryItem> = [...RAW_GLOSSARY_ITEMS].sort((a, b) =>
  a.term.localeCompare(b.term, 'id', { sensitivity: 'base' })
);

export const ALPHABET_LETTERS: ReadonlyArray<string> = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Helper pencarian lintas modul (untuk potensi integrasi tooltip/chatbot ke depan)
 */
export function findGlossaryTerm(keyword: string): GlossaryItem | undefined {
  const q = keyword.trim().toLowerCase();
  if (!q) return undefined;
  return GLOSSARY_ITEMS.find(
    (item) =>
      item.term.toLowerCase() === q ||
      item.abbreviation?.toLowerCase() === q ||
      item.fullName?.toLowerCase() === q ||
      item.aliases?.some((al) => al.toLowerCase() === q)
  );
}

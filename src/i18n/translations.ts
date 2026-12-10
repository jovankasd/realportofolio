import type { ProfileData, Project } from '../schemas/content';

export type Locale = 'en' | 'id';

export interface ProjectSpecItem {
  label: string;
  value: string;
}

export interface UiCopy {
  skipToContent: string;
  nav: {
    work: string;
    about: string;
    certifications: string;
    contact: string;
    home: string;
    resumePdf: string;
    menu: string;
    navigationEyebrow: string;
    openMenu: string;
    closeMenu: string;
    openFloatingMenu: string;
    closeFloatingMenu: string;
    downloadResume: string;
    languageGroupLabel: string;
    allWorkLabel: string;
  };
  hero: {
    shippedSystems: (count: string) => string;
    degreeLine: string;
    selectedWorkCta: string;
    resumeLink: string;
    scrollPrompt: string;
    pauseMotion: string;
    resumeMotion: string;
  };
  works: {
    aboutApproachCta: string;
    heading: string;
    viewArchive: (count: number) => string;
    openCaseStudy: string;
    swipeHint: string;
    carouselLabel: string;
    pauseAutoSwipe: string;
    resumeAutoSwipe: string;
    autoSwipeLabel: string;
    pausedLabel: string;
  };
  about: {
    approachEyebrow: string;
    approachHeading: string;
    stackEyebrow: string;
    stackHeading: string;
    stackNote: string;
    educationEyebrow: string;
    educationHeading: string;
    viewCertifications: (count: number) => string;
  };
  certifications: {
    eyebrow: string;
    heading: string;
    inspectButton: string;
    verifyLink: string;
    closeButton: string;
    closeAria: string;
    openVerificationPage: string;
    viewArchive: (count: number) => string;
    allCertificationsLabel: string;
    backToCertifications: string;
    carouselLabel: string;
    pauseAutoSwipe: string;
    resumeAutoSwipe: string;
    pageSubtitle: string;
    sampleNotice: string;
    sampleBadge: string;
    sampleModalNote: string;
    filterAria: string;
    filterAll: (count: number) => string;
    filterEngineering: (count: number) => string;
    filterAi: (count: number) => string;
    filterCloud: (count: number) => string;
    showingCount: (shown: number, total: number) => string;
    emptyFilterState: string;
    showAllButton: string;
    viewPageLink: (count: number) => string;
  };
  footer: {
    availability: string;
    headline: string;
    emailCta: string;
    copyEmail: string;
    emailCopied: string;
    copyFailed: string;
    emailCopiedStatus: string;
    copyFailedStatus: string;
    directContact: string;
    resumeLabel: string;
    downloadCv: string;
    localTime: string;
  };
  archive: {
    backToHome: string;
    heading: string;
    subtitle: string;
    filterAria: string;
    filterAll: (count: number) => string;
    filterPublic: (count: number) => string;
    filterPrivate: (count: number) => string;
    showingCount: (shown: number, total: number) => string;
    emptyState: string;
    showAllButton: string;
    readCaseStudy: string;
    githubRepo: string;
  };
  detail: {
    notFoundCode: string;
    notFoundHeading: string;
    notFoundPrefix: string;
    notFoundSuffix: string;
    backToHome: string;
    viewAllProjects: string;
    backToSelectedWork: string;
    caseCounter: (num: string, total: string) => string;
    role: string;
    scope: string;
    year: string;
    access: string;
    requestLocalDemo: string;
    openGithubRepo: string;
    systemBlueprint: string;
    coreProof: string;
    architectureFlow: string;
    dataStages: (count: number) => string;
    band01Eyebrow: string;
    band01Heading: string;
    band02Eyebrow: string;
    band02Heading: string;
    ownershipLabel: string;
    band03Eyebrow: string;
    band03Heading: string;
    techStackLabel: string;
    repoAndDemoLabel: string;
    privateRepoNotice: string;
    viewSourceGithub: string;
    nextCase: string;
    previousPrefix: string;
    allProjects: (count: number) => string;
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  en: {
    skipToContent: 'Skip to content',
    nav: {
      work: 'Work',
      about: 'About',
      certifications: 'Certifications',
      contact: 'Contact',
      home: 'Home',
      resumePdf: 'Resume PDF',
      menu: 'Menu',
      navigationEyebrow: 'NAVIGATION',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      openFloatingMenu: 'Open floating navigation menu',
      closeFloatingMenu: 'Close floating navigation menu',
      downloadResume: 'Download Resume (PDF)',
      languageGroupLabel: 'Language selection',
      allWorkLabel: 'All Work',
    },
    hero: {
      shippedSystems: (count) => `${count} shipped systems`,
      degreeLine: 'B.Sc. Informatics · Universitas Pamulang',
      selectedWorkCta: 'Selected work',
      resumeLink: 'Resume (PDF)',
      scrollPrompt: 'Scroll to selected work',
      pauseMotion: 'Pause text motion',
      resumeMotion: 'Resume text motion',
    },
    works: {
      aboutApproachCta: 'About my approach',
      heading: 'Selected work',
      viewArchive: (count) => `View full archive (${count})`,
      openCaseStudy: 'Open case study ->',
      swipeHint: 'Swipe',
      carouselLabel: 'Selected projects carousel',
      pauseAutoSwipe: 'Pause automatic project carousel',
      resumeAutoSwipe: 'Resume automatic project carousel',
      autoSwipeLabel: 'Auto',
      pausedLabel: 'Paused',
    },
    about: {
      approachEyebrow: 'Engineering approach',
      approachHeading: 'How the systems are put together',
      stackEyebrow: 'Technical stack',
      stackHeading: 'Tools used across shipped systems',
      stackNote: 'Core languages, frameworks, and verification tools behind the four projects above.',
      educationEyebrow: 'Education',
      educationHeading: 'Academic background',
      viewCertifications: (count) =>
        `View ${count} verified ${count === 1 ? 'certification' : 'certifications'}`,
    },
    certifications: {
      eyebrow: 'Certifications & credentials',
      heading: 'Certifications',
      inspectButton: 'Inspect certificate',
      verifyLink: 'Verify credential',
      closeButton: 'Close',
      closeAria: 'Close certificate preview',
      openVerificationPage: 'Open verification page',
      viewArchive: (count) => `View full archive (${count})`,
      allCertificationsLabel: 'All Certifications',
      backToCertifications: '<- Back to home',
      carouselLabel: 'Certifications carousel',
      pauseAutoSwipe: 'Pause automatic certifications carousel',
      resumeAutoSwipe: 'Resume automatic certifications carousel',
      pageSubtitle:
        'Complete record of technical certifications, coursework credentials, and sample placeholders ready to be replaced as verified certificates are published.',
      sampleNotice:
        'Sample preview · Showing 3 dummy placeholder certificates until verified credentials are published.',
      sampleBadge: 'SAMPLE',
      sampleModalNote:
        'Dummy placeholder entry for layout preview. No external verification URL is attached.',
      filterAria: 'Filter certificates by focus area',
      filterAll: (count) => `All (${count})`,
      filterEngineering: (count) => `Engineering (${count})`,
      filterAi: (count) => `Applied AI (${count})`,
      filterCloud: (count) => `Cloud & QA (${count})`,
      showingCount: (shown, total) => `Showing ${shown} of ${total} certificates`,
      emptyFilterState: 'No certificates match the current category.',
      showAllButton: 'Show all certificates',
      viewPageLink: (count) => `View certificates (${count})`,
    },
    footer: {
      availability: 'Open for software engineering roles & project collaborations',
      headline: "Let's build something concrete.",
      emailCta: 'Email Jovanka',
      copyEmail: 'Copy email',
      emailCopied: 'Email copied',
      copyFailed: 'Copy failed',
      emailCopiedStatus: 'Email address copied to clipboard.',
      copyFailedStatus: 'Could not copy automatically. Use the email link directly.',
      directContact: 'Direct contact',
      resumeLabel: 'Resume',
      downloadCv: 'Download CV (PDF)',
      localTime: 'Local time',
    },
    archive: {
      backToHome: '<- Back to home',
      heading: 'All shipped projects',
      subtitle:
        'Complete record of public repositories and private systems built for real local operations, all available for direct walkthroughs.',
      filterAria: 'Filter repository visibility',
      filterAll: (count) => `All (${count})`,
      filterPublic: (count) => `Public GitHub (${count})`,
      filterPrivate: (count) => `Private · Local Demo (${count})`,
      showingCount: (shown, total) => `Showing ${shown} of ${total} projects`,
      emptyState: 'No projects match the current filter.',
      showAllButton: 'Show all projects',
      readCaseStudy: 'Read case study',
      githubRepo: 'GitHub repository',
    },
    detail: {
      notFoundCode: '404 · Route not found',
      notFoundHeading: 'Project not found',
      notFoundPrefix: 'No case study matches the slug',
      notFoundSuffix: 'in the active project archive.',
      backToHome: 'Back to home',
      viewAllProjects: 'View all projects',
      backToSelectedWork: '<- Back to selected work',
      caseCounter: (num, total) => `Case ${num} / ${total}`,
      role: 'Role',
      scope: 'Scope',
      year: 'Year',
      access: 'Access',
      requestLocalDemo: 'Request local demo',
      openGithubRepo: 'Open GitHub repository',
      systemBlueprint: 'System blueprint',
      coreProof: 'Core proof',
      architectureFlow: 'System architecture flow',
      dataStages: (count) => `${count} data stages`,
      band01Eyebrow: '01 / Context',
      band01Heading: 'Field problem',
      band02Eyebrow: '02 / Engineering',
      band02Heading: 'Architecture & solution',
      ownershipLabel: 'Engineering ownership',
      band03Eyebrow: '03 / Delivery',
      band03Heading: 'Verified stack & access',
      techStackLabel: 'Technology stack',
      repoAndDemoLabel: 'Repository & demo',
      privateRepoNotice: 'Private Repository · Local Demo Available',
      viewSourceGithub: 'View source code on GitHub',
      nextCase: 'Next case',
      previousPrefix: '<- Previous:',
      allProjects: (count) => `All projects (${count})`,
    },
  },
  id: {
    skipToContent: 'Lewati ke konten utama',
    nav: {
      work: 'Karya',
      about: 'Tentang',
      certifications: 'Sertifikasi',
      contact: 'Kontak',
      home: 'Beranda',
      resumePdf: 'CV PDF',
      menu: 'Menu',
      navigationEyebrow: 'NAVIGASI',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      openFloatingMenu: 'Buka menu navigasi mengambang',
      closeFloatingMenu: 'Tutup menu navigasi mengambang',
      downloadResume: 'Unduh CV (PDF)',
      languageGroupLabel: 'Pilihan bahasa',
      allWorkLabel: 'Semua Karya',
    },
    hero: {
      shippedSystems: (count) => `${count} sistem terbangun`,
      degreeLine: 'S1 Teknik Informatika · Universitas Pamulang',
      selectedWorkCta: 'Karya pilihan',
      resumeLink: 'CV (PDF)',
      scrollPrompt: 'Gulir ke karya pilihan',
      pauseMotion: 'Jeda teks berjalan',
      resumeMotion: 'Lanjutkan teks berjalan',
    },
    works: {
      aboutApproachCta: 'Tentang pendekatan saya',
      heading: 'Karya pilihan',
      viewArchive: (count) => `Lihat arsip lengkap (${count})`,
      openCaseStudy: 'Buka studi kasus ->',
      swipeHint: 'Geser',
      carouselLabel: 'Karusel karya pilihan',
      pauseAutoSwipe: 'Jeda geser otomatis proyek',
      resumeAutoSwipe: 'Lanjutkan geser otomatis proyek',
      autoSwipeLabel: 'Otomatis',
      pausedLabel: 'Dijeda',
    },
    about: {
      approachEyebrow: 'Pendekatan rekayasa',
      approachHeading: 'Cara sistem dirancang dan dibangun',
      stackEyebrow: 'Teknologi utama',
      stackHeading: 'Perangkat di balik sistem yang dibangun',
      stackNote:
        'Bahasa pemrograman, framework, dan perangkat pengujian utama di balik keempat proyek di atas.',
      educationEyebrow: 'Pendidikan',
      educationHeading: 'Latar belakang akademik',
      viewCertifications: (count) => `Lihat ${count} sertifikasi terverifikasi`,
    },
    certifications: {
      eyebrow: 'Sertifikasi & kredensial',
      heading: 'Sertifikasi',
      inspectButton: 'Lihat sertifikat',
      verifyLink: 'Verifikasi kredensial',
      closeButton: 'Tutup',
      closeAria: 'Tutup pratinjau sertifikat',
      openVerificationPage: 'Buka halaman verifikasi',
      viewArchive: (count) => `Lihat arsip lengkap (${count})`,
      allCertificationsLabel: 'Semua Sertifikasi',
      backToCertifications: '<- Kembali ke beranda',
      carouselLabel: 'Karusel sertifikasi',
      pauseAutoSwipe: 'Jeda geser otomatis sertifikasi',
      resumeAutoSwipe: 'Lanjutkan geser otomatis sertifikasi',
      pageSubtitle:
        'Catatan lengkap sertifikasi teknis, pelatihan rekayasa perangkat lunak, serta contoh dummy yang akan otomatis diganti saat kredensial asli dipublikasikan.',
      sampleNotice:
        'Pratinjau contoh · Menampilkan 3 sertifikat dummy sebagai contoh tata letak sebelum kredensial asli dipublikasikan.',
      sampleBadge: 'CONTOH',
      sampleModalNote:
        'Entri dummy untuk pratinjau tata letak. Tautan verifikasi eksternal akan aktif setelah sertifikat asli diunggah.',
      filterAria: 'Filter sertifikat berdasarkan bidang',
      filterAll: (count) => `Semua (${count})`,
      filterEngineering: (count) => `Rekayasa Web (${count})`,
      filterAi: (count) => `AI Terapan (${count})`,
      filterCloud: (count) => `Cloud & QA (${count})`,
      showingCount: (shown, total) => `Menampilkan ${shown} dari ${total} sertifikat`,
      emptyFilterState: 'Belum ada sertifikat pada kategori ini.',
      showAllButton: 'Tampilkan semua sertifikat',
      viewPageLink: (count) => `Lihat sertifikasi (${count})`,
    },
    footer: {
      availability: 'Terbuka untuk peran software engineering & kolaborasi proyek',
      headline: 'Mari bangun sistem yang nyata.',
      emailCta: 'Email Jovanka',
      copyEmail: 'Salin email',
      emailCopied: 'Email tersalin',
      copyFailed: 'Gagal menyalin',
      emailCopiedStatus: 'Alamat email berhasil disalin ke papan klip.',
      copyFailedStatus: 'Tidak dapat menyalin otomatis. Gunakan tautan email langsung.',
      directContact: 'Kontak langsung',
      resumeLabel: 'Daftar Riwayat Hidup',
      downloadCv: 'Unduh CV (PDF)',
      localTime: 'Waktu lokal',
    },
    archive: {
      backToHome: '<- Kembali ke beranda',
      heading: 'Semua proyek terbangun',
      subtitle:
        'Catatan lengkap repositori publik dan sistem privat untuk kebutuhan operasional nyata, seluruhnya siap didemokan langsung.',
      filterAria: 'Filter visibilitas repositori',
      filterAll: (count) => `Semua (${count})`,
      filterPublic: (count) => `GitHub Publik (${count})`,
      filterPrivate: (count) => `Privat · Demo Lokal (${count})`,
      showingCount: (shown, total) => `Menampilkan ${shown} dari ${total} proyek`,
      emptyState: 'Belum ada proyek yang cocok dengan filter ini.',
      showAllButton: 'Tampilkan semua proyek',
      readCaseStudy: 'Baca studi kasus',
      githubRepo: 'Repositori GitHub',
    },
    detail: {
      notFoundCode: '404 · Rute tidak ditemukan',
      notFoundHeading: 'Proyek tidak ditemukan',
      notFoundPrefix: 'Tidak ada studi kasus yang cocok dengan slug',
      notFoundSuffix: 'di arsip proyek aktif.',
      backToHome: 'Kembali ke beranda',
      viewAllProjects: 'Lihat semua proyek',
      backToSelectedWork: '<- Kembali ke karya pilihan',
      caseCounter: (num, total) => `Studi ${num} / ${total}`,
      role: 'Peran',
      scope: 'Lingkup',
      year: 'Tahun',
      access: 'Akses',
      requestLocalDemo: 'Minta demo lokal',
      openGithubRepo: 'Buka repositori GitHub',
      systemBlueprint: 'Cetak biru sistem',
      coreProof: 'Bukti teknis',
      architectureFlow: 'Alur arsitektur sistem',
      dataStages: (count) => `${count} tahap data`,
      band01Eyebrow: '01 / Konteks',
      band01Heading: 'Masalah lapangan',
      band02Eyebrow: '02 / Rekayasa',
      band02Heading: 'Arsitektur & solusi',
      ownershipLabel: 'Peran & kepemilikan',
      band03Eyebrow: '03 / Pengiriman',
      band03Heading: 'Stack & akses terverifikasi',
      techStackLabel: 'Teknologi yang digunakan',
      repoAndDemoLabel: 'Repositori & demo',
      privateRepoNotice: 'Repositori Privat · Demo Lokal Tersedia',
      viewSourceGithub: 'Lihat kode sumber di GitHub',
      nextCase: 'Studi berikutnya',
      previousPrefix: '<- Sebelumnya:',
      allProjects: (count) => `Semua proyek (${count})`,
    },
  },
};

const ID_PROFILE_OVERRIDES = {
  heroBio:
    'Membangun sistem web full-stack dan perangkat AI terapan untuk operasional nyata, mulai dari mesin pendukung keputusan hingga aplikasi web offline-first.',
  statementLead: 'Perangkat lunak harus tangguh dipakai di lapangan, bukan cuma bagus di slide. Saya membangun backend yang',
  statementAccent: 'deterministik',
  statementTail: ', antarmuka yang bersih, dan lapisan AI terukur yang benar-benar siap dijalankan.',
  statementNote:
    'Mahasiswa S1 Teknik Informatika Universitas Pamulang yang berfokus pada rekayasa web praktis, privasi data, dan arsitektur perangkat lunak yang teruji.',
  principles: [
    {
      index: '01',
      title: 'Inti deterministik terlebih dahulu',
      description:
        'Rumus skoring, penguncian stok, dan penyimpanan lokal dijalankan lewat logika backend atau klien yang pasti, tidak pernah diserahkan pada tebakan model bahasa.',
    },
    {
      index: '02',
      title: 'AI terukur dan menjaga privasi',
      description:
        'Saat Gemini atau IndoBERT masuk ke alur sistem, identitas pribadi dihapus sebelum inferensi dan aturan cadangan langsung mengambil alih bila layanan eksternal terganggu.',
    },
    {
      index: '03',
      title: 'Dirancang siap jalan langsung',
      description:
        'Setiap proyek dilengkapi pengujian otomatis Vitest, Pytest, atau Pest, catatan keputusan arsitektur yang rapi, serta kesiapan demo lokal secara langsung.',
    },
  ],
  education: [
    {
      institution: 'Universitas Pamulang',
      period: '2023 - Sekarang',
      degree: 'S1 Teknik Informatika',
      highlight: 'IPK 3.08 / 4.00',
      details:
        'Mata kuliah mencakup Machine Learning, Pemrograman Web, Jaringan Komputer, Struktur Data, Sistem Berkas, dan Basis Data.',
    },
    {
      institution: 'SMA Negeri 10 Tangerang Selatan',
      period: '2019 - 2023',
      degree: 'Jurusan IPA',
      highlight: 'Anggota MPK',
      details: 'Aktif sebagai anggota Majelis Perwakilan Kelas (MPK).',
    },
  ],
  skillCategories: {
    'Frontend & Motion': 'Frontend & Gerak',
    'Backend & Data': 'Backend & Basis Data',
    'AI & Engineering': 'AI & Rekayasa',
  } as Record<string, string>,
};

interface ProjectTranslationOverride {
  subtitle: string;
  category: string;
  roleProof?: string;
  summary: string;
  problem: string;
  solution: string;
  roleAndStack: string;
  accessAndDemo: string;
  demoNote: string;
  nodeSubtitles?: string[];
}

const ID_PROJECT_OVERRIDES: Record<string, ProjectTranslationOverride> = {
  'spk-bansos-jurangmangu-barat': {
    subtitle: 'SAW + Gemini XAI · Skripsi',
    category: 'Sistem Pendukung Keputusan',
    roleProof: 'SAW presisi 4 desimal + fallback XAI anonim',
    summary:
      'Mesin pendukung keputusan hibrida untuk seleksi penerima bansos di RT 003/RW 01 Jurangmangu Barat, memadukan skoring SAW Django presisi 4 desimal dengan penjelasan Gemini anonim serta fallback deterministik.',
    problem:
      'Pengurus wilayah RT 003/RW 01 Jurangmangu Barat membutuhkan pemeringkatan penerima bansos yang transparan sekaligus penjelasan berbahasa sederhana bagi warga tanpa membocorkan data pribadi warga ke API AI eksternal.',
    solution:
      'Dibangun di atas satu prinsip tegas: SAW menghitung peringkat, dan LLM hanya menjelaskan hasilnya. Bobot kriteria dikunci 1.0000 per periode, warga Tidak Memenuhi Syarat (TMS) disaring sebelum normalisasi, tie-breaker 4 tingkat menuntaskan skor kembar, dan Gemini hanya menerima payload anonim lengkap dengan fallback aturan lokal serta ekspor PDF berita acara via ReportLab.',
    roleAndStack:
      'Pengembang tunggal yang merancang arsitektur penuh, mesin hitung Decimal SAW 4 desimal, layanan Gemini XAI anonim, antarmuka React, serta pengujian otomatis di Pytest, Vitest, dan GitHub Actions CI.',
    accessAndDemo:
      'Repositori bersifat privat untuk melindungi dokumen skripsi dan data warga. Demo penuh termasuk ekspor berita acara PDF ReportLab tersedia lokal sesuai permintaan.',
    demoNote: 'Privat · Demo Lokal',
    nodeSubtitles: [
      'Antarmuka Warga & Pengurus',
      'Otorisasi Wilayah & Kunci Bobot',
      'Skor 4 Desimal & Filter TMS',
      'Narasi Anonim & PDF Resmi',
    ],
  },
  'projek-auto-company': {
    subtitle: 'Showroom 2.5D & Bengkel',
    category: 'Platform Web Otomotif',
    roleProof: 'Tiket publik TD-/SRV- + kunci stok atomik',
    summary:
      'Monolit otomotif Laravel 11 dengan showroom kendaraan 2.5D interaktif, katalog suku cadang OEM, pemesanan Test Drive dan Servis tanpa login (TD-/SRV-), serta penguncian stok bengkel atomik.',
    problem:
      'Calon pembeli dan pelanggan servis sering kesulitan melihat unit, mengecek estimasi suku cadang OEM, serta memantau antrean bengkel tanpa harus mendaftar akun terlebih dahulu.',
    solution:
      'Membangun monolit Laravel 11 + Blade + Tailwind CSS + Alpine.js dengan showroom 2.5D (Swiper + GSAP), booking Test Drive (TD-) dan Servis (SRV-) tanpa login dengan pelacakan tiket publik, work order bengkel terlindungi kunci basis data atomik (lockForUpdate), 4 peran staf internal, notifikasi multi-kanal, serta dokumentasi ADR-001 hingga ADR-008.',
    roleAndStack:
      'Pengembang tunggal yang menyusun skema relasional, logika stok work-order atomik, otorisasi 4 peran staf, antarmuka showroom 2.5D, pengujian Pest, dan catatan keputusan arsitektur.',
    accessAndDemo:
      'Repositori publik tersedia di GitHub (jovankasd/projek_auto-company) lengkap dengan dokumentasi ADR-001 sampai ADR-008 dan panduan instalasi lokal.',
    demoNote: 'Publik · GitHub',
    nodeSubtitles: [
      'Swiper + GSAP & Katalog OEM',
      'Pelacakan Publik TD- & SRV-',
      'Work Order via lockForUpdate',
    ],
  },
  'asisten-rt-003': {
    subtitle: 'PWA Administrasi Offline-First',
    category: 'PWA Operasional Warga',
    roleProof: 'Form tautan WhatsApp #d= + PDF A4 offline',
    summary:
      'Progressive Web App mobile offline-first tanpa langganan server rutin: form surat pengantar berbasis tautan WhatsApp (#wa= / #d=), cetak PDF A4 langsung di perangkat, dan pembukuan kas amplop.',
    problem:
      'Pengurus RT membutuhkan pencatatan iuran bulanan yang transparan dan pembuatan surat pengantar resmi secara cepat tanpa ketergantungan langganan server atau koneksi internet yang selalu stabil.',
    solution:
      'Membangun PWA offline-first memakai React 19, TypeScript, Vite 6, Tailwind CSS 4, vite-plugin-pwa, dan jsPDF. Warga mengisi surat pengantar secara mandiri lewat parameter hash tautan WhatsApp (#wa= / #d=) yang langsung mencetak PDF A4 resmi di perangkat, dilengkapi buku kas amplop (Keamanan, Kebersihan, Kas Umum) dan salin laporan WhatsApp 1 klik.',
    roleAndStack:
      'Pengembang tunggal untuk rancangan penyimpanan lokal ramah privasi, parser parameter tautan WhatsApp, generator tata letak PDF A4 jsPDF, dan pengalaman PWA mobile.',
    accessAndDemo:
      'Repositori bersifat privat untuk menjaga privasi warga dan pengurus RT. Tersedia untuk demo langsung di ponsel maupun desktop.',
    demoNote: 'Privat · Demo Lokal',
    nodeSubtitles: [
      'Isian Surat Mandiri Warga',
      'Kas Amplop & Catatan Iuran',
      'Cetak Langsung via jsPDF',
    ],
  },
  'sentiment-analysis-web': {
    subtitle: 'Klasifikasi NLP Bahasa Indonesia',
    category: 'Sistem NLP Terapan',
    roleProof: 'IndoBERT lazy-load + visualisasi Chart.js',
    summary:
      'Aplikasi web Python, Flask, dan PyTorch berbasis HuggingFace IndoBERT untuk mengklasifikasikan ulasan berbahasa Indonesia ke sentimen Positif, Netral, atau Negatif dengan pemuatan model hemat memori dan grafik Chart.js.',
    problem:
      'Meninjau ratusan komentar teks berbahasa Indonesia secara manual memakan waktu lama dan tidak konsisten saat melacak sebaran sentimen serta kata kunci dominan.',
    solution:
      'Membangun aplikasi web Flask + PyTorch + HuggingFace (w11wo/indonesian-roberta-base-sentiment-classifier) dengan lazy-loading model agar memori awal tetap ringan, filter fallback kata kasar, indikator UI dinamis sesuai sentimen, serta keluaran grafik Chart.js dan Wordcloud.',
    roleAndStack:
      'Pengembang tunggal untuk proyek mata kuliah Kecerdasan Buatan meliputi Python, Flask, inferensi PyTorch, HuggingFace Transformers, Chart.js, dan pembuatan Wordcloud.',
    accessAndDemo:
      'Repositori publik tersedia di GitHub (jovankasd/sentiment-analysis-web) lengkap dengan alur inferensi dan antarmuka web.',
    demoNote: 'Publik · GitHub',
    nodeSubtitles: [
      'Pembersihan & Filter Kata Kasar',
      'Inferensi PyTorch 3 Kelas',
      'Ringkasan Chart.js & Wordcloud',
    ],
  },
};

const PROJECT_KEY_SPECS_MAP: Record<Locale, Record<string, readonly ProjectSpecItem[]>> = {
  en: {
    'spk-bansos-jurangmangu-barat': [
      { label: 'Scoring precision', value: 'Decimal(0.0001) · Weights locked at 1.0000' },
      { label: 'Privacy boundary', value: 'Anonymized Gemini XAI payload + rule fallback' },
      { label: 'Official output', value: 'ReportLab PDF minutes & individual sheets' },
    ],
    'projek-auto-company': [
      { label: 'Concurrency guard', value: 'Atomic workshop parts lock via lockForUpdate' },
      { label: 'Public workflow', value: 'Login-free TD- & SRV- ticket tracking' },
      { label: 'Architecture docs', value: 'ADR-001 through ADR-008 + Pest test suite' },
    ],
    'asisten-rt-003': [
      { label: 'Runtime model', value: 'Offline-first PWA · zero recurring server fee' },
      { label: 'Resident intake', value: 'Self-fill WhatsApp hash payload (#wa= / #d=)' },
      { label: 'Document export', value: 'On-device official A4 PDF via jsPDF' },
    ],
    'sentiment-analysis-web': [
      { label: 'Model strategy', value: 'Lazy-loaded HuggingFace IndoBERT on PyTorch' },
      { label: 'Safety layer', value: 'Indonesian text cleaning + profanity fallback' },
      { label: 'Analytics view', value: '3-class Chart.js distribution + Wordcloud' },
    ],
  },
  id: {
    'spk-bansos-jurangmangu-barat': [
      { label: 'Presisi skoring', value: 'Decimal(0.0001) · Total bobot terkunci 1.0000' },
      { label: 'Batas privasi', value: 'Payload Gemini XAI anonim + fallback aturan lokal' },
      { label: 'Dokumen resmi', value: 'Berita acara & lembar individu PDF via ReportLab' },
    ],
    'projek-auto-company': [
      { label: 'Jaga konkurensi', value: 'Kunci stok suku cadang atomik via lockForUpdate' },
      { label: 'Alur publik', value: 'Pelacakan tiket TD- & SRV- tanpa perlu login' },
      { label: 'Dokumentasi', value: 'ADR-001 sampai ADR-008 + rangkaian tes Pest' },
    ],
    'asisten-rt-003': [
      { label: 'Model eksekusi', value: 'PWA offline-first tanpa langganan server rutin' },
      { label: 'Masukan warga', value: 'Pengisian mandiri lewat tautan hash WhatsApp (#wa= / #d=)' },
      { label: 'Ekspor dokumen', value: 'Cetak PDF A4 resmi langsung di perangkat via jsPDF' },
    ],
    'sentiment-analysis-web': [
      { label: 'Strategi model', value: 'Lazy-load HuggingFace IndoBERT di atas PyTorch' },
      { label: 'Lapisan keamanan', value: 'Normalisasi teks Indonesia + filter kata kasar' },
      { label: 'Visual analitik', value: 'Sebaran 3 kelas Chart.js + Wordcloud kata kunci' },
    ],
  },
};

export function localizeProfile(profile: ProfileData, locale: Locale): ProfileData {
  if (locale === 'en') return profile;

  return {
    ...profile,
    identity: {
      ...profile.identity,
      heroBio: ID_PROFILE_OVERRIDES.heroBio,
      statementLead: ID_PROFILE_OVERRIDES.statementLead,
      statementAccent: ID_PROFILE_OVERRIDES.statementAccent,
      statementTail: ID_PROFILE_OVERRIDES.statementTail,
      statementNote: ID_PROFILE_OVERRIDES.statementNote,
    },
    principles: ID_PROFILE_OVERRIDES.principles,
    education: ID_PROFILE_OVERRIDES.education,
    skillGroups: profile.skillGroups.map((group) => ({
      ...group,
      category: ID_PROFILE_OVERRIDES.skillCategories[group.category] ?? group.category,
    })),
  };
}

export function localizeProject(project: Project, locale: Locale): Project {
  if (locale === 'en') return project;

  const override = ID_PROJECT_OVERRIDES[project.slug];
  if (!override) {
    return {
      ...project,
      demoNote:
        project.demoNote === 'Private · Local Demo'
          ? 'Privat · Demo Lokal'
          : project.demoNote === 'Public · GitHub'
            ? 'Publik · GitHub'
            : project.demoNote,
    };
  }

  return {
    ...project,
    subtitle: override.subtitle,
    category: override.category,
    ...(override.roleProof ? { roleProof: override.roleProof } : {}),
    summary: override.summary,
    problem: override.problem,
    solution: override.solution,
    roleAndStack: override.roleAndStack,
    accessAndDemo: override.accessAndDemo,
    demoNote: override.demoNote,
    architectureNodes: project.architectureNodes.map((node, index) => ({
      ...node,
      subtitle: override.nodeSubtitles?.[index] ?? node.subtitle,
    })),
  };
}

export function getProjectKeySpecs(project: Project, locale: Locale): readonly ProjectSpecItem[] {
  const mapped = PROJECT_KEY_SPECS_MAP[locale][project.slug];
  if (mapped) return mapped;

  const copy = UI_COPY[locale].detail;
  return [
    { label: copy.role, value: project.roleHighlight },
    { label: copy.scope, value: project.subtitle },
    { label: copy.access, value: project.demoNote },
  ];
}

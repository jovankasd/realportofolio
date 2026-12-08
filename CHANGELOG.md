# Changelog

Seluruh perubahan penting pada proyek ini dicatat dalam berkas ini menggunakan format berbasis dampak pengguna.

## [2.0.0] - 2026-12-08

### Added
- Sistem desain Cool Studio Light editorial ([DESIGN.md](DESIGN.md)) dengan tipografi `Switzer`, `Instrument Serif`, dan `IBM Plex Mono` serta aksen tunggal Cobalt (`#2B46E5`).
- Transisi kurva Obsidian untuk intro preloader dan perpindahan rute (`PageTransitionProvider`, `TransitionLink`), smooth scroll `Lenis` (`SmoothScrollProvider`), efek magnetik GSAP (`Magnetic`), serta Floating Magnetic Menu Orb + Curved Obsidian Side Drawer.
- Preview visual arsitektural per proyek (`ProjectVisualPreview`) dengan deteksi otomatis orientasi screenshot landscape vs portrait/mobile.
- Unggah gambar proyek langsung melalui tombol file di `/kelola` (`validateProjectThumbnailFile` + `uploadProjectThumbnail` ke `public/images/projects/`) lengkap dengan live preview lokal dan tombol kembali ke skematik.
- `public/robots.txt` untuk memblokir indeksasi rute `/kelola`.

### Changed
- Merombak total tampilan publik ke bahasa Inggris profesional (`Software & AI Engineer`) mencakup Hero cutout portrait penuh + nama kinetik reaktif scroll (dengan kontrol jeda aksesibel), indeks proyek hairline dengan preview melayang, tata letak Swiss 4/8 untuk `#about` dan studi kasus `/work/:slug`, serta footer `#contact` Obsidian satu layar penuh (`100dvh`).
- Merombak total portal `/kelola` menjadi studio workspace bergaya tenang (login terpusat dengan dukungan autofill password manager + toggle konfigurasi target repo, daftar proyek bersih 4 kolom, editor 8 kolom berbasis `<fieldset>`, dan tombol upload sertifikat seragam).
- Memperbarui generator CV PDF A4 (`scripts/generate-cv.mjs`) ke bahasa Inggris dan membersihkan dependensi tidak terpakai (`three`, `@types/three`, `lucide-react`).

### Fixed
- Memperbaiki *pointer-events* pada gradasi bawah Hero agar tombol `Selected work`, `Resume (PDF)`, `GitHub`, `Scroll to selected work`, dan `Pause text motion` selalu dapat diklik di seluruh ukuran layar.
- Menyelaraskan offset smooth scroll ke `0` untuk semua seksi agar tidak menyisakan strip seksi sebelumnya di bagian atas viewport.
- Menambahkan domain Fontshare (`https://api.fontshare.com` dan `https://cdn.fontshare.com`) ke header `Content-Security-Policy` di `vercel.json` agar font `Switzer` tidak diblokir di produksi Vercel.

## [1.0.0] - 2026-11-27

### Added
- Slot opsional `thumbnailPath` pada skema proyek (`ProjectSchema`) dan formulir `/kelola` dengan pratinjau `16:10` serta placeholder jujur saat foto belum diisi.
- Inspektor Proses AI interaktif pada `#proses` (`INPUT`, `GUARDRAIL & BATAS`, `OUTPUT NYATA`) untuk tahap `01` sampai `04` lengkap dengan navigasi tombol dan panah keyboard.
- Filter kategori keahlian interaktif dengan penghitung `aria-live` pada seksi `#profil`.
- Tombol `Salin Email` dengan umpan balik status `"Email tersalin"` serta fallback clipboard di `#kontak`.
- Dokumentasi proyek (`README.md`) dan catatan keputusan arsitektur (`docs/decisions/ADR-001` s.d. `ADR-003`).

### Changed
- Menyelaraskan seluruh tata letak publik ke sistem visual monokrom editorial dengan rasio kontras WCAG AA (`#3F3F46`, `#5B5B64`, `#D4D4D8`, `#A1A1AA`) serta dimensi responsif dari ponsel sempit (`360px`) hingga desktop lebar (`1920px+`).
- Mengganti efek hover wordmark `PORTFOLIO` menjadi blur monokrom halus dan menyinkronkan posisi keempat kartu orbit beserta titik simpulnya pada lintasan elips SVG.
- Mengubah putaran WebGL `HeroCanvas3D` menjadi paralaks teredam pointer yang berhenti saat diam (`prefers-reduced-motion` aman).
- Memadatkan seksi `#karya` agar pas 1 layar penuh di desktop (`1280x720` dan `1440x900`) sementara diagram arsitektur dan ringkasan penuh tetap disajikan di `/proyek` dan `/proyek/:slug`.

### Fixed
- Memperbaiki *containing block* kartu orbit di `HeroSection` agar koordinat kartu terikat ke panggung penuh dan tidak bertabrakan pada layar desktop maupun laptop.
- Memperbaiki pemuatan error `syncRemoteData` dan ukuran target sentuh minimum `44x44px` di halaman `/kelola`.
- Memindahkan registrasi plugin GSAP `ScrollTrigger` ke dalam `useEffect` agar aman di lingkungan SSR dan pengujian jsdom.

### Security
- Memperketat validasi path lokal `thumbnailPath` (hanya menerima aset raster `.png`/`.jpg`/`.jpeg`/`.webp` di bawah `/images/`, menolak `..`, backslash, `.svg`, dan skema URL eksternal) serta memperketat `safePublicPath`.
- Menjaga portal `/kelola` bebas indeks (`noindex, nofollow`), bebas tautan dari UI publik, dan bebas paparan data kontak pribadi maupun frasa terlarang.

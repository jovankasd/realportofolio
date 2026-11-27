# Changelog

Seluruh perubahan penting pada proyek ini dicatat dalam berkas ini menggunakan format berbasis dampak pengguna.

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

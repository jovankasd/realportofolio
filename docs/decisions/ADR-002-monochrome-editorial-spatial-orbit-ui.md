# ADR-002: Sistem Visual Monokrom Editorial, Rel Orbit Sinkron, dan Inspektor Proses Interaktif

## Status
Accepted

## Date
2026-11-27

## Context
Revisi desain awal masih menyisakan aksen warna default (indigo/emerald), animasi putar kontinu tanpa pemicu pengguna, kartu orbit hero yang terlepas dari kurva orbit saat diukur di viewport `1280x720` dan `1440x900`, kartu beranda `#karya` yang terlalu padat teks, serta potongan kode Python mentah di seksi `#proses` yang sulit dibaca pengunjung non-teknis.

## Decision
Menetapkan sistem visual **Monochrome Editorial** (dial **ENERGY 3 / RHYTHM 3 / MOTION 2**) dengan ketentuan:
1. **Palet & Kontras WCAG AA**: Mengkalibrasi token `--color-ink-secondary` (`#3F3F46`), `--color-ink-muted` (`#5B5B64`), serta batas kontrol interaktif (`border-zinc-500`) di atas permukaan terang Porcelain dan panggung gelap Carbon, menghapus aksen indigo/emerald dari area publik, dan membatasi efek `backdrop-blur` hanya pada `Navbar`.
2. **Hero Spasial Terkendali**: Mengganti hover isi solid pada wordmark `PORTFOLIO` dengan efek blur monokrom halus; menyinkronkan pembungkus `<ul>` kartu orbit (`lg:static`) terhadap panggung penuh bersama dua lapisan SVG kurva elips di depan dan belakang potret; serta mengubah loop `requestAnimationFrame` pada `HeroCanvas3D` menjadi paralaks teredam pointer yang berhenti saat diam dan mematuhi `prefers-reduced-motion`.
3. **Etalase 1 Layar `#karya` & Inspektor `#proses`**: Menyederhanakan kartu beranda `#karya` agar pas 1 layar desktop dengan fokus pada slot foto `16:10` (atau placeholder jujur `"Slot Foto Halaman Depan Proyek"`), memindahkan diagram arsitektur dan ringkasan lengkap ke `/proyek` dan `/proyek/:slug`, serta mengganti blok kode Python mentah di `#proses` dengan Stage Inspector (`INPUT`, `GUARDRAIL & BATAS`, `OUTPUT NYATA`) berbasis bahasa lugas.

## Alternatives Considered

### Mempertahankan Kartu Mengambang Bebas dan Potongan Kode Python di Beranda
- Pros: Tidak perlu penyesuaian koordinat elips atau penambahan data terstruktur pada `aiProcessSteps`.
- Cons: Kartu bertumpuk pada ukuran laptop `1280x720`, potongan kode Python mempersempit keterbacaan bagi perekrut non-teknis, dan animasi terus-menerus melanggar prinsip efisiensi gerak serta aksesibilitas.
- Rejected: Tidak memenuhi standar keterbacaan editorial, responsivitas lintas layar, dan aksesibilitas.

## Consequences
- Seluruh halaman dari atas ke bawah memiliki bahasa visual monokrom konsisten, kontras teks dan kontrol memenuhi WCAG AA, serta nol tabrakan antar elemen di ponsel, tablet, laptop, dan desktop lebar.
- Penambahan field `input`, `guardrail`, dan `output` pada `AiProcessStepSchema` mewajibkan setiap tahap proses AI di `profile.json` mendefinisikan ketiga alur tersebut secara ringkas.
- Foto proyek dapat ditambahkan kapan saja melalui `thumbnailPath` tanpa mengubah tata letak beranda.

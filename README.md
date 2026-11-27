# Realportofolio: Jovanka Surya Dilla

Website portofolio rekayasa sistem web dan orkestrasi agen AI dengan bahasa visual monokrom editorial, dibangun di atas arsitektur statis React 19, Vite 6, TypeScript, Tailwind CSS v4, Three.js, GSAP, dan Zod.

## Fitur Utama

- **Beranda Spasial Monokrom (`#beranda`)**: Lapisan 3D Three.js teredam pointer (*pointer-damped*) yang berhenti saat diam, rel elips SVG tersinkronisasi untuk 4 kartu peran agen AI, efek hover blur halus pada wordmark `PORTFOLIO`, dan tata letak responsif lintas ponsel hingga layar lebar.
- **Etalase Karya Pilihan (`#karya`, `/proyek`, `/proyek/:slug`)**: 4 proyek nyata GitHub yang dikurasi dengan slot pratinjau foto `16:10` opsional (`thumbnailPath`), placeholder arsitektural jujur saat foto belum tersedia, filter visibilitas publik/privat di `/proyek`, serta studi kasus dan diagram alur `ArchitectureFlowSvg` lengkap pada halaman detail.
- **Inspektor Proses AI Interaktif (`#proses`)**: Penelusuran tahap `01` sampai `04` (`INPUT`, `GUARDRAIL & BATAS`, `OUTPUT NYATA`) dalam bahasa lugas tanpa potongan kode mentah, mendukung tombol navigasi maupun panah keyboard.
- **Profil & Keahlian Terfilter (`#profil`)**: Riwayat pendidikan, filter kategori keahlian interaktif, dan kartu prinsip kerja.
- **Kontak Aman Privasi & CV PDF Otomatis (`#kontak`)**: Tautan `mailto:` dengan tombol interaktif `Salin Email`, nomor telepon tersamar, serta skrip `prebuild` (`scripts/generate-cv.mjs`) yang otomatis menyusun ulang CV PDF A4 1 halaman (`public/CV_Jovanka_Surya_Dilla_IT.pdf`).
- **Portal Kelola Tersembunyi (`/kelola`)**: Rute `noindex, nofollow` terhubung ke GitHub Contents API (PAT disimpan di `sessionStorage` tab aktif) dengan validasi skema Zod sebelum commit ke `src/data/projects.json` dan `src/data/certifications.json`.

## Quick Start

```bash
git clone https://github.com/jovankasd/realportofolio.git
cd realportofolio
npm install
npm run dev
```

## Daftar Perintah

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript ketat tanpa output build |
| `npm test` | Menjalankan seluruh unit test Vitest |
| `npm run generate:cv` | Membangun ulang `public/CV_Jovanka_Surya_Dilla_IT.pdf` |
| `npm run build` | Menjalankan `prebuild` CV PDF, `tsc -b`, dan production build Vite |
| `npm run preview` | Menjalankan pratinjau hasil build produksi |

## Struktur Arsitektur

```text
src/
  schemas/        # Kontrak validasi Zod (proyek, profil, sertifikasi, guardrail privasi)
  data/           # Sumber data statis terkurasi (profile.json, projects.json, certifications.json)
  services/       # Klien GitHub Contents API dan sanitasi unggahan gambar (/kelola)
  components/     # Seksi antarmuka (HeroSection, HeroCanvas3D, SelectedWorksSection, dll.)
  pages/          # Rute publik (HomePage, ProjectsArchivePage, ProjectDetailPage) dan /kelola
scripts/
  generate-cv.mjs # Generator PDF CV A4 deterministik berbasis pdf-lib
docs/
  decisions/      # Architecture Decision Records (ADR-001 s.d. ADR-003)
```

Rincian alasan keputusan teknis dan batasan desain terdokumentasi di [docs/decisions](docs/decisions) dan ringkasan rilis di [CHANGELOG.md](CHANGELOG.md).

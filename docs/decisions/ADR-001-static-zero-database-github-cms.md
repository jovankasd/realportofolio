# ADR-001: Arsitektur Statis Tanpa Basis Data dan Portal /kelola Berbasis GitHub Contents API

## Status
Accepted

## Date
2026-11-27

## Context
Website portofolio ini perlu berjalan cepat, stabil, dan dapat diperbarui (proyek maupun bukti sertifikasi) tanpa ketergantungan pada server backend berbayar atau layanan basis data eksternal. Di sisi lain, perubahan data melalui panel kelola harus tetap tervalidasi ketat sebelum masuk ke repositori.

## Decision
Menggunakan arsitektur situs statis React 19 + Vite 6 dengan seluruh data tersimpan terstruktur di `src/data/` (`profile.json`, `projects.json`, `certifications.json`) dan divalidasi oleh skema Zod (`src/schemas/content.ts`).

Pembaruan konten dilakukan melalui rute tersembunyi `/kelola` (`noindex, nofollow`, tidak ditautkan di UI publik) yang berkomunikasi langsung dengan GitHub Contents API menggunakan Personal Access Token (PAT) milik pemilik repositori yang hanya disimpan sementara di `sessionStorage` tab aktif. Setiap build produksi menjalankan skrip `scripts/generate-cv.mjs` (`prebuild`) untuk menghasilkan ulang `public/CV_Jovanka_Surya_Dilla_IT.pdf` secara deterministik dari sumber JSON yang sama.

## Alternatives Considered

### CMS Headless Eksternal + Basis Data Terkelola
- Pros: Panel admin siap pakai dan pengelolaan media terpisah.
- Cons: Menambah kompleksitas operasional, ketergantungan akun layanan pihak ketiga, potensi biaya berulang, dan latensi fetch runtime.
- Rejected: Kebutuhan pembaruan portofolio bersifat berkala oleh satu pemilik; repositori Git sudah menyediakan riwayat versi dan CI/CD otomatis.

### Edit Manual JSON Lokal Saja Tanpa UI Kelola
- Pros: Nol kode manajemen konten di aplikasi.
- Cons: Menyulitkan pembaruan cepat saat sertifikat atau proyek baru terbit tanpa membuka editor kode, dan rawan kesalahan format JSON manual.
- Rejected: Panel `/kelola` berbasis GitHub Contents API memberi validasi Zod dan unggah gambar aman tanpa server tambahan.

## Consequences
- Hosting statis sederhana tanpa biaya pemeliharaan server atau basis data.
- Seluruh perubahan proyek dan sertifikasi memiliki jejak commit Git yang dapat ditinjau dan dikembalikan kapan saja, serta otomatis memperbarui file CV PDF saat build.
- Pemilik memerlukan GitHub PAT berizin `Contents: Read and Write` saat menggunakan `/kelola`, dan setiap pembaruan memicu rebuild statis baru.

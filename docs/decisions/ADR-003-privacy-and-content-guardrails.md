# ADR-003: Penegakan Guardrail Privasi, Keamanan Aset, dan Kejujuran Konten

## Status
Accepted

## Date
2026-11-27

## Context
Portofolio ini menampilkan proyek nyata lapangan (termasuk proyek RT dan skripsi berbasis data wilayah) sekaligus mengizinkan unggahan berkas serta path gambar melalui `/kelola`. Tanpa validasi batas yang tegas, data pribadi (alamat lengkap, nomor WhatsApp aktif), klaim fiktif, atau path berkas berbahaya (traversal `..`, `.svg` berpotensi skrip, atau URL eksternal tidak terverifikasi) berisiko terbawa ke bundle publik maupun dokumen CV PDF.

## Decision
Menegakkan guardrail otomatis di tiga lapisan:
1. **Validasi Skema Zod (`src/schemas/content.ts`)**: Memvalidasi seluruh data `profile.json`, `projects.json`, dan `certifications.json` dengan aturan `FORBIDDEN_COPY_PATTERNS`, keharusan format telepon tersamar (`+62 8XX-XXXX-XXXX`), lokasi level kota (`Tangerang Selatan, Indonesia`), validasi `https://` melalui `isSafeHttpsUrl`, serta validasi ketat path lokal untuk `imagePath` (`/credentials/...`) dan `thumbnailPath` (`/images/...` hanya untuk `.png`, `.jpg`, `.jpeg`, `.webp` tanpa `..` atau skema eksternal).
2. **Sanitasi Klien & Generator CV (`src/services/githubCms.ts`, `scripts/generate-cv.mjs`)**: Memverifikasi magic bytes gambar sertifikat sebelum unggah ke GitHub dan menjalankan `assertPrivacySafeInput` sebelum menyusun PDF CV.
3. **Penjaga Uji Otomatis (`Vitest`)**: Menyertakan unit test negatif di `content.test.ts`, `HeroSection.test.tsx`, `SelectedWorksSection.test.tsx`, `KelolaPage.test.tsx`, dan `generateCv.test.ts` untuk memastikan pola terlarang, path tidak aman, tautan `/kelola` publik, maupun karakter em dash tidak lolos.

## Alternatives Considered

### Pemeriksaan Manual Saat Review Saja
- Pros: Lebih sedikit kode validasi di skema dan skrip build.
- Cons: Rentan kelolosan saat penyuntingan data JSON atau publikasi lewat `/kelola`.
- Rejected: Kesalahan privasi atau path tidak aman pada situs statis langsung terekspos ke publik.

## Consequences
- Setiap build (`npm run build`), pengujian (`npm test`), dan publikasi via `/kelola` otomatis menolak data yang melanggar batas privasi atau format aset.
- Jika suatu saat portofolio perlu mendukung hosting gambar eksternal (CDN terpisah), `safeProjectThumbnailPath` perlu diperbarui secara eksplisit dengan daftar domain yang diizinkan.

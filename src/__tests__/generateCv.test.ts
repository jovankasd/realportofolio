import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import profileRaw from '../data/profile.json';
import projectsRaw from '../data/projects.json';
import { validateProfile, validateProjects } from '../schemas/content';
import { buildCvPdfBytes } from '../../scripts/generate-cv.mjs';

const profile = validateProfile(profileRaw);
const projects = validateProjects(projectsRaw);
const asciiDecoder = new TextDecoder('ascii');

describe('Privacy-Safe CV PDF Generator', () => {
  it('generates a valid 1-page compact A4 PDF with problem-focused descriptions and no empty certs', async () => {
    const { pdfBytes, extractedTextSummary } = await buildCvPdfBytes({
      profile,
      projects,
      certifications: [],
      layout: 'compact',
    });

    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(asciiDecoder.decode(pdfBytes.slice(0, 5))).toBe('%PDF-');

    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(595);
    expect(Math.round(height)).toBe(842);

    expect(extractedTextSummary).toContain('Jovanka Surya Dilla');
    expect(extractedTextSummary).toContain('+62 8XX-XXXX-XXXX');
    expect(extractedTextSummary).toContain('Tangerang Selatan, Indonesia');
    expect(extractedTextSummary).toContain('SPK Bansos Hibrida');
    expect(extractedTextSummary).toContain('Dealer Pro');
    expect(extractedTextSummary).toContain('Asisten RT 003');
    expect(extractedTextSummary).toContain('Sentimen IndoBERT');
    expect(extractedTextSummary).toContain('Universitas Pamulang');
    expect(extractedTextSummary).toContain('SMA Negeri 10 Tangerang Selatan');
    expect(extractedTextSummary).toContain('Menjawab');

    expect(extractedTextSummary).not.toContain('SERTIFIKASI & KREDENSIAL');
    expect(extractedTextSummary).not.toMatch(/Cikini|Rp\s*0|hemat biaya|wa\.me/i);
  });

  it('generates a valid 2-page detailed A4 PDF with explicit field problem & architecture solution', async () => {
    const { pdfBytes, extractedTextSummary } = await buildCvPdfBytes({
      profile,
      projects,
      certifications: [],
      layout: 'detailed',
    });

    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(2);

    expect(extractedTextSummary).toContain('Masalah Lapangan:');
    expect(extractedTextSummary).toContain('Arsitektur & Solusi:');
    expect(extractedTextSummary).toContain('Seleksi penerima bantuan sosial di RT 003/RW 01');
    expect(extractedTextSummary).toContain('Calon pembeli mobil dan pelanggan bengkel');
    expect(extractedTextSummary).toContain('Pengurus RT membutuhkan pencatatan kas iuran');
    expect(extractedTextSummary).toContain('Analisis manual atas ratusan ulasan teks');
  });

  it('automatically appends the certifications section when at least 1 certificate exists', async () => {
    const { extractedTextSummary } = await buildCvPdfBytes({
      profile,
      projects,
      certifications: [
        {
          id: 'cert-1',
          title: 'Associate Cloud & AI Systems',
          issuer: 'Dicoding',
          issuedAt: '2026',
          credentialId: 'DIC-2026-001',
          verifyUrl: 'https://www.dicoding.com/certificates/001',
          imagePath: '/credentials/cert1.png',
        },
      ],
    });

    expect(extractedTextSummary).toContain('SERTIFIKASI & KREDENSIAL');
    expect(extractedTextSummary).toContain('Associate Cloud & AI Systems');
    expect(extractedTextSummary).toContain('Dicoding');
    expect(extractedTextSummary).toContain('2026');
  });

  it('sanitizes non-WinAnsi characters safely without throwing', async () => {
    const { pdfBytes, extractedTextSummary } = await buildCvPdfBytes({
      profile,
      projects,
      certifications: [
        {
          id: 'cert-winansi',
          title: 'AI → Production',
          issuer: 'Lab',
          issuedAt: '2026',
          imagePath: '/credentials/cert-winansi.png',
        },
      ],
    });

    expect(asciiDecoder.decode(pdfBytes.slice(0, 5))).toBe('%PDF-');
    expect(extractedTextSummary).toContain('AI -> Production');
  });
});

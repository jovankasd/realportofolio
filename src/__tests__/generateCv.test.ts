import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { buildCvPdfBytes } from '../../scripts/generate-cv.mjs';
import profileRaw from '../data/profile.json';
import projectsRaw from '../data/projects.json';
import { validateProfile, validateProjects } from '../schemas/content';

const profile = validateProfile(profileRaw);
const projects = validateProjects(projectsRaw);
const asciiDecoder = new TextDecoder('ascii');

describe('Privacy-Safe CV PDF Generator', () => {
  it('generates a clean 1-page A4 English PDF with problem/solution rows for all 4 projects, education, masked phone, and no empty certs', async () => {
    const { pdfBytes, extractedTextSummary } = await buildCvPdfBytes({
      profile,
      projects,
      certifications: [],
    });

    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(asciiDecoder.decode(pdfBytes.slice(0, 5))).toBe('%PDF-');

    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(595);
    expect(Math.round(height)).toBe(842);

    expect(extractedTextSummary).toContain('Jovanka Surya Dilla');
    expect(extractedTextSummary).toContain('Software & AI Engineer');
    expect(extractedTextSummary).toContain('+62 8XX-XXXX-XXXX');
    expect(extractedTextSummary).toContain('Tangerang Selatan, Indonesia');
    expect(extractedTextSummary).toContain('SPK Bansos Hibrida');
    expect(extractedTextSummary).toContain('Dealer Pro');
    expect(extractedTextSummary).toContain('Asisten RT 003');
    expect(extractedTextSummary).toContain('Sentimen IndoBERT');
    expect(extractedTextSummary).toContain('Universitas Pamulang');
    expect(extractedTextSummary).toContain('SMA Negeri 10 Tangerang Selatan');
    expect(extractedTextSummary).toContain('Problem');
    expect(extractedTextSummary).toContain('Solution');

    expect(extractedTextSummary).not.toContain('CERTIFICATIONS & CREDENTIALS');
    expect(extractedTextSummary).not.toMatch(/Cikini|Rp\s*0|hemat biaya|wa\.me|\u2014/i);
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

    expect(extractedTextSummary).toContain('CERTIFICATIONS & CREDENTIALS');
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

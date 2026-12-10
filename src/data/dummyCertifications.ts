import type { Locale } from '../i18n/translations';
import type { Certification } from '../schemas/content';

export type CertificateCategory = 'engineering' | 'ai' | 'cloud';

export interface DisplayCertification {
  id: string;
  number: string;
  title: string;
  issuer: string;
  issuedAt: string;
  credentialId?: string;
  verifyUrl?: string | null;
  imagePath?: string;
  category: CertificateCategory;
  categoryLabel: string;
  summary: string;
  isSample: boolean;
  plateTheme: 'dark' | 'light';
}

interface SampleCertificateSeed {
  id: string;
  number: string;
  issuedAt: string;
  credentialId: string;
  category: CertificateCategory;
  plateTheme: 'dark' | 'light';
  en: {
    title: string;
    issuer: string;
    categoryLabel: string;
    summary: string;
  };
  idCopy: {
    title: string;
    issuer: string;
    categoryLabel: string;
    summary: string;
  };
}

const SAMPLE_CERTIFICATE_SEEDS: readonly SampleCertificateSeed[] = [
  {
    id: 'sample-fullstack-web',
    number: '01',
    issuedAt: '2026',
    credentialId: 'SAMPLE-WEB-2026-01',
    category: 'engineering',
    plateTheme: 'dark',
    en: {
      title: 'Full-Stack Web Systems Architecture',
      issuer: 'Sample Issuer · Web Engineering',
      categoryLabel: 'Engineering',
      summary:
        'Sample placeholder entry illustrating how REST APIs, relational schemas, and React frontend architecture certificates appear once published.',
    },
    idCopy: {
      title: 'Arsitektur Sistem Web Full-Stack',
      issuer: 'Penerbit Contoh · Rekayasa Web',
      categoryLabel: 'Rekayasa Web',
      summary:
        'Entri contoh (dummy) yang memperlihatkan tata letak sertifikat arsitektur API REST, skema relasional, dan antarmuka React.',
    },
  },
  {
    id: 'sample-applied-ai',
    number: '02',
    issuedAt: '2026',
    credentialId: 'SAMPLE-AI-2026-02',
    category: 'ai',
    plateTheme: 'light',
    en: {
      title: 'Applied Machine Learning & NLP Foundations',
      issuer: 'Sample Issuer · Applied AI Track',
      categoryLabel: 'Applied AI',
      summary:
        'Sample placeholder entry illustrating model inference pipelines, privacy-safe payload handling, and Indonesian NLP coursework credentials.',
    },
    idCopy: {
      title: 'Dasar Machine Learning & NLP Terapan',
      issuer: 'Penerbit Contoh · Jalur AI Terapan',
      categoryLabel: 'AI Terapan',
      summary:
        'Entri contoh (dummy) yang memperlihatkan tata letak sertifikat alur inferensi model, privasi payload, dan pengolahan teks Indonesia.',
    },
  },
  {
    id: 'sample-cloud-testing',
    number: '03',
    issuedAt: '2025',
    credentialId: 'SAMPLE-QA-2025-03',
    category: 'cloud',
    plateTheme: 'dark',
    en: {
      title: 'Automated Testing & Production Deployment',
      issuer: 'Sample Issuer · Cloud & QA',
      categoryLabel: 'Cloud & QA',
      summary:
        'Sample placeholder entry illustrating CI workflows, automated verification suites (Vitest, Pytest, Pest), and static edge deployments.',
    },
    idCopy: {
      title: 'Pengujian Otomatis & Deployment Produksi',
      issuer: 'Penerbit Contoh · Cloud & QA',
      categoryLabel: 'Cloud & QA',
      summary:
        'Entri contoh (dummy) yang memperlihatkan tata letak sertifikat alur CI, pengujian otomatis (Vitest, Pytest, Pest), dan deployment produksi.',
    },
  },
];

export const DUMMY_CERTIFICATIONS_COUNT = SAMPLE_CERTIFICATE_SEEDS.length;

function inferCategory(cert: Certification): CertificateCategory {
  const haystack = `${cert.title} ${cert.issuer}`.toLowerCase();
  if (/(ai|ml|machine learning|nlp|data|pytorch|gemini|deep learning)/i.test(haystack)) {
    return 'ai';
  }
  if (/(cloud|aws|gcp|azure|devops|docker|kubernetes|qa|testing|security)/i.test(haystack)) {
    return 'cloud';
  }
  return 'engineering';
}

function getCategoryLabel(category: CertificateCategory, locale: Locale): string {
  if (locale === 'id') {
    if (category === 'ai') return 'AI Terapan';
    if (category === 'cloud') return 'Cloud & QA';
    return 'Rekayasa Web';
  }
  if (category === 'ai') return 'Applied AI';
  if (category === 'cloud') return 'Cloud & QA';
  return 'Engineering';
}

export function resolveDisplayCertifications(
  realCertifications: readonly Certification[],
  locale: Locale,
): { items: DisplayCertification[]; isSampleMode: boolean } {
  if (realCertifications.length > 0) {
    return {
      isSampleMode: false,
      items: realCertifications.map((cert, index) => {
        const category = inferCategory(cert);
        return {
          id: cert.id,
          number: String(index + 1).padStart(2, '0'),
          title: cert.title,
          issuer: cert.issuer,
          issuedAt: cert.issuedAt,
          credentialId: cert.credentialId,
          verifyUrl: cert.verifyUrl,
          imagePath: cert.imagePath,
          category,
          categoryLabel: getCategoryLabel(category, locale),
          summary:
            locale === 'id'
              ? `Kredensial terverifikasi dari ${cert.issuer} (${cert.issuedAt}).`
              : `Verified credential issued by ${cert.issuer} (${cert.issuedAt}).`,
          isSample: false,
          plateTheme: index % 2 === 0 ? 'dark' : 'light',
        };
      }),
    };
  }

  return {
    isSampleMode: true,
    items: SAMPLE_CERTIFICATE_SEEDS.map((seed) => {
      const copy = locale === 'id' ? seed.idCopy : seed.en;
      return {
        id: seed.id,
        number: seed.number,
        title: copy.title,
        issuer: copy.issuer,
        issuedAt: seed.issuedAt,
        credentialId: seed.credentialId,
        verifyUrl: null,
        category: seed.category,
        categoryLabel: copy.categoryLabel,
        summary: copy.summary,
        isSample: true,
        plateTheme: seed.plateTheme,
      };
    }),
  };
}

import type { Certification, ProfileData, Project } from '../src/schemas/content';

export function buildCvPdfBytes(input: {
  profile: ProfileData;
  projects: Project[];
  certifications?: Certification[];
  layout?: 'compact' | 'detailed';
}): Promise<{ pdfBytes: Uint8Array; extractedTextSummary: string }>;

import { z } from 'zod';
import certificationsRaw from '../data/certifications.json';
import profileRaw from '../data/profile.json';
import projectsRaw from '../data/projects.json';
import { isSafeHttpsUrl } from '../services/githubCms';

const FORBIDDEN_COPY_PATTERNS = [
  /Cikini/i,
  /Rp\s*0/i,
  /hemat biaya/i,
  /wa\.me/i,
  /(?:\+62|62|0)[\s-]*8\d[\d\s-]{7,13}/,
];

function containsForbiddenCopy(value: unknown): boolean {
  if (typeof value === 'string') {
    return FORBIDDEN_COPY_PATTERNS.some((pattern) => pattern.test(value));
  }
  if (Array.isArray(value)) {
    return value.some(containsForbiddenCopy);
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).some(containsForbiddenCopy);
  }
  return false;
}

const nonEmptyString = z.string().trim().min(1);

const safeHttpsUrl = z
  .string()
  .trim()
  .url('URL tidak valid')
  .refine(isSafeHttpsUrl, 'URL wajib menggunakan protokol https://');

const safePublicPath = z
  .string()
  .trim()
  .refine(
    (p) => !p.includes('..') && /^\/(?!\/)[A-Za-z0-9/_.-]+$/.test(p),
    'Path aset publik wajib diawali "/" tanpa ".."',
  );

const safeProjectThumbnailPath = z
  .string()
  .trim()
  .refine(
    (path) =>
      !path.includes('..') &&
      /^\/images\/(?:[a-zA-Z0-9_-][a-zA-Z0-9._-]*\/)*[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i.test(
        path,
      ),
    'thumbnailPath wajib berupa path lokal di /images/ (contoh: /images/projects/nama.webp) berekstensi .png, .jpg, .jpeg, atau .webp tanpa ".."',
  );

export const ArchitectureNodeSchema = z.object({
  step: nonEmptyString,
  title: nonEmptyString,
  subtitle: nonEmptyString,
  tone: z.enum(['dark', 'accent', 'slate']).optional(),
});

export type ArchitectureNode = z.infer<typeof ArchitectureNodeSchema>;

export const ProjectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug harus lowercase kebab-case'),
    number: z.string().trim().regex(/^\d{2}$/, 'Nomor proyek harus 2 digit'),
    title: nonEmptyString,
    subtitle: nonEmptyString,
    category: nonEmptyString,
    roleHighlight: nonEmptyString,
    roleProof: nonEmptyString.optional(),
    summary: nonEmptyString,
    problem: nonEmptyString,
    solution: nonEmptyString,
    roleAndStack: nonEmptyString,
    accessAndDemo: nonEmptyString,
    stack: z.array(nonEmptyString).min(1),
    isFeatured: z.boolean(),
    isPrivate: z.boolean(),
    repoUrl: safeHttpsUrl.nullable(),
    demoNote: nonEmptyString,
    thumbnailPath: safeProjectThumbnailPath.optional(),
    cardTheme: z.enum(['carbon', 'white', 'graphite', 'mist']),
    accentColor: z.enum(['indigo', 'emerald']),
    architectureNodes: z.array(ArchitectureNodeSchema).min(2).max(5),
  })
  .superRefine((project, ctx) => {
    if (project.isPrivate && project.repoUrl !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['repoUrl'],
        message: 'Proyek privat wajib memiliki repoUrl bernilai null',
      });
    }
    if (!project.isPrivate && project.repoUrl === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['repoUrl'],
        message: 'Proyek publik wajib memiliki URL repositori GitHub',
      });
    }
    if (containsForbiddenCopy(project)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Konten proyek mengandung frasa atau data privasi terlarang',
      });
    }
  });

export type Project = z.infer<typeof ProjectSchema>;

export const ProjectsArraySchema = z
  .array(ProjectSchema)
  .refine((items) => new Set(items.map((item) => item.slug)).size === items.length, {
    message: 'Slug proyek tidak boleh duplikat',
  });

export const CertificationSchema = z
  .object({
    id: nonEmptyString,
    title: nonEmptyString,
    issuer: nonEmptyString,
    issuedAt: nonEmptyString,
    credentialId: nonEmptyString.optional(),
    verifyUrl: safeHttpsUrl.nullable().optional(),
    imagePath: z
      .string()
      .trim()
      .refine(
        (path) =>
          !path.includes('..') &&
          /^\/credentials\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i.test(path),
        'imagePath wajib berada di /credentials/ dan berekstensi .png, .jpg, .jpeg, atau .webp',
      ),
  })
  .superRefine((cert, ctx) => {
    if (containsForbiddenCopy(cert)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Konten sertifikasi mengandung frasa atau data privasi terlarang',
      });
    }
  });

export type Certification = z.infer<typeof CertificationSchema>;

export const CertificationsArraySchema = z
  .array(CertificationSchema)
  .refine((items) => new Set(items.map((item) => item.id)).size === items.length, {
    message: 'ID sertifikasi tidak boleh duplikat',
  });

export const AiProcessStepSchema = z.object({
  step: nonEmptyString,
  role: nonEmptyString,
  title: nonEmptyString,
  description: nonEmptyString,
  input: nonEmptyString,
  guardrail: nonEmptyString,
  output: nonEmptyString,
});

export type AiProcessStep = z.infer<typeof AiProcessStepSchema>;

export const ProfileSchema = z
  .object({
    identity: z.object({
      fullName: nonEmptyString,
      shortBrand: nonEmptyString,
      monogram: nonEmptyString,
      roleTag: nonEmptyString,
      heroEyebrow: nonEmptyString,
      locationYearTag: nonEmptyString,
      heroBio: nonEmptyString,
      portraitPath: safePublicPath,
      cvPath: safePublicPath,
    }),
    contact: z.object({
      email: z.string().trim().email(),
      githubUrl: safeHttpsUrl,
      githubHandle: nonEmptyString,
      phoneDisplay: z.literal('+62 8XX-XXXX-XXXX'),
      phoneNote: nonEmptyString,
      location: z.literal('Tangerang Selatan, Indonesia'),
    }),
    heroMetrics: z
      .array(
        z.object({
          value: nonEmptyString,
          label: nonEmptyString,
        }),
      )
      .length(3),
    orbitCards: z
      .array(
        z.object({
          step: nonEmptyString,
          title: nonEmptyString,
          description: nonEmptyString,
        }),
      )
      .length(4),
    education: z
      .array(
        z.object({
          institution: nonEmptyString,
          period: nonEmptyString,
          degree: nonEmptyString,
          highlight: nonEmptyString,
          details: nonEmptyString,
        }),
      )
      .min(1),
    skillTags: z.array(nonEmptyString).min(1),
    skillGroups: z
      .array(
        z.object({
          category: nonEmptyString,
          items: z.array(nonEmptyString).min(1),
        }),
      )
      .min(1),
    autoCertNote: z.object({
      label: nonEmptyString,
      description: nonEmptyString,
    }),
    demoReadiness: z.object({
      label: nonEmptyString,
      description: nonEmptyString,
    }),
    aiProcessSteps: z.array(AiProcessStepSchema).length(4),
    principleQuote: z.object({
      text: nonEmptyString,
      author: nonEmptyString,
      caption: nonEmptyString,
    }),
    codeProofs: z
      .array(
        z.object({
          label: nonEmptyString,
          filePath: nonEmptyString,
          code: nonEmptyString,
        }),
      )
      .length(2),
  })
  .superRefine((profile, ctx) => {
    if (containsForbiddenCopy(profile)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Profil mengandung frasa atau data privasi terlarang',
      });
    }
  });

export type ProfileData = z.infer<typeof ProfileSchema>;

export function validateProjects(data: unknown): Project[] {
  return ProjectsArraySchema.parse(data);
}

export function validateCertifications(data: unknown): Certification[] {
  return CertificationsArraySchema.parse(data);
}

export function validateProfile(data: unknown): ProfileData {
  return ProfileSchema.parse(data);
}

export const profileData = validateProfile(profileRaw);
export const projectsData = validateProjects(projectsRaw);
export const certificationsData = validateCertifications(certificationsRaw);

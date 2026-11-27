import { describe, expect, it } from 'vitest';
import projectsRaw from '../../data/projects.json';
import certificationsRaw from '../../data/certifications.json';
import profileRaw from '../../data/profile.json';
import { validateCertifications, validateProfile, validateProjects } from '../content';

describe('Content Schemas & Source Truth Guardrails', () => {
  it('validates the 4 real GitHub projects with 2-5 architecture nodes and solo developer role', () => {
    const projects = validateProjects(projectsRaw);
    expect(projects).toHaveLength(4);
    expect(projects.map((p) => p.slug)).toEqual([
      'spk-bansos-jurangmangu-barat',
      'projek-auto-company',
      'asisten-rt-003',
      'sentiment-analysis-web',
    ]);
    expect(projects[0].architectureNodes).toHaveLength(4);
    for (const p of projects) {
      expect(p.roleHighlight).toBe('PERAN · SOLO DEVELOPER');
      expect(p.architectureNodes.length).toBeLessThanOrEqual(5);
      expect(p.architectureNodes.length).toBeGreaterThanOrEqual(3);
      expect(p.thumbnailPath).toBeUndefined();
      expect(
        p.isPrivate
          ? p.repoUrl === null
          : Boolean(p.repoUrl?.startsWith('https://github.com/jovankasd/')),
      ).toBe(true);
    }
  });

  it('validates optional project thumbnailPath and rejects unsafe traversal, protocols, or non-raster formats', () => {
    const sample = validateProjects(projectsRaw)[0];

    for (const validPath of [
      '/images/projects/spk-bansos.webp',
      '/images/projects/dealer_pro.01.png',
      '/images/sentimen.JPG',
      '/images/projects/sub/cover.jpeg',
    ]) {
      const parsed = validateProjects([{ ...sample, thumbnailPath: validPath }]);
      expect(parsed[0].thumbnailPath).toBe(validPath);
    }

    for (const badPath of [
      '/images/projects/../FotoSaya_cutout.png',
      '/images\\projects\\a.png',
      'https://example.com/a.png',
      'javascript:alert(1)',
      'data:image/png;base64,abc',
      '//evil.com/images/a.png',
      '/credentials/a.png',
      'images/projects/a.png',
      '/images/projects/xss.svg',
      '/images/projects/a.png?v=1',
      '/images//a.png',
      '/images/.hidden.png',
      '',
      '   ',
      '/images/projects/cikini.png',
    ]) {
      expect(() => validateProjects([{ ...sample, thumbnailPath: badPath }])).toThrow();
    }

    expect(() =>
      validateProjects([{ ...sample, thumbnailPath: null as unknown as string }]),
    ).toThrow();
  });

  it('rejects inconsistent repo visibility, invalid architecture node counts, and duplicate slugs', () => {
    const sample = validateProjects(projectsRaw)[0];
    const publicSample = validateProjects(projectsRaw)[1];

    expect(() =>
      validateProjects([{ ...sample, isPrivate: true, repoUrl: 'https://github.com/jovankasd/private' }]),
    ).toThrow();

    expect(() =>
      validateProjects([{ ...publicSample, isPrivate: false, repoUrl: null }]),
    ).toThrow();

    expect(() =>
      validateProjects([{ ...sample, architectureNodes: sample.architectureNodes.slice(0, 1) }]),
    ).toThrow();

    expect(() =>
      validateProjects([
        {
          ...sample,
          architectureNodes: [
            ...sample.architectureNodes,
            { step: '05', title: 'Node 5', subtitle: 'Sub 5' },
            { step: '06', title: 'Node 6', subtitle: 'Sub 6' },
          ],
        },
      ]),
    ).toThrow();

    expect(() => validateProjects([sample, { ...sample, number: '02' }])).toThrow();
    expect(() =>
      validateProjects([{ ...publicSample, repoUrl: 'javascript:alert(1)' }]),
    ).toThrow(/https/i);
  });

  it('starts with an empty certifications array and enforces strict imagePath, https URL, and unique ID validation', () => {
    const certs = validateCertifications(certificationsRaw);
    expect(certs).toEqual([]);

    expect(
      validateCertifications([
        {
          id: 'cert-1',
          title: 'Associate Cloud & AI Systems',
          issuer: 'Dicoding',
          issuedAt: '2026',
          imagePath: '/credentials/cert-ai.png',
        },
      ]),
    ).toHaveLength(1);

    expect(() =>
      validateCertifications([
        { id: 'c1', title: 'Cert 1', issuer: 'Org', issuedAt: '2026', imagePath: '/credentials/a.png' },
        { id: 'c1', title: 'Cert 2', issuer: 'Org', issuedAt: '2026', imagePath: '/credentials/b.png' },
      ]),
    ).toThrow(/duplikat/i);

    expect(() =>
      validateCertifications([
        {
          id: 'c1',
          title: 'Cert',
          issuer: 'Org',
          issuedAt: '2026',
          verifyUrl: 'javascript:alert(1)',
          imagePath: '/credentials/a.png',
        },
      ]),
    ).toThrow(/https/i);

    for (const badPath of [
      '/credentials/file.exe',
      '/images/cert.png',
      '/credentials/../cert.png',
    ]) {
      expect(() =>
        validateCertifications([
          { id: 'c1', title: 'Cert', issuer: 'Org', issuedAt: '2026', imagePath: badPath },
        ]),
      ).toThrow();
    }
  });

  it('validates factual profile structure and enforces privacy & copy guardrails', () => {
    const profile = validateProfile(profileRaw);
    expect(profile.contact.phoneDisplay).toBe('+62 8XX-XXXX-XXXX');
    expect(profile.contact.location).toBe('Tangerang Selatan, Indonesia');

    expect(profile.heroMetrics).toEqual([
      { value: '04', label: 'PROYEK NYATA GITHUB' },
      { value: 'STATIC', label: 'ARSITEKTUR CEPAT' },
      { value: 'S1 TI', label: 'UNPAM · 2023–SKRG' },
    ]);
    expect(profile.orbitCards).toHaveLength(4);
    expect(profile.orbitCards[2].description).toBe('Web cepat, responsif & mudah dikelola');
    expect(profile.orbitCards[2].description).not.toMatch(/React|Three\.js|\/kelola/i);

    expect(profile.aiProcessSteps).toHaveLength(4);
    for (const step of profile.aiProcessSteps) {
      expect(step.input.trim().length).toBeGreaterThan(0);
      expect(step.guardrail.trim().length).toBeGreaterThan(0);
      expect(step.output.trim().length).toBeGreaterThan(0);
      expect(`${step.input} ${step.guardrail} ${step.output}`).not.toMatch(
        /Decimal\(|BaseModel|saw_engine\.py|xai_service\.py|\/kelola/i,
      );
    }

    expect(() =>
      validateProfile({
        ...profile,
        aiProcessSteps: [
          { ...profile.aiProcessSteps[0], guardrail: '   ' },
          ...profile.aiProcessSteps.slice(1),
        ],
      }),
    ).toThrow();
    expect(profile.education.map((e) => e.institution)).toEqual([
      'Universitas Pamulang',
      'SMA Negeri 10 Tangerang Selatan',
    ]);
    expect(profile.codeProofs).toHaveLength(2);
    expect(profile.codeProofs[0].filePath).toContain('saw_engine.py');
    expect(profile.codeProofs[0].code).toContain('PRECISION = Decimal("0.0001")');
    expect(profile.codeProofs[1].filePath).toContain('xai_service.py');
    expect(profile.codeProofs[1].code).toContain('class XaiNarrative(BaseModel):');

    expect(() =>
      validateProfile({
        ...profile,
        contact: { ...profile.contact, phoneDisplay: '+62 812-3456-7890' },
      }),
    ).toThrow();

    expect(() =>
      validateProfile({
        ...profile,
        contact: { ...profile.contact, location: 'JL. Cikini Dalam' },
      }),
    ).toThrow();

    expect(() =>
      validateProfile({
        ...profile,
        principleQuote: { ...profile.principleQuote, text: 'Solusi hemat biaya Rp 0' },
      }),
    ).toThrow();

    const serialized = JSON.stringify({ profileRaw, projectsRaw });
    expect(serialized).not.toMatch(/Cikini/i);
    expect(serialized).not.toMatch(/Rp\s*0/i);
    expect(serialized).not.toMatch(/hemat biaya/i);
    expect(serialized).not.toMatch(/wa\.me/i);
    expect(serialized).not.toMatch(/\u2014/);
  });
});

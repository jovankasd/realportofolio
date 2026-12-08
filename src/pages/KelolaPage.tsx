import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectVisualPreview } from '../components/ProjectVisualPreview';
import {
  type Certification,
  CertificationsArraySchema,
  certificationsData,
  type Project,
  ProjectsArraySchema,
  projectsData,
} from '../schemas/content';
import {
  clearStoredPat,
  getStoredPat,
  GitHubCmsClient,
  isSafeHttpsUrl,
  readFileAsBase64,
  saveStoredPat,
  validateCertificateImageFile,
  validateProjectThumbnailFile,
} from '../services/githubCms';

type ActiveTab = 'projects' | 'certifications';

type ProjectDraft = Omit<Project, 'stack' | 'repoUrl' | 'roleProof' | 'thumbnailPath' | 'year'> & {
  year: string;
  stackText: string;
  repoUrl: string;
  roleProof: string;
  thumbnailPath: string;
};

type CertDraft = Omit<Certification, 'credentialId' | 'verifyUrl'> & {
  credentialId: string;
  verifyUrl: string;
};

function createEmptyProjectDraft(nextCount: number): ProjectDraft {
  return {
    slug: '',
    number: String(nextCount).padStart(2, '0'),
    year: '2026',
    title: '',
    subtitle: '',
    category: '',
    roleHighlight: 'Solo Developer',
    roleProof: '',
    summary: '',
    problem: '',
    solution: '',
    roleAndStack: '',
    accessAndDemo: '',
    stackText: '',
    isFeatured: true,
    isPrivate: true,
    repoUrl: '',
    demoNote: 'Private · Local Demo',
    thumbnailPath: '',
    cardTheme: 'carbon',
    accentColor: 'indigo',
    architectureNodes: [
      { step: '01', title: '', subtitle: '', tone: 'dark' },
      { step: '02', title: '', subtitle: '', tone: 'accent' },
      { step: '03', title: '', subtitle: '', tone: 'slate' },
    ],
  };
}

function projectToDraft(project: Project): ProjectDraft {
  return {
    slug: project.slug,
    number: project.number,
    year: project.year ?? '2026',
    title: project.title,
    subtitle: project.subtitle,
    category: project.category,
    roleHighlight: project.roleHighlight,
    roleProof: project.roleProof ?? '',
    summary: project.summary,
    problem: project.problem,
    solution: project.solution,
    roleAndStack: project.roleAndStack,
    accessAndDemo: project.accessAndDemo,
    stackText: project.stack.join(', '),
    isFeatured: project.isFeatured,
    isPrivate: project.isPrivate,
    repoUrl: project.repoUrl ?? '',
    demoNote: project.demoNote,
    thumbnailPath: project.thumbnailPath ?? '',
    cardTheme: project.cardTheme,
    accentColor: project.accentColor,
    architectureNodes: project.architectureNodes.map((node) => ({ ...node })),
  };
}

function createEmptyCertDraft(): CertDraft {
  return {
    id: '',
    title: '',
    issuer: '',
    issuedAt: '2026',
    credentialId: '',
    verifyUrl: '',
    imagePath: '',
  };
}

function certToDraft(cert: Certification): CertDraft {
  return {
    id: cert.id,
    title: cert.title,
    issuer: cert.issuer,
    issuedAt: cert.issuedAt,
    credentialId: cert.credentialId ?? '',
    verifyUrl: cert.verifyUrl ?? '',
    imagePath: cert.imagePath,
  };
}

function createObjectPreviewUrl(file: File): string | null {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    return URL.createObjectURL(file);
  }
  return null;
}

function revokeObjectPreviewUrl(url: string | null | undefined) {
  if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}

export function KelolaPage() {
  const [owner, setOwner] = useState('jovankasd');
  const [repo, setRepo] = useState('realportofolio');
  const [branch, setBranch] = useState('main');
  const [tokenInput, setTokenInput] = useState(() => getStoredPat() ?? '');
  const [showToken, setShowToken] = useState(false);
  const [activeToken, setActiveToken] = useState<string | null>(() => getStoredPat());
  const [connectedUser, setConnectedUser] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('projects');
  const [projects, setProjects] = useState<Project[]>(() => projectsData);
  const [projectsSha, setProjectsSha] = useState<string | undefined>(undefined);
  const [certifications, setCertifications] = useState<Certification[]>(() => certificationsData);
  const [certificationsSha, setCertificationsSha] = useState<string | undefined>(undefined);

  const [editingProjectSlug, setEditingProjectSlug] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState<ProjectDraft>(() =>
    createEmptyProjectDraft(projectsData.length + 1),
  );
  const [projectThumbUpload, setProjectThumbUpload] = useState<{
    file: File;
    previewUrl: string | null;
  } | null>(null);
  const projectThumbInputRef = useRef<HTMLInputElement | null>(null);

  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certDraft, setCertDraft] = useState<CertDraft>(() => createEmptyCertDraft());
  const [certUpload, setCertUpload] = useState<{
    file: File;
    safeFileName: string;
    previewUrl: string | null;
  } | null>(null);
  const certFileInputRef = useRef<HTMLInputElement | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearPendingProjectThumb = useCallback(() => {
    setProjectThumbUpload(null);
    if (projectThumbInputRef.current) {
      projectThumbInputRef.current.value = '';
    }
  }, []);

  const clearPendingCertUpload = useCallback(() => {
    setCertUpload(null);
    if (certFileInputRef.current) {
      certFileInputRef.current.value = '';
    }
  }, []);

  useEffect(() => {
    const previewUrl = projectThumbUpload?.previewUrl;
    return () => revokeObjectPreviewUrl(previewUrl);
  }, [projectThumbUpload?.previewUrl]);

  useEffect(() => {
    const previewUrl = certUpload?.previewUrl;
    return () => revokeObjectPreviewUrl(previewUrl);
  }, [certUpload?.previewUrl]);

  // Enforce noindex, nofollow on /kelola while mounted
  useEffect(() => {
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousContent = existing?.getAttribute('content') ?? null;
    const meta = existing ?? document.createElement('meta');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, nofollow');
    if (!existing) {
      document.head.appendChild(meta);
    }

    return () => {
      if (existing) {
        if (previousContent !== null) {
          existing.setAttribute('content', previousContent);
        } else {
          existing.removeAttribute('content');
        }
      } else {
        meta.remove();
      }
    };
  }, []);

  const createClient = useCallback(
    (token: string) =>
      new GitHubCmsClient({
        token,
        owner,
        repo,
        branch,
      }),
    [owner, repo, branch],
  );

  const syncRemoteData = useCallback(async (client: GitHubCmsClient) => {
    const [remoteProjects, remoteCerts] = await Promise.all([
      client.getJsonFile('src/data/projects.json'),
      client.getJsonFile('src/data/certifications.json'),
    ]);

    if (remoteProjects) {
      const parsedProjects = ProjectsArraySchema.safeParse(remoteProjects.data);
      if (!parsedProjects.success) {
        throw new Error('Remote src/data/projects.json failed Zod schema validation.');
      }
      setProjects(parsedProjects.data);
      setProjectsSha(remoteProjects.sha);
      setProjectDraft((prev) =>
        prev.slug ? prev : createEmptyProjectDraft(parsedProjects.data.length + 1),
      );
    }

    if (remoteCerts) {
      const parsedCerts = CertificationsArraySchema.safeParse(remoteCerts.data);
      if (!parsedCerts.success) {
        throw new Error('Remote src/data/certifications.json failed Zod schema validation.');
      }
      setCertifications(parsedCerts.data);
      setCertificationsSha(remoteCerts.sha);
    }
  }, []);

  useEffect(() => {
    if (!activeToken || connectedUser) return;
    syncRemoteData(createClient(activeToken)).catch(() => {
      // Keep bundled fallback when offline or unmocked on initial session restore.
    });
  }, [activeToken, connectedUser, createClient, syncRemoteData]);

  const runBusy = async (task: () => Promise<void>, fallbackError: string) => {
    setIsBusy(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await task();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : fallbackError);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConnect = async (event: FormEvent) => {
    event.preventDefault();
    await runBusy(async () => {
      const client = createClient(tokenInput);
      const info = await client.verifyConnection();
      await syncRemoteData(client);
      saveStoredPat(tokenInput);
      setActiveToken(tokenInput.trim());
      setConnectedUser(info.login);
      setSuccessMessage(`Connected to ${info.repoFullName} as @${info.login}.`);
    }, 'Failed to verify GitHub token.');
  };

  const handleManualSync = async () => {
    if (!activeToken) return;
    await runBusy(async () => {
      await syncRemoteData(createClient(activeToken));
      setSuccessMessage('Synced latest JSON data from GitHub.');
    }, 'Failed to sync latest data from GitHub.');
  };

  const handleLogout = () => {
    clearStoredPat();
    setActiveToken(null);
    setTokenInput('');
    setShowToken(false);
    setConnectedUser(null);
    setProjectsSha(undefined);
    setCertificationsSha(undefined);
    clearPendingProjectThumb();
    clearPendingCertUpload();
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const pendingProjectThumbFileName = projectThumbUpload
    ? validateProjectThumbnailFile(
        {
          name: projectThumbUpload.file.name,
          type: projectThumbUpload.file.type,
          size: projectThumbUpload.file.size,
        },
        projectDraft.slug.trim(),
      ).safeFileName
    : null;

  const handleProjectThumbFileChange = (file: File | null) => {
    setErrorMessage(null);
    if (!file) return;

    try {
      validateProjectThumbnailFile(
        { name: file.name, type: file.type, size: file.size },
        projectDraft.slug.trim(),
      );
      setProjectThumbUpload({ file, previewUrl: createObjectPreviewUrl(file) });
    } catch (error) {
      clearPendingProjectThumb();
      setErrorMessage(error instanceof Error ? error.message : 'Invalid project image file.');
    }
  };

  const commitProjects = async (
    nextProjects: Project[],
    commitMessage: string,
    thumbnailUpload?: { file: File; safeFileName: string } | null,
  ) => {
    if (!activeToken) return;
    await runBusy(async () => {
      const client = createClient(activeToken);
      if (thumbnailUpload) {
        const base64 = await readFileAsBase64(thumbnailUpload.file);
        await client.uploadProjectThumbnail(thumbnailUpload.safeFileName, base64);
      }
      const result = await client.commitJsonFile(
        'src/data/projects.json',
        nextProjects,
        commitMessage,
        projectsSha,
      );
      setProjects(nextProjects);
      setProjectsSha(result.sha);
      setEditingProjectSlug(null);
      setProjectDraft(createEmptyProjectDraft(nextProjects.length + 1));
      clearPendingProjectThumb();
      setSuccessMessage('Published src/data/projects.json to GitHub.');
    }, 'Failed to publish projects.');
  };

  const handleProjectSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedRepo = projectDraft.repoUrl.trim();
    const resolvedThumbnail = pendingProjectThumbFileName
      ? `/images/projects/${pendingProjectThumbFileName}`
      : projectDraft.thumbnailPath.trim();
    const trimmedYear = projectDraft.year.trim();

    if (!projectDraft.isPrivate && (!trimmedRepo || !isSafeHttpsUrl(trimmedRepo))) {
      setErrorMessage('Validation failed: Public repository URL must start with https://.');
      return;
    }

    const candidate: Project = {
      slug: projectDraft.slug.trim(),
      number: projectDraft.number.trim(),
      ...(trimmedYear ? { year: trimmedYear } : {}),
      title: projectDraft.title.trim(),
      subtitle: projectDraft.subtitle.trim(),
      category: projectDraft.category.trim(),
      roleHighlight: projectDraft.roleHighlight.trim(),
      ...(projectDraft.roleProof.trim() ? { roleProof: projectDraft.roleProof.trim() } : {}),
      summary: projectDraft.summary.trim(),
      problem: projectDraft.problem.trim(),
      solution: projectDraft.solution.trim(),
      roleAndStack: projectDraft.roleAndStack.trim(),
      accessAndDemo: projectDraft.accessAndDemo.trim(),
      stack: projectDraft.stackText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      isFeatured: projectDraft.isFeatured,
      isPrivate: projectDraft.isPrivate,
      repoUrl: projectDraft.isPrivate ? null : trimmedRepo,
      demoNote: projectDraft.demoNote.trim(),
      ...(resolvedThumbnail ? { thumbnailPath: resolvedThumbnail } : {}),
      cardTheme: projectDraft.cardTheme,
      accentColor: projectDraft.accentColor,
      architectureNodes: projectDraft.architectureNodes.map((node, index) => ({
        step: node.step.trim() || String(index + 1).padStart(2, '0'),
        title: node.title.trim(),
        subtitle: node.subtitle.trim(),
        tone: node.tone ?? 'dark',
      })),
    };

    const nextProjects = editingProjectSlug
      ? projects.map((item) => (item.slug === editingProjectSlug ? candidate : item))
      : [...projects, candidate];

    const parsed = ProjectsArraySchema.safeParse(nextProjects);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const fieldPrefix = firstIssue?.path.length ? ` (${firstIssue.path.join('.')})` : '';
      setErrorMessage(
        `Project validation failed${fieldPrefix}: ${firstIssue?.message ?? 'Check all required fields.'}`,
      );
      return;
    }

    await commitProjects(
      parsed.data,
      editingProjectSlug
        ? `feat(kelola): update project ${candidate.slug}`
        : `feat(kelola): add project ${candidate.slug}`,
      projectThumbUpload && pendingProjectThumbFileName
        ? { file: projectThumbUpload.file, safeFileName: pendingProjectThumbFileName }
        : null,
    );
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const renumbered = reordered.map((item, idx) => ({
      ...item,
      number: String(idx + 1).padStart(2, '0'),
    }));
    await commitProjects(renumbered, 'chore(kelola): reorder projects');
  };

  const handleDeleteProject = async (slug: string) => {
    const remaining = projects
      .filter((item) => item.slug !== slug)
      .map((item, idx) => ({ ...item, number: String(idx + 1).padStart(2, '0') }));
    await commitProjects(remaining, `chore(kelola): remove project ${slug}`);
  };

  const handleCertFileChange = (file: File | null) => {
    setErrorMessage(null);
    if (!file) {
      clearPendingCertUpload();
      return;
    }

    try {
      const { safeFileName } = validateCertificateImageFile({
        name: file.name,
        type: file.type,
        size: file.size,
      });
      setCertUpload({ file, safeFileName, previewUrl: createObjectPreviewUrl(file) });
    } catch (error) {
      clearPendingCertUpload();
      setErrorMessage(error instanceof Error ? error.message : 'Invalid certificate image file.');
    }
  };

  const handleCertSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeToken) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedVerifyUrl = certDraft.verifyUrl.trim();
    if (trimmedVerifyUrl && !isSafeHttpsUrl(trimmedVerifyUrl)) {
      setErrorMessage('Validation failed: Verification URL must use https://.');
      return;
    }

    if (!certUpload && !certDraft.imagePath.trim()) {
      setErrorMessage('Validation failed: Upload a certificate image (PNG, JPG, or WebP).');
      return;
    }

    const baseId =
      certDraft.id.trim() ||
      `cert-${certDraft.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${certDraft.issuedAt.trim() || '2026'}`;

    const existingIds = new Set(
      certifications.filter((item) => item.id !== editingCertId).map((item) => item.id),
    );
    let generatedId = baseId;
    let suffix = 2;
    while (existingIds.has(generatedId)) {
      generatedId = `${baseId}-${suffix}`;
      suffix += 1;
    }

    const expectedImagePath = certUpload
      ? `/credentials/${certUpload.safeFileName}`
      : certDraft.imagePath.trim();

    const candidate: Certification = {
      id: generatedId,
      title: certDraft.title.trim(),
      issuer: certDraft.issuer.trim(),
      issuedAt: certDraft.issuedAt.trim(),
      ...(certDraft.credentialId.trim() ? { credentialId: certDraft.credentialId.trim() } : {}),
      ...(trimmedVerifyUrl ? { verifyUrl: trimmedVerifyUrl } : {}),
      imagePath: expectedImagePath,
    };

    const nextCerts = editingCertId
      ? certifications.map((item) => (item.id === editingCertId ? candidate : item))
      : [...certifications, candidate];

    const parsed = CertificationsArraySchema.safeParse(nextCerts);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const fieldPrefix = firstIssue?.path.length ? ` (${firstIssue.path.join('.')})` : '';
      setErrorMessage(
        `Certification validation failed${fieldPrefix}: ${firstIssue?.message ?? 'Check all required fields.'}`,
      );
      return;
    }

    await runBusy(async () => {
      const client = createClient(activeToken);

      if (certUpload) {
        const base64 = await readFileAsBase64(certUpload.file);
        await client.uploadCertificateImage(certUpload.safeFileName, base64);
      }

      const result = await client.commitJsonFile(
        'src/data/certifications.json',
        parsed.data,
        editingCertId
          ? `feat(kelola): update certification ${candidate.id}`
          : `feat(kelola): add certification ${candidate.id}`,
        certificationsSha,
      );

      setCertifications(parsed.data);
      setCertificationsSha(result.sha);
      setEditingCertId(null);
      setCertDraft(createEmptyCertDraft());
      clearPendingCertUpload();
      setSuccessMessage('Published src/data/certifications.json to GitHub.');
    }, 'Failed to publish certification.');
  };

  const handleDeleteCert = async (id: string) => {
    if (!activeToken) return;
    await runBusy(async () => {
      const nextCerts = certifications.filter((item) => item.id !== id);
      const client = createClient(activeToken);
      const result = await client.commitJsonFile(
        'src/data/certifications.json',
        nextCerts,
        `chore(kelola): remove certification ${id}`,
        certificationsSha,
      );
      setCertifications(nextCerts);
      setCertificationsSha(result.sha);
      if (editingCertId === id) {
        setEditingCertId(null);
        setCertDraft(createEmptyCertDraft());
        clearPendingCertUpload();
      }
      setSuccessMessage('Removed certification and updated src/data/certifications.json.');
    }, 'Failed to remove certification.');
  };

  const selectProjectForEdit = (project: Project) => {
    setEditingProjectSlug(project.slug);
    setProjectDraft(projectToDraft(project));
    clearPendingProjectThumb();
    setErrorMessage(null);
  };

  const startNewProject = () => {
    setEditingProjectSlug(null);
    setProjectDraft(createEmptyProjectDraft(projects.length + 1));
    clearPendingProjectThumb();
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const startNewCert = () => {
    setEditingCertId(null);
    setCertDraft(createEmptyCertDraft());
    clearPendingCertUpload();
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const livePreviewProject: Project = {
    slug: projectDraft.slug.trim() || 'draft-preview',
    number: projectDraft.number.trim() || '01',
    year: projectDraft.year.trim() || '2026',
    title: projectDraft.title.trim() || 'Untitled Project',
    subtitle: projectDraft.subtitle.trim() || 'Scope & Domain',
    category: projectDraft.category.trim() || 'Web System',
    roleHighlight: projectDraft.roleHighlight.trim() || 'Solo Developer',
    summary: projectDraft.summary.trim() || 'Project summary preview.',
    problem: projectDraft.problem.trim() || 'Problem statement.',
    solution: projectDraft.solution.trim() || 'Solution statement.',
    roleAndStack: projectDraft.roleAndStack.trim() || 'Solo developer.',
    accessAndDemo: projectDraft.accessAndDemo.trim() || 'Local demo.',
    stack: projectDraft.stackText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
    isFeatured: projectDraft.isFeatured,
    isPrivate: projectDraft.isPrivate,
    repoUrl: projectDraft.isPrivate ? null : projectDraft.repoUrl.trim() || null,
    demoNote: projectDraft.demoNote.trim() || 'Private · Local Demo',
    ...(projectDraft.thumbnailPath.trim() ? { thumbnailPath: projectDraft.thumbnailPath.trim() } : {}),
    cardTheme: projectDraft.cardTheme,
    accentColor: projectDraft.accentColor,
    architectureNodes: projectDraft.architectureNodes,
  };

  const fieldLabelClass = 'block text-[13px] font-medium text-ink';
  const inputClass =
    'mt-1.5 block min-h-[42px] w-full rounded-[6px] border border-border bg-canvas/55 px-3.5 py-2 text-[14px] text-ink placeholder:text-ink-muted/75 transition-colors hover:border-border-strong/70 focus:border-ink focus:bg-surface focus:outline-2 focus:outline-offset-0 focus:outline-accent';
  const monoInputClass = `${inputClass} font-mono text-[13px]`;
  const textareaClass =
    'mt-1.5 block w-full resize-y rounded-[6px] border border-border bg-canvas/55 px-3.5 py-2.5 text-[14px] leading-[1.6] text-ink placeholder:text-ink-muted/75 transition-colors hover:border-border-strong/70 focus:border-ink focus:bg-surface focus:outline-2 focus:outline-offset-0 focus:outline-accent';

  const hasProjectThumbnail = Boolean(projectThumbUpload || projectDraft.thumbnailPath.trim());
  const certPreviewSrc = certUpload?.previewUrl ?? (certDraft.imagePath.trim() || null);

  // Unauthenticated focused studio sign-in view
  if (!activeToken) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-canvas text-ink">
        <a href="#kelola-main" className="skip-link">
          Skip to content
        </a>

        <header className="w-full px-5 py-6 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center font-display text-[15px] font-medium tracking-[-0.02em] text-ink transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              &copy; Code by Jovanka
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center font-mono text-[12px] text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              View public site &rarr;
            </Link>
          </div>
        </header>

        <main id="kelola-main" className="mx-auto w-full max-w-[504px] px-5 py-10 sm:px-6">
          {errorMessage ? (
            <div
              role="alert"
              className="mb-5 rounded-[6px] border border-red-300 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-900"
            >
              {errorMessage}
            </div>
          ) : null}

          <section className="rounded-[8px] border border-border bg-surface p-7 shadow-[0_14px_40px_rgba(17,18,20,0.04)] sm:p-9">
            <p className="font-mono text-[11px] font-medium text-ink-muted">
              Private studio · /kelola · noindex
            </p>
            <h1 className="mt-2 font-display text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">
              Content Portal
            </h1>
            <p className="mt-2 text-[14px] leading-[1.6] text-ink-secondary">
              Sign in with your GitHub Personal Access Token to update projects, screenshots, and
              certifications directly on GitHub.
            </p>

            <form onSubmit={handleConnect} className="mt-7 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="gh-pat" className={fieldLabelClass}>
                    GitHub Personal Access Token (PAT)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowToken((prev) => !prev)}
                    className="font-mono text-[11.5px] text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {showToken ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="gh-pat"
                  type={showToken ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={tokenInput}
                  onChange={(event) => setTokenInput(event.target.value)}
                  placeholder="github_pat_... or ghp_..."
                  className={monoInputClass}
                />
                <p className="mt-1.5 text-[12px] text-ink-muted">
                  Tip: save a repo-scoped fine-grained PAT in your browser password manager for
                  one-click autofill.
                </p>
              </div>

              <details className="rounded-[6px] border border-border/80 bg-canvas/45 px-4 py-3">
                <summary className="flex items-center justify-between gap-3 text-[12.5px] text-ink-secondary">
                  <span className="truncate font-mono text-[11.5px]">
                    {owner}/{repo} · {branch}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted underline decoration-border-strong underline-offset-4">
                    Configure
                  </span>
                </summary>

                <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
                  <div>
                    <label htmlFor="gh-repo" className="block text-[12px] font-medium text-ink">
                      Repository
                    </label>
                    <input
                      id="gh-repo"
                      type="text"
                      required
                      value={repo}
                      onChange={(event) => setRepo(event.target.value)}
                      className={monoInputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="gh-owner" className="block text-[12px] font-medium text-ink">
                        Owner
                      </label>
                      <input
                        id="gh-owner"
                        type="text"
                        required
                        value={owner}
                        onChange={(event) => setOwner(event.target.value)}
                        className={monoInputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="gh-branch" className="block text-[12px] font-medium text-ink">
                        Branch
                      </label>
                      <input
                        id="gh-branch"
                        type="text"
                        required
                        value={branch}
                        onChange={(event) => setBranch(event.target.value)}
                        className={monoInputClass}
                      />
                    </div>
                  </div>
                </div>
              </details>

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-ink px-6 text-[14px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {isBusy ? 'Verifying connection...' : 'Connect GitHub Token'}
              </button>
            </form>

            <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-border/70 pt-5 font-mono text-[11px]">
              <div>
                <dt className="text-ink-muted">Storage</dt>
                <dd className="mt-0.5 text-ink">sessionStorage only</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Required scope</dt>
                <dd className="mt-0.5 text-ink">Contents: Read &amp; Write</dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className="w-full px-5 py-6 text-center font-mono text-[11px] text-ink-muted">
          Zero-database GitHub CMS · Zod-validated static commits
        </footer>
      </div>
    );
  }

  // Authenticated calm studio workspace
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a href="#kelola-main" className="skip-link">
        Skip to content
      </a>

      {/* Quiet Single-Row Studio Topbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-16 w-full max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center font-display text-[15px] font-medium tracking-[-0.02em] text-ink transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              &copy; Code by Jovanka
            </Link>
            <span aria-hidden="true" className="text-border-strong">
              /
            </span>
            <h1 className="text-[13.5px] font-medium text-ink-secondary">Studio</h1>
            <span className="inline-flex items-center gap-1.5 pl-1 font-mono text-[11.5px] text-ink-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
              <span>
                Connected · {owner}/{repo}
                {connectedUser ? ` (@${connectedUser})` : ''}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleManualSync}
              className="inline-flex min-h-[40px] items-center rounded-[6px] px-3 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-canvas hover:text-ink disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Sync GitHub
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center rounded-[6px] px-3 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              View public site
            </Link>
            <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-border sm:inline-block" />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center rounded-[6px] px-3 text-[13px] font-medium text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Clear Token &amp; Sign Out
            </button>
          </div>
        </div>
      </header>

      <main
        id="kelola-main"
        className="mx-auto w-full max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 lg:pt-10"
      >
        {/* Dismissible Feedback Banners */}
        {errorMessage ? (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-4 rounded-[6px] border border-red-300 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-900"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error"
              className="shrink-0 font-mono text-[12px] text-red-800 underline underline-offset-4 hover:text-red-950"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-4 rounded-[6px] border border-emerald-300 bg-emerald-50 px-4 py-3 text-[13.5px] font-medium text-emerald-900"
          >
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              aria-label="Dismiss status"
              className="shrink-0 font-mono text-[12px] text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Workspace Navigation Bar */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border">
          <div role="tablist" aria-label="Content management tabs" className="flex items-center gap-7">
            <button
              id="tab-projects"
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              aria-controls="panel-projects"
              onClick={() => setActiveTab('projects')}
              className={`-mb-px inline-flex min-h-[48px] items-center gap-2 border-b-2 pb-3 text-[14.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                activeTab === 'projects'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <span>Projects</span>
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary tabular-nums">
                {projects.length}
              </span>
            </button>

            <button
              id="tab-certifications"
              type="button"
              role="tab"
              aria-selected={activeTab === 'certifications'}
              aria-controls="panel-certifications"
              onClick={() => setActiveTab('certifications')}
              className={`-mb-px inline-flex min-h-[48px] items-center gap-2 border-b-2 pb-3 text-[14.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                activeTab === 'certifications'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <span>
                Certifications ({certifications.length} ·{' '}
                {certifications.length === 0 ? 'Auto-hidden' : 'Active on homepage'})
              </span>
            </button>
          </div>

          <div className="pb-2.5">
            {activeTab === 'projects' ? (
              <button
                type="button"
                onClick={startNewProject}
                className="inline-flex min-h-[40px] items-center rounded-full bg-ink px-4 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                + New project
              </button>
            ) : (
              <button
                type="button"
                onClick={startNewCert}
                className="inline-flex min-h-[40px] items-center rounded-full bg-ink px-4 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                + New certification
              </button>
            )}
          </div>
        </div>

        {activeTab === 'projects' ? (
          <div
            id="panel-projects"
            role="tabpanel"
            aria-labelledby="tab-projects"
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
          >
            {/* Left Rail: Clean Scannable Project List (4 cols) */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-[13px] font-medium text-ink-secondary">Published projects</h2>
                <span className="font-mono text-[11px] text-ink-muted">projects.json</span>
              </div>

              <ul className="divide-y divide-border/80 overflow-hidden rounded-[8px] border border-border bg-surface">
                {projects.map((project, index) => {
                  const isEditingThis = editingProjectSlug === project.slug;
                  return (
                    <li
                      key={project.slug}
                      className={`relative px-4 py-4 transition-colors ${
                        isEditingThis ? 'bg-canvas/70' : 'hover:bg-canvas/35'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] transition-colors ${
                          isEditingThis ? 'bg-accent' : 'bg-transparent'
                        }`}
                      />

                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`font-mono text-[11px] tabular-nums ${
                                isEditingThis ? 'font-semibold text-accent' : 'text-ink-muted'
                              }`}
                            >
                              {project.number}
                            </span>
                            <p className="truncate font-display text-[15px] font-medium tracking-[-0.01em] text-ink">
                              {project.title}
                            </p>
                          </div>
                          <p className="mt-1 truncate pl-6 font-mono text-[11px] text-ink-muted">
                            /work/{project.slug}
                          </p>
                        </div>

                        <span className="shrink-0 font-mono text-[10.5px] text-ink-muted">
                          {project.isFeatured ? 'Featured' : 'Archive'}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 pl-6">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => selectProjectForEdit(project)}
                            className={`inline-flex min-h-[36px] items-center rounded-[5px] px-2.5 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                              isEditingThis
                                ? 'bg-ink text-on-dark'
                                : 'text-ink hover:bg-surface-subtle/80'
                            }`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${project.title} up`}
                            disabled={index === 0 || isBusy}
                            onClick={() => handleMoveProject(index, -1)}
                            className="inline-flex min-h-[36px] min-w-[34px] items-center justify-center rounded-[5px] font-mono text-xs text-ink-secondary transition-colors hover:bg-surface-subtle/80 hover:text-ink disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${project.title} down`}
                            disabled={index === projects.length - 1 || isBusy}
                            onClick={() => handleMoveProject(index, 1)}
                            className="inline-flex min-h-[36px] min-w-[34px] items-center justify-center rounded-[5px] font-mono text-xs text-ink-secondary transition-colors hover:bg-surface-subtle/80 hover:text-ink disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            &darr;
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteProject(project.slug)}
                          className="inline-flex min-h-[36px] items-center rounded-[5px] px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* Right Pane: Focused Studio Project Editor (8 cols) */}
            <section className="overflow-hidden rounded-[8px] border border-border bg-surface lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-canvas/35 px-6 py-5 sm:px-8">
                <div>
                  <p className="font-mono text-[11px] text-ink-muted">
                    {editingProjectSlug
                      ? `Editing · /work/${editingProjectSlug}`
                      : 'New case study draft'}
                  </p>
                  <h2 className="mt-1 font-display text-[21px] font-medium tracking-[-0.02em] text-ink">
                    {editingProjectSlug
                      ? projectDraft.title || editingProjectSlug
                      : 'Add New Project'}
                  </h2>
                </div>

                {editingProjectSlug ? (
                  <button
                    type="button"
                    onClick={startNewProject}
                    className="inline-flex min-h-[40px] items-center rounded-[6px] border border-border bg-surface px-3.5 text-[13px] font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Cancel edit
                  </button>
                ) : null}
              </div>

              <form onSubmit={handleProjectSubmit}>
                <div className="divide-y divide-border/80 px-6 sm:px-8">
                  {/* Section 01: Basics & Visibility */}
                  <fieldset className="space-y-5 py-8">
                    <legend className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                      <span className="mr-2 font-mono text-[11.5px] font-normal text-ink-muted">
                        01
                      </span>
                      Basics &amp; visibility
                    </legend>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-title" className={fieldLabelClass}>
                          Project Title
                        </label>
                        <input
                          id="proj-title"
                          type="text"
                          value={projectDraft.title}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, title: event.target.value }))
                          }
                          placeholder="e.g. Dealer Pro"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-subtitle" className={fieldLabelClass}>
                          Scope Subtitle
                        </label>
                        <input
                          id="proj-subtitle"
                          type="text"
                          value={projectDraft.subtitle}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, subtitle: event.target.value }))
                          }
                          placeholder="e.g. 2.5D Showroom & Workshop"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <label htmlFor="proj-slug" className={fieldLabelClass}>
                          Project Slug
                        </label>
                        <input
                          id="proj-slug"
                          type="text"
                          value={projectDraft.slug}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, slug: event.target.value }))
                          }
                          placeholder="lowercase-kebab-case"
                          className={monoInputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="proj-num" className={fieldLabelClass}>
                          Index
                        </label>
                        <input
                          id="proj-num"
                          type="text"
                          value={projectDraft.number}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, number: event.target.value }))
                          }
                          placeholder="01"
                          className={monoInputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="proj-year" className={fieldLabelClass}>
                          Year
                        </label>
                        <input
                          id="proj-year"
                          type="text"
                          value={projectDraft.year}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, year: event.target.value }))
                          }
                          placeholder="2026"
                          className={monoInputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-category" className={fieldLabelClass}>
                          Category
                        </label>
                        <input
                          id="proj-category"
                          type="text"
                          value={projectDraft.category}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, category: event.target.value }))
                          }
                          placeholder="e.g. Automotive Web Platform"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-demo-note" className={fieldLabelClass}>
                          Access Status Label
                        </label>
                        <input
                          id="proj-demo-note"
                          type="text"
                          value={projectDraft.demoNote}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, demoNote: event.target.value }))
                          }
                          placeholder="Private · Local Demo"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                      <label className="flex min-h-[54px] items-start gap-3 rounded-[6px] border border-border/80 bg-canvas/45 px-4 py-3 transition-colors hover:border-border-strong/70">
                        <input
                          type="checkbox"
                          checked={projectDraft.isFeatured}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              isFeatured: event.target.checked,
                            }))
                          }
                          className="mt-0.5 h-4 w-4 accent-ink"
                        />
                        <span>
                          <span className="block text-[13.5px] font-medium text-ink">
                            Show in Selected Work
                          </span>
                          <span className="block text-[12px] text-ink-muted">
                            Display on the public homepage index
                          </span>
                        </span>
                      </label>

                      <label className="flex min-h-[54px] items-start gap-3 rounded-[6px] border border-border/80 bg-canvas/45 px-4 py-3 transition-colors hover:border-border-strong/70">
                        <input
                          type="checkbox"
                          checked={projectDraft.isPrivate}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              isPrivate: event.target.checked,
                              repoUrl: event.target.checked ? '' : prev.repoUrl,
                            }))
                          }
                          className="mt-0.5 h-4 w-4 accent-ink"
                        />
                        <span>
                          <span className="block text-[13.5px] font-medium text-ink">
                            Private Repository
                          </span>
                          <span className="block text-[12px] text-ink-muted">
                            Hide GitHub URL and offer local demo instead
                          </span>
                        </span>
                      </label>
                    </div>

                    {!projectDraft.isPrivate ? (
                      <div>
                        <label htmlFor="proj-repo" className={fieldLabelClass}>
                          GitHub Repository URL
                        </label>
                        <input
                          id="proj-repo"
                          type="url"
                          value={projectDraft.repoUrl}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, repoUrl: event.target.value }))
                          }
                          placeholder="https://github.com/jovankasd/..."
                          className={monoInputClass}
                        />
                      </div>
                    ) : null}
                  </fieldset>

                  {/* Section 02: Visual Cover */}
                  <fieldset className="space-y-4 py-8">
                    <legend className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                      <span className="mr-2 font-mono text-[11.5px] font-normal text-ink-muted">
                        02
                      </span>
                      Visual cover
                    </legend>

                    <div className="grid grid-cols-1 gap-5 rounded-[6px] border border-border/80 bg-canvas/45 p-4 sm:grid-cols-12 sm:items-center sm:p-5">
                      <div className="sm:col-span-6">
                        <ProjectVisualPreview
                          project={livePreviewProject}
                          previewSrc={projectThumbUpload?.previewUrl ?? null}
                          size="compact"
                          decorative
                        />
                      </div>

                      <div className="space-y-3.5 sm:col-span-6">
                        <input
                          id="proj-thumbnail-file"
                          ref={projectThumbInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          aria-label="Upload project image"
                          tabIndex={-1}
                          onChange={(event) =>
                            handleProjectThumbFileChange(event.target.files?.[0] ?? null)
                          }
                          className="sr-only"
                        />

                        <div>
                          {pendingProjectThumbFileName ? (
                            <p className="font-mono text-[11.5px] text-emerald-800">
                              Ready to upload · /images/projects/{pendingProjectThumbFileName}
                            </p>
                          ) : projectDraft.thumbnailPath.trim() ? (
                            <p className="font-mono text-[11.5px] text-ink-secondary">
                              Active image · {projectDraft.thumbnailPath.trim()}
                            </p>
                          ) : (
                            <p className="font-mono text-[11.5px] text-ink-muted">
                              Using automatic architectural schematic
                            </p>
                          )}
                          <p className="mt-1.5 text-[12.5px] leading-[1.55] text-ink-muted">
                            PNG, JPG, or WebP up to 4 MB. Uploads automatically to{' '}
                            <code className="font-mono text-[11.5px] text-ink-secondary">
                              /images/projects/
                            </code>{' '}
                            on publish.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => projectThumbInputRef.current?.click()}
                            className="inline-flex min-h-[42px] items-center justify-center rounded-[6px] bg-ink px-4 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            {hasProjectThumbnail ? 'Replace image' : 'Upload image'}
                          </button>

                          {hasProjectThumbnail ? (
                            <button
                              type="button"
                              onClick={() => {
                                clearPendingProjectThumb();
                                setProjectDraft((prev) => ({ ...prev, thumbnailPath: '' }));
                                setErrorMessage(null);
                              }}
                              className="inline-flex min-h-[42px] items-center justify-center rounded-[6px] border border-border bg-surface px-4 text-[13px] font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              Use schematic
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 03: Case Study Copy */}
                  <fieldset className="space-y-5 py-8">
                    <legend className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                      <span className="mr-2 font-mono text-[11.5px] font-normal text-ink-muted">
                        03
                      </span>
                      Case study narrative
                    </legend>

                    <div>
                      <label htmlFor="proj-summary" className={fieldLabelClass}>
                        Short Summary
                      </label>
                      <textarea
                        id="proj-summary"
                        rows={2}
                        value={projectDraft.summary}
                        onChange={(event) =>
                          setProjectDraft((prev) => ({ ...prev, summary: event.target.value }))
                        }
                        placeholder="One concise sentence explaining what the system builds and solves."
                        className={textareaClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-problem" className={fieldLabelClass}>
                          Field Problem
                        </label>
                        <textarea
                          id="proj-problem"
                          rows={3}
                          value={projectDraft.problem}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, problem: event.target.value }))
                          }
                          className={textareaClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-solution" className={fieldLabelClass}>
                          Architecture &amp; Solution
                        </label>
                        <textarea
                          id="proj-solution"
                          rows={3}
                          value={projectDraft.solution}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, solution: event.target.value }))
                          }
                          className={textareaClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-role-stack" className={fieldLabelClass}>
                          Ownership &amp; Stack Detail
                        </label>
                        <textarea
                          id="proj-role-stack"
                          rows={2}
                          value={projectDraft.roleAndStack}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              roleAndStack: event.target.value,
                            }))
                          }
                          className={textareaClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-access" className={fieldLabelClass}>
                          Access &amp; Live Demo Note
                        </label>
                        <textarea
                          id="proj-access"
                          rows={2}
                          value={projectDraft.accessAndDemo}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              accessAndDemo: event.target.value,
                            }))
                          }
                          className={textareaClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-stack" className={fieldLabelClass}>
                          Technology Stack{' '}
                          <span className="font-normal text-ink-muted">(comma-separated)</span>
                        </label>
                        <input
                          id="proj-stack"
                          type="text"
                          value={projectDraft.stackText}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, stackText: event.target.value }))
                          }
                          placeholder="React 19, TypeScript, Tailwind CSS"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-role-proof" className={fieldLabelClass}>
                          Core Technical Proof{' '}
                          <span className="font-normal text-ink-muted">(Optional)</span>
                        </label>
                        <input
                          id="proj-role-proof"
                          type="text"
                          value={projectDraft.roleProof}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, roleProof: event.target.value }))
                          }
                          placeholder="e.g. 4-decimal SAW + anonymized XAI fallback"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </fieldset>

                  {/* Section 04: Architecture Flow */}
                  <fieldset className="space-y-4 py-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <legend className="text-[15px] font-medium tracking-[-0.01em] text-ink">
                        <span className="mr-2 font-mono text-[11.5px] font-normal text-ink-muted">
                          04
                        </span>
                        Architecture pipeline{' '}
                        <span className="ml-1.5 font-mono text-[11.5px] font-normal text-ink-muted tabular-nums">
                          ({projectDraft.architectureNodes.length} / 5)
                        </span>
                      </legend>

                      {projectDraft.architectureNodes.length < 5 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              architectureNodes: [
                                ...prev.architectureNodes,
                                {
                                  step: String(prev.architectureNodes.length + 1).padStart(2, '0'),
                                  title: '',
                                  subtitle: '',
                                  tone: 'slate',
                                },
                              ],
                            }))
                          }
                          className="inline-flex min-h-[36px] items-center rounded-[5px] px-3 text-[12.5px] font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          + Add stage
                        </button>
                      ) : null}
                    </div>

                    <div className="divide-y divide-border/70 rounded-[6px] border border-border/80 bg-canvas/45">
                      {projectDraft.architectureNodes.map((node, index) => (
                        <div
                          key={`${index}-${node.step}`}
                          className="grid grid-cols-1 items-center gap-2.5 p-3 sm:grid-cols-12"
                        >
                          <span className="font-mono text-[11px] text-ink-muted tabular-nums sm:col-span-1 sm:text-center">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            aria-label={`Node ${index + 1} title`}
                            value={node.title}
                            onChange={(event) =>
                              setProjectDraft((prev) => ({
                                ...prev,
                                architectureNodes: prev.architectureNodes.map((n, i) =>
                                  i === index ? { ...n, title: event.target.value } : n,
                                ),
                              }))
                            }
                            placeholder={`Stage ${index + 1} (e.g. React UI)`}
                            className="min-h-[40px] rounded-[5px] border border-border bg-surface px-3 text-[13.5px] text-ink placeholder:text-ink-muted/75 focus:border-ink focus:outline-2 focus:outline-offset-0 focus:outline-accent sm:col-span-5"
                          />
                          <input
                            type="text"
                            aria-label={`Node ${index + 1} subtitle`}
                            value={node.subtitle}
                            onChange={(event) =>
                              setProjectDraft((prev) => ({
                                ...prev,
                                architectureNodes: prev.architectureNodes.map((n, i) =>
                                  i === index ? { ...n, subtitle: event.target.value } : n,
                                ),
                              }))
                            }
                            placeholder="Short stage role"
                            className="min-h-[40px] rounded-[5px] border border-border bg-surface px-3 text-[13.5px] text-ink placeholder:text-ink-muted/75 focus:border-ink focus:outline-2 focus:outline-offset-0 focus:outline-accent sm:col-span-4"
                          />
                          <div className="flex justify-end sm:col-span-2">
                            {projectDraft.architectureNodes.length > 2 ? (
                              <button
                                type="button"
                                aria-label={`Remove node ${index + 1}`}
                                onClick={() =>
                                  setProjectDraft((prev) => ({
                                    ...prev,
                                    architectureNodes: prev.architectureNodes
                                      .filter((_, i) => i !== index)
                                      .map((n, i) => ({
                                        ...n,
                                        step: String(i + 1).padStart(2, '0'),
                                      })),
                                  }))
                                }
                                className="inline-flex min-h-[36px] items-center rounded-[5px] px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                              >
                                Remove
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {/* Anchored Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-canvas/45 px-6 py-4 sm:px-8">
                  <p className="font-mono text-[11.5px] text-ink-muted">
                    Commits to src/data/projects.json · {branch}
                  </p>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-7 text-[14px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
                  >
                    {isBusy
                      ? projectThumbUpload
                        ? 'Uploading image & publishing...'
                        : 'Publishing to GitHub...'
                      : 'Save & Publish Project'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        ) : (
          <div
            id="panel-certifications"
            role="tabpanel"
            aria-labelledby="tab-certifications"
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
          >
            {/* Left Rail: Homepage Visibility & Published Credentials (4 cols) */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-[8px] border border-border bg-surface p-5">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      certifications.length > 0 ? 'bg-emerald-600' : 'bg-ink-muted/60'
                    }`}
                  />
                  <h2 className="text-[13.5px] font-medium text-ink">
                    {certifications.length === 0
                      ? 'Auto-hidden (0 certifications)'
                      : `Active on homepage (${certifications.length} published)`}
                  </h2>
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-ink-secondary">
                  {certifications.length === 0
                    ? 'The Certifications module and navigation link stay hidden until at least one credential is published.'
                    : 'Visible on the public homepage and included automatically in the generated A4 PDF resume.'}
                </p>
              </div>

              {certifications.length > 0 ? (
                <div>
                  <div className="mb-3 flex items-center justify-between px-1">
                    <h3 className="text-[13px] font-medium text-ink-secondary">
                      Published credentials
                    </h3>
                    <span className="font-mono text-[11px] text-ink-muted">
                      certifications.json
                    </span>
                  </div>

                  <ul className="divide-y divide-border/80 overflow-hidden rounded-[8px] border border-border bg-surface">
                    {certifications.map((cert) => {
                      const isEditingThis = editingCertId === cert.id;
                      return (
                        <li
                          key={cert.id}
                          className={`relative px-4 py-4 transition-colors ${
                            isEditingThis ? 'bg-canvas/70' : 'hover:bg-canvas/35'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-0 left-0 w-[3px] ${
                              isEditingThis ? 'bg-accent' : 'bg-transparent'
                            }`}
                          />
                          <p className="font-mono text-[11px] text-accent">
                            {cert.issuer} · {cert.issuedAt}
                          </p>
                          <p className="mt-1 font-display text-[15px] font-medium text-ink">
                            {cert.title}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-muted">
                            {cert.imagePath}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCertId(cert.id);
                                setCertDraft(certToDraft(cert));
                                clearPendingCertUpload();
                                setErrorMessage(null);
                              }}
                              className={`inline-flex min-h-[36px] items-center rounded-[5px] px-2.5 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                                isEditingThis
                                  ? 'bg-ink text-on-dark'
                                  : 'text-ink hover:bg-surface-subtle/80'
                              }`}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteCert(cert.id)}
                              className="inline-flex min-h-[36px] items-center rounded-[5px] px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              Delete
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </aside>

            {/* Right Pane: Certification Editor (8 cols) */}
            <section className="overflow-hidden rounded-[8px] border border-border bg-surface lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-canvas/35 px-6 py-5 sm:px-8">
                <div>
                  <p className="font-mono text-[11px] text-ink-muted">
                    {editingCertId ? `Editing · ${editingCertId}` : 'New credential draft'}
                  </p>
                  <h2 className="mt-1 font-display text-[21px] font-medium tracking-[-0.02em] text-ink">
                    {editingCertId ? 'Edit Certification' : 'Add New Certification'}
                  </h2>
                </div>

                {editingCertId ? (
                  <button
                    type="button"
                    onClick={startNewCert}
                    className="inline-flex min-h-[40px] items-center rounded-[6px] border border-border bg-surface px-3.5 text-[13px] font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Cancel edit
                  </button>
                ) : null}
              </div>

              <form onSubmit={handleCertSubmit}>
                <div className="space-y-5 px-6 py-8 sm:px-8">
                  <div>
                    <label htmlFor="cert-title" className={fieldLabelClass}>
                      Certification Title
                    </label>
                    <input
                      id="cert-title"
                      type="text"
                      required
                      value={certDraft.title}
                      onChange={(event) =>
                        setCertDraft((prev) => ({ ...prev, title: event.target.value }))
                      }
                      placeholder="e.g. Associate Cloud & AI Systems"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cert-issuer" className={fieldLabelClass}>
                        Issuing Organization
                      </label>
                      <input
                        id="cert-issuer"
                        type="text"
                        required
                        value={certDraft.issuer}
                        onChange={(event) =>
                          setCertDraft((prev) => ({ ...prev, issuer: event.target.value }))
                        }
                        placeholder="e.g. Dicoding / BNSP"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="cert-year" className={fieldLabelClass}>
                        Issue Year
                      </label>
                      <input
                        id="cert-year"
                        type="text"
                        required
                        value={certDraft.issuedAt}
                        onChange={(event) =>
                          setCertDraft((prev) => ({ ...prev, issuedAt: event.target.value }))
                        }
                        placeholder="2026"
                        className={monoInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cert-cred-id" className={fieldLabelClass}>
                        Credential ID <span className="font-normal text-ink-muted">(Optional)</span>
                      </label>
                      <input
                        id="cert-cred-id"
                        type="text"
                        value={certDraft.credentialId}
                        onChange={(event) =>
                          setCertDraft((prev) => ({ ...prev, credentialId: event.target.value }))
                        }
                        placeholder="e.g. CERT-2026-001"
                        className={monoInputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="cert-verify" className={fieldLabelClass}>
                        Verification URL{' '}
                        <span className="font-normal text-ink-muted">(Optional)</span>
                      </label>
                      <input
                        id="cert-verify"
                        type="url"
                        value={certDraft.verifyUrl}
                        onChange={(event) =>
                          setCertDraft((prev) => ({ ...prev, verifyUrl: event.target.value }))
                        }
                        placeholder="https://..."
                        className={monoInputClass}
                      />
                    </div>
                  </div>

                  {/* Clean Certificate Image Upload Zone */}
                  <div className="pt-2">
                    <label htmlFor="cert-file" className={fieldLabelClass}>
                      Upload Certificate Image{' '}
                      <span className="font-normal text-ink-muted">
                        (PNG / JPG / WebP, max 2 MB)
                      </span>
                    </label>

                    <div className="mt-2 flex flex-col gap-4 rounded-[6px] border border-border/80 bg-canvas/45 p-4 sm:flex-row sm:items-center sm:p-5">
                      <input
                        id="cert-file"
                        ref={certFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        tabIndex={-1}
                        onChange={(event) => handleCertFileChange(event.target.files?.[0] ?? null)}
                        className="sr-only"
                      />

                      {certPreviewSrc ? (
                        <div className="h-24 w-36 shrink-0 overflow-hidden rounded-[4px] border border-border bg-surface">
                          <img
                            src={certPreviewSrc}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : null}

                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => certFileInputRef.current?.click()}
                            className="inline-flex min-h-[42px] items-center justify-center rounded-[6px] bg-ink px-4 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            {certUpload || certDraft.imagePath.trim()
                              ? 'Replace certificate image'
                              : 'Choose certificate image'}
                          </button>
                        </div>

                        {certUpload ? (
                          <p className="font-mono text-[11.5px] text-emerald-800">
                            Ready to upload · /credentials/{certUpload.safeFileName}
                          </p>
                        ) : certDraft.imagePath ? (
                          <p className="font-mono text-[11.5px] text-ink-secondary">
                            Active image · {certDraft.imagePath}
                          </p>
                        ) : (
                          <p className="text-[12.5px] text-ink-muted">
                            Uploaded automatically to{' '}
                            <code className="font-mono text-[11.5px] text-ink-secondary">
                              /credentials/
                            </code>{' '}
                            when published.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-canvas/45 px-6 py-4 sm:px-8">
                  <p className="font-mono text-[11.5px] text-ink-muted">
                    Commits to src/data/certifications.json · {branch}
                  </p>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-7 text-[14px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
                  >
                    {isBusy ? 'Uploading & publishing...' : 'Publish Certification to GitHub'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

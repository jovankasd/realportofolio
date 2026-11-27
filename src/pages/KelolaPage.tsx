import { ArrowDown, ArrowLeft, ArrowUp, LogOut, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
} from '../services/githubCms';

type ActiveTab = 'projects' | 'certifications';

type ProjectDraft = Omit<Project, 'stack' | 'repoUrl' | 'roleProof' | 'thumbnailPath'> & {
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
    title: '',
    subtitle: '',
    category: '',
    roleHighlight: 'PERAN · SOLO DEVELOPER',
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
    demoNote: 'Privat · Demo Lokal',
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

export function KelolaPage() {
  const [owner, setOwner] = useState('jovankasd');
  const [repo, setRepo] = useState('realportofolio');
  const [branch, setBranch] = useState('main');
  const [tokenInput, setTokenInput] = useState(() => getStoredPat() ?? '');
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

  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certDraft, setCertDraft] = useState<CertDraft>(() => createEmptyCertDraft());
  const [certUpload, setCertUpload] = useState<{ file: File; safeFileName: string } | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
        throw new Error('Data projects.json di repositori GitHub tidak valid menurut skema Zod.');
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
        throw new Error(
          'Data certifications.json di repositori GitHub tidak valid menurut skema Zod.',
        );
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
      setSuccessMessage(`Terhubung ke ${info.repoFullName} sebagai ${info.login}.`);
    }, 'Gagal memverifikasi token GitHub.');
  };

  const handleManualSync = async () => {
    if (!activeToken) return;
    await runBusy(async () => {
      await syncRemoteData(createClient(activeToken));
      setSuccessMessage('Data terbaru berhasil disinkronkan dari GitHub.');
    }, 'Gagal memuat data terbaru dari GitHub.');
  };

  const handleLogout = () => {
    clearStoredPat();
    setActiveToken(null);
    setTokenInput('');
    setConnectedUser(null);
    setProjectsSha(undefined);
    setCertificationsSha(undefined);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const commitProjects = async (nextProjects: Project[], commitMessage: string) => {
    if (!activeToken) return;
    await runBusy(async () => {
      const client = createClient(activeToken);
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
      setSuccessMessage('src/data/projects.json berhasil dipublikasikan ke GitHub.');
    }, 'Gagal mempublikasikan proyek.');
  };

  const handleProjectSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedRepo = projectDraft.repoUrl.trim();
    const trimmedThumbnail = projectDraft.thumbnailPath.trim();
    if (!projectDraft.isPrivate && (!trimmedRepo || !isSafeHttpsUrl(trimmedRepo))) {
      setErrorMessage('Validasi gagal: URL repositori publik wajib menggunakan tautan https://.');
      return;
    }

    const candidate: Project = {
      slug: projectDraft.slug.trim(),
      number: projectDraft.number.trim(),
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
      ...(trimmedThumbnail ? { thumbnailPath: trimmedThumbnail } : {}),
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
        `Validasi proyek gagal${fieldPrefix}: ${firstIssue?.message ?? 'Periksa seluruh kolom.'}`,
      );
      return;
    }

    await commitProjects(
      parsed.data,
      editingProjectSlug
        ? `feat(kelola): update project ${candidate.slug}`
        : `feat(kelola): add project ${candidate.slug}`,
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
    setCertUpload(null);
    if (!file) return;

    try {
      const { safeFileName } = validateCertificateImageFile({
        name: file.name,
        type: file.type,
        size: file.size,
      });
      setCertUpload({ file, safeFileName });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'File gambar sertifikat tidak valid.');
    }
  };

  const handleCertSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeToken) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedVerifyUrl = certDraft.verifyUrl.trim();
    if (trimmedVerifyUrl && !isSafeHttpsUrl(trimmedVerifyUrl)) {
      setErrorMessage('Validasi gagal: Tautan verifikasi harus menggunakan protokol https://.');
      return;
    }

    if (!certUpload && !certDraft.imagePath.trim()) {
      setErrorMessage('Validasi gagal: Pilih file gambar sertifikat (PNG, JPG, atau WebP).');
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
        `Validasi sertifikasi gagal${fieldPrefix}: ${firstIssue?.message ?? 'Periksa seluruh kolom.'}`,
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
      setCertUpload(null);
      setSuccessMessage('src/data/certifications.json berhasil dipublikasikan ke GitHub.');
    }, 'Gagal mempublikasikan sertifikasi.');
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
      setSuccessMessage('Sertifikasi dihapus dan certifications.json diperbarui di GitHub.');
    }, 'Gagal menghapus sertifikasi.');
  };

  const inputClass =
    'mt-1.5 block min-h-[44px] w-full rounded-xl border border-line-light bg-white px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-2 focus:outline-offset-0 focus:outline-ink';

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <div className="mx-auto w-full max-w-[1296px] px-5 py-10 sm:px-8 lg:px-12">
        <header className="flex flex-col justify-between gap-4 border-b border-line-light pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
              PORTAL TERSEMBUNYI · NOINDEX · ZERO DATABASE
            </p>
            <h1 className="mt-2 font-display text-[34px] font-bold leading-tight text-ink sm:text-[42px]">
              Kelola Proyek &amp; Sertifikasi (/kelola)
            </h1>
          </div>

          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-line-light bg-white px-5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Lihat Website Publik</span>
          </Link>
        </header>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          >
            {successMessage}
          </div>
        ) : null}

        {!activeToken ? (
          <main className="mx-auto mt-10 max-w-xl rounded-2xl border border-line-light bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-ink">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <p className="font-mono text-xs font-bold tracking-[0.08em]">
                OTENTIKASI GITHUB CONTENTS API
              </p>
            </div>
            <h2 className="mt-2 text-xl font-bold text-ink">Masukkan GitHub PAT Anda</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Token hanya disimpan di <code className="font-mono text-xs">sessionStorage</code> tab
              browser aktif dan tidak pernah tertanam di kode sumber.
            </p>

            <form onSubmit={handleConnect} className="mt-6 space-y-4">
              <div>
                <label htmlFor="gh-pat" className="block text-xs font-bold text-ink">
                  GitHub Personal Access Token (PAT)
                </label>
                <input
                  id="gh-pat"
                  type="password"
                  autoComplete="off"
                  required
                  value={tokenInput}
                  onChange={(event) => setTokenInput(event.target.value)}
                  placeholder="Masukkan token PAT GitHub Anda"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="gh-owner" className="block text-xs font-bold text-ink">
                    Owner
                  </label>
                  <input
                    id="gh-owner"
                    type="text"
                    required
                    value={owner}
                    onChange={(event) => setOwner(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="gh-repo" className="block text-xs font-bold text-ink">
                    Repositori
                  </label>
                  <input
                    id="gh-repo"
                    type="text"
                    required
                    value={repo}
                    onChange={(event) => setRepo(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="gh-branch" className="block text-xs font-bold text-ink">
                    Branch
                  </label>
                  <input
                    id="gh-branch"
                    type="text"
                    required
                    value={branch}
                    onChange={(event) => setBranch(event.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-xs font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                {isBusy ? 'Memverifikasi Koneksi...' : 'Hubungkan Token GitHub'}
              </button>
            </form>
          </main>
        ) : (
          <main className="mt-6 space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line-light bg-white px-5 py-4 sm:flex-row sm:items-center">
              <p className="font-mono text-xs text-ink-secondary">
                Koneksi GitHub API: <strong className="text-ink">{owner}/{repo}</strong> (branch:{' '}
                {branch}
                {connectedUser ? ` · @${connectedUser}` : ''}) · PAT disimpan di sessionStorage saja
              </p>
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleManualSync}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-light bg-surface-muted px-4 font-mono text-xs font-semibold text-ink hover:bg-zinc-200/70 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sinkronkan</span>
                </button>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-accent" aria-hidden="true" />
                  <span>Token Terhubung</span>
                </span>
              </div>
            </div>

            <div role="tablist" aria-label="Menu pengelolaan konten" className="flex flex-wrap gap-2">
              <button
                id="tab-projects"
                type="button"
                role="tab"
                aria-selected={activeTab === 'projects'}
                aria-controls="panel-projects"
                onClick={() => setActiveTab('projects')}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  activeTab === 'projects'
                    ? 'border-ink bg-ink text-white'
                    : 'border-line-light bg-white text-ink hover:bg-surface-muted'
                }`}
              >
                Proyek Selected Works ({projects.length} Aktif)
              </button>
              <button
                id="tab-certifications"
                type="button"
                role="tab"
                aria-selected={activeTab === 'certifications'}
                aria-controls="panel-certifications"
                onClick={() => setActiveTab('certifications')}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  activeTab === 'certifications'
                    ? 'border-ink bg-ink text-white'
                    : 'border-line-light bg-white text-ink hover:bg-surface-muted'
                }`}
              >
                Sertifikasi &amp; Kredensial ({certifications.length} ·{' '}
                {certifications.length === 0 ? 'Tersembunyi Otomatis' : 'Aktif di Beranda'})
              </button>
            </div>

            {activeTab === 'projects' ? (
              <div
                id="panel-projects"
                role="tabpanel"
                aria-labelledby="tab-projects"
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <section className="rounded-2xl border border-line-light bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-ink">
                      {editingProjectSlug ? `Edit Proyek: ${editingProjectSlug}` : 'Tambah Proyek Baru'}
                    </h2>
                    {editingProjectSlug ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjectSlug(null);
                          setProjectDraft(createEmptyProjectDraft(projects.length + 1));
                        }}
                        className="min-h-[44px] rounded-full border border-line-light px-4 text-xs font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        Batal Edit
                      </button>
                    ) : null}
                  </div>

                  <form onSubmit={handleProjectSubmit} className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="proj-slug" className="block text-xs font-bold text-ink">
                          Slug Proyek
                        </label>
                        <input
                          id="proj-slug"
                          type="text"
                          value={projectDraft.slug}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, slug: event.target.value }))
                          }
                          placeholder="nama-proyek-kebab-case"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-num" className="block text-xs font-bold text-ink">
                          Nomor (2 Digit)
                        </label>
                        <input
                          id="proj-num"
                          type="text"
                          value={projectDraft.number}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, number: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-title" className="block text-xs font-bold text-ink">
                          Judul Proyek
                        </label>
                        <input
                          id="proj-title"
                          type="text"
                          value={projectDraft.title}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, title: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-subtitle" className="block text-xs font-bold text-ink">
                          Subjudul Singkat
                        </label>
                        <input
                          id="proj-subtitle"
                          type="text"
                          value={projectDraft.subtitle}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, subtitle: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-category" className="block text-xs font-bold text-ink">
                          Kategori
                        </label>
                        <input
                          id="proj-category"
                          type="text"
                          value={projectDraft.category}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, category: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-demo-note" className="block text-xs font-bold text-ink">
                          Label Status Demo
                        </label>
                        <input
                          id="proj-demo-note"
                          type="text"
                          value={projectDraft.demoNote}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, demoNote: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="proj-summary" className="block text-xs font-bold text-ink">
                        Ringkasan Singkat
                      </label>
                      <textarea
                        id="proj-summary"
                        rows={2}
                        value={projectDraft.summary}
                        onChange={(event) =>
                          setProjectDraft((prev) => ({ ...prev, summary: event.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-problem" className="block text-xs font-bold text-ink">
                          Masalah Lapangan
                        </label>
                        <textarea
                          id="proj-problem"
                          rows={2}
                          value={projectDraft.problem}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, problem: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-solution" className="block text-xs font-bold text-ink">
                          Arsitektur &amp; Solusi
                        </label>
                        <textarea
                          id="proj-solution"
                          rows={2}
                          value={projectDraft.solution}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, solution: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="proj-role-stack" className="block text-xs font-bold text-ink">
                          Peran &amp; Stack Detail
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
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="proj-access" className="block text-xs font-bold text-ink">
                          Status Akses &amp; Demo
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
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="proj-stack" className="block text-xs font-bold text-ink">
                        Daftar Stack (pisahkan dengan koma)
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
                      <label htmlFor="proj-thumbnail" className="block text-xs font-bold text-ink">
                        Path Thumbnail Proyek (Opsional)
                      </label>
                      <input
                        id="proj-thumbnail"
                        type="text"
                        value={projectDraft.thumbnailPath}
                        onChange={(event) =>
                          setProjectDraft((prev) => ({
                            ...prev,
                            thumbnailPath: event.target.value,
                          }))
                        }
                        placeholder="/images/projects/nama-proyek.webp (kosongkan jika belum ada)"
                        aria-describedby="proj-thumbnail-hint"
                        className={inputClass}
                      />
                      <p id="proj-thumbnail-hint" className="mt-1 text-xs text-ink-muted">
                        Path lokal di /images/ berekstensi .png, .jpg, .jpeg, atau .webp. Biarkan
                        kosong untuk menampilkan slot foto standar.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 pt-1">
                      <label className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          checked={projectDraft.isFeatured}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({
                              ...prev,
                              isFeatured: event.target.checked,
                            }))
                          }
                        />
                        <span>Tampilkan di Featured</span>
                      </label>

                      <label className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-ink">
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
                        />
                        <span>Repo Privat</span>
                      </label>
                    </div>

                    {!projectDraft.isPrivate ? (
                      <div>
                        <label htmlFor="proj-repo" className="block text-xs font-bold text-ink">
                          URL Repositori GitHub (https://)
                        </label>
                        <input
                          id="proj-repo"
                          type="url"
                          value={projectDraft.repoUrl}
                          onChange={(event) =>
                            setProjectDraft((prev) => ({ ...prev, repoUrl: event.target.value }))
                          }
                          placeholder="https://github.com/jovankasd/..."
                          className={inputClass}
                        />
                      </div>
                    ) : null}

                    <div className="rounded-xl border border-line-light bg-surface-muted/50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-xs font-bold text-ink">
                          DIAGRAM ARSITEKTUR ({projectDraft.architectureNodes.length} NODE · MIN 2,
                          MAX 5)
                        </p>
                        {projectDraft.architectureNodes.length < 5 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setProjectDraft((prev) => ({
                                ...prev,
                                architectureNodes: [
                                  ...prev.architectureNodes,
                                  {
                                    step: String(prev.architectureNodes.length + 1).padStart(
                                      2,
                                      '0',
                                    ),
                                    title: '',
                                    subtitle: '',
                                    tone: 'slate',
                                  },
                                ],
                              }))
                            }
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tambah Node</span>
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-3 space-y-2.5">
                        {projectDraft.architectureNodes.map((node, index) => (
                          <div
                            key={`${index}-${node.step}`}
                            className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                          >
                            <input
                              type="text"
                              aria-label={`Judul Node ${index + 1}`}
                              value={node.title}
                              onChange={(event) =>
                                setProjectDraft((prev) => ({
                                  ...prev,
                                  architectureNodes: prev.architectureNodes.map((n, i) =>
                                    i === index ? { ...n, title: event.target.value } : n,
                                  ),
                                }))
                              }
                              placeholder={`Tahap ${index + 1} (contoh: React UI)`}
                              className="min-h-[40px] rounded-lg border border-line-light bg-white px-3 text-xs sm:col-span-5"
                            />
                            <input
                              type="text"
                              aria-label={`Subjudul Node ${index + 1}`}
                              value={node.subtitle}
                              onChange={(event) =>
                                setProjectDraft((prev) => ({
                                  ...prev,
                                  architectureNodes: prev.architectureNodes.map((n, i) =>
                                    i === index ? { ...n, subtitle: event.target.value } : n,
                                  ),
                                }))
                              }
                              placeholder="Keterangan singkat tahap"
                              className="min-h-[40px] rounded-lg border border-line-light bg-white px-3 text-xs sm:col-span-5"
                            />
                            <div className="flex items-center justify-end sm:col-span-2">
                              {projectDraft.architectureNodes.length > 2 ? (
                                <button
                                  type="button"
                                  aria-label={`Hapus Node ${index + 1}`}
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
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line-light bg-white text-ink-secondary hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-xs font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                    >
                      {isBusy ? 'Menyimpan ke GitHub...' : 'Simpan & Publish Proyek'}
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl border border-line-light bg-white p-6 lg:col-span-5">
                  <h2 className="text-lg font-bold text-ink">
                    Daftar Proyek Aktif (src/data/projects.json)
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {projects.map((project, index) => (
                      <li
                        key={project.slug}
                        className="rounded-xl border border-line-light bg-surface-muted/50 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] font-bold text-cobalt">
                              {project.number} · {project.demoNote}
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-ink">{project.title}</p>
                            <p className="font-mono text-[11px] text-ink-secondary">
                              /proyek/{project.slug}
                            </p>
                          </div>
                          <span className="rounded-full border border-line-light bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                            {project.isFeatured ? 'Featured' : 'Arsip'}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProjectSlug(project.slug);
                              setProjectDraft(projectToDraft(project));
                              setErrorMessage(null);
                            }}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Naikkan ${project.title}`}
                            disabled={index === 0 || isBusy}
                            onClick={() => handleMoveProject(index, -1)}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line-light bg-white text-ink disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Turunkan ${project.title}`}
                            disabled={index === projects.length - 1 || isBusy}
                            onClick={() => handleMoveProject(index, 1)}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line-light bg-white text-ink disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteProject(project.slug)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            Hapus
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            ) : (
              <div
                id="panel-certifications"
                role="tabpanel"
                aria-labelledby="tab-certifications"
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <section className="rounded-2xl border border-line-light bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-ink">
                      {editingCertId
                        ? 'Edit Sertifikasi'
                        : 'Tambah Sertifikat Baru (Otomatis Munculkan Modul di Beranda)'}
                    </h2>
                    {editingCertId ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCertId(null);
                          setCertDraft(createEmptyCertDraft());
                          setCertUpload(null);
                        }}
                        className="min-h-[44px] rounded-full border border-line-light px-4 text-xs font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        Batal Edit
                      </button>
                    ) : null}
                  </div>

                  <form onSubmit={handleCertSubmit} className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="cert-title" className="block text-xs font-bold text-ink">
                        Judul Sertifikasi
                      </label>
                      <input
                        id="cert-title"
                        type="text"
                        required
                        value={certDraft.title}
                        onChange={(event) =>
                          setCertDraft((prev) => ({ ...prev, title: event.target.value }))
                        }
                        placeholder="Contoh: Associate Cloud & AI Systems"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cert-issuer" className="block text-xs font-bold text-ink">
                          Lembaga Penerbit
                        </label>
                        <input
                          id="cert-issuer"
                          type="text"
                          required
                          value={certDraft.issuer}
                          onChange={(event) =>
                            setCertDraft((prev) => ({ ...prev, issuer: event.target.value }))
                          }
                          placeholder="Contoh: Dicoding / BNSP"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="cert-year" className="block text-xs font-bold text-ink">
                          Tahun Terbit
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
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cert-cred-id" className="block text-xs font-bold text-ink">
                          ID Kredensial (Opsional)
                        </label>
                        <input
                          id="cert-cred-id"
                          type="text"
                          value={certDraft.credentialId}
                          onChange={(event) =>
                            setCertDraft((prev) => ({ ...prev, credentialId: event.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="cert-verify" className="block text-xs font-bold text-ink">
                          Tautan Verifikasi (Opsional)
                        </label>
                        <input
                          id="cert-verify"
                          type="url"
                          value={certDraft.verifyUrl}
                          onChange={(event) =>
                            setCertDraft((prev) => ({ ...prev, verifyUrl: event.target.value }))
                          }
                          placeholder="https://..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cert-file" className="block text-xs font-bold text-ink">
                        Upload File Gambar Sertifikat (PNG / JPG / WebP, maks. 2 MB)
                      </label>
                      <input
                        id="cert-file"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(event) => handleCertFileChange(event.target.files?.[0] ?? null)}
                        className="mt-1.5 block w-full rounded-xl border border-line-light bg-surface-muted/50 px-3.5 py-2.5 text-xs text-ink"
                      />
                      {certUpload ? (
                        <p className="mt-1.5 font-mono text-xs text-emerald-700">
                          Siap diunggah ke /credentials/{certUpload.safeFileName}
                        </p>
                      ) : certDraft.imagePath ? (
                        <p className="mt-1.5 font-mono text-xs text-ink-secondary">
                          Gambar saat ini: {certDraft.imagePath}
                        </p>
                      ) : null}
                    </div>

                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-xs font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                    >
                      {isBusy ? 'Mengunggah & Mempublikasikan...' : 'Publish Sertifikasi ke GitHub'}
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl border border-line-light bg-white p-6 lg:col-span-5">
                  <h2 className="text-lg font-bold text-ink">Status Modul Sertifikasi di Beranda</h2>
                  <p className="mt-2 rounded-xl border border-line-light bg-surface-muted/60 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                    {certifications.length === 0
                      ? 'Tersembunyi Otomatis (0 sertifikat). Modul sertifikasi dan tautan Navbar akan tampil otomatis segera setelah 1 sertifikat dipublikasikan.'
                      : `Aktif (${certifications.length} sertifikat). Setiap publikasi memperbarui situs statis dan CV PDF otomatis saat build.`}
                  </p>

                  {certifications.length > 0 ? (
                    <ul className="mt-4 space-y-3">
                      {certifications.map((cert) => (
                        <li
                          key={cert.id}
                          className="rounded-xl border border-line-light bg-surface-muted/50 p-4"
                        >
                          <p className="font-mono text-[11px] font-bold text-cobalt">
                            {cert.issuer} · {cert.issuedAt}
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-ink">{cert.title}</p>
                          <p className="font-mono text-[11px] text-ink-secondary">
                            {cert.imagePath}
                          </p>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCertId(cert.id);
                                setCertDraft(certToDraft(cert));
                                setCertUpload(null);
                              }}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteCert(cert.id)}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              </div>
            )}

            <footer className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line-dark bg-carbon px-6 py-4 text-white sm:flex-row sm:items-center">
              <p className="font-mono text-xs text-zinc-300">
                Keamanan: Validasi skema Zod sebelum commit · PAT tidak pernah tertanam di kode
                sumber
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-zinc-600 bg-white px-5 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Hapus Token &amp; Keluar</span>
              </button>
            </footer>
          </main>
        )}
      </div>
    </div>
  );
}

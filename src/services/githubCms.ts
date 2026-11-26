export const PAT_STORAGE_KEY = 'realportofolio_gh_pat';
export const MAX_CERT_IMAGE_BYTES = 2 * 1024 * 1024;

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const ALLOWED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;
const SAFE_REPO_PART_RE = /^[A-Za-z0-9_.-]+$/;
const SAFE_BRANCH_RE = /^[A-Za-z0-9._/-]+$/;
const SAFE_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;

export type GitHubCmsErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'NETWORK'
  | 'API_ERROR';

export class GitHubCmsError extends Error {
  readonly status?: number;
  readonly code: GitHubCmsErrorCode;

  constructor(message: string, options: { code: GitHubCmsErrorCode; status?: number }) {
    super(message);
    this.name = 'GitHubCmsError';
    this.code = options.code;
    this.status = options.status;
  }
}

export interface GitHubCmsConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  fetchImpl?: typeof fetch;
}

export interface CertificateFileInput {
  name: string;
  type: string;
  size: number;
}

export function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getStoredPat(storage?: Storage): string | null {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : undefined);
    const token = target?.getItem(PAT_STORAGE_KEY)?.trim() ?? '';
    return token.length > 0 ? token : null;
  } catch {
    return null;
  }
}

export function saveStoredPat(token: string, storage?: Storage): void {
  const trimmed = token.trim();
  if (!trimmed) {
    throw new GitHubCmsError('Token GitHub PAT tidak boleh kosong.', { code: 'VALIDATION' });
  }
  const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : undefined);
  target?.setItem(PAT_STORAGE_KEY, trimmed);
}

export function clearStoredPat(storage?: Storage): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : undefined);
    target?.removeItem(PAT_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability in restricted browser contexts.
  }
}

export function encodeBytesBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function encodeUtf8Base64(text: string): string {
  return encodeBytesBase64(new TextEncoder().encode(text));
}

export function decodeUtf8Base64(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export async function readFileAsBase64(file: Blob): Promise<string> {
  if (typeof file.arrayBuffer === 'function') {
    const buffer = await file.arrayBuffer();
    return encodeBytesBase64(new Uint8Array(buffer));
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(encodeBytesBase64(new Uint8Array(reader.result)));
        return;
      }
      reject(new GitHubCmsError('Gagal membaca berkas gambar.', { code: 'VALIDATION' }));
    };
    reader.onerror = () => {
      reject(new GitHubCmsError('Gagal membaca berkas gambar.', { code: 'VALIDATION' }));
    };
    reader.readAsArrayBuffer(file);
  });
}

export function validateCertificateImageFile(file: CertificateFileInput): { safeFileName: string } {
  const rawName = file.name.trim();
  if (!rawName || rawName.includes('..') || rawName.includes('/') || rawName.includes('\\')) {
    throw new GitHubCmsError('Nama file gambar sertifikat tidak valid.', { code: 'VALIDATION' });
  }

  const canonicalExt = ALLOWED_IMAGE_MIME_TO_EXT[file.type];
  if (!canonicalExt) {
    throw new GitHubCmsError('Format file harus PNG, JPG, atau WebP.', { code: 'VALIDATION' });
  }

  if (!ALLOWED_IMAGE_EXT_RE.test(rawName)) {
    throw new GitHubCmsError('Ekstensi file harus PNG, JPG, atau WebP.', { code: 'VALIDATION' });
  }

  if (file.size <= 0) {
    throw new GitHubCmsError('Berkas gambar sertifikat kosong.', { code: 'VALIDATION' });
  }

  if (file.size > MAX_CERT_IMAGE_BYTES) {
    throw new GitHubCmsError('Ukuran file gambar sertifikat maksimal 2 MB.', { code: 'VALIDATION' });
  }

  const rawStem = rawName.replace(/\.[^.]+$/, '');
  const normalizedStem = rawStem
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 80);

  const safeStem = normalizedStem || 'sertifikat';
  return { safeFileName: `${safeStem}.${canonicalExt}` };
}

function assertSafeRepoConfig(owner: string, repo: string, branch: string): void {
  if (!SAFE_REPO_PART_RE.test(owner) || owner === '.' || owner === '..') {
    throw new GitHubCmsError('Nama owner GitHub tidak valid.', { code: 'VALIDATION' });
  }
  if (!SAFE_REPO_PART_RE.test(repo) || repo === '.' || repo === '..') {
    throw new GitHubCmsError('Nama repositori GitHub tidak valid.', { code: 'VALIDATION' });
  }
  if (!SAFE_BRANCH_RE.test(branch) || branch.includes('..') || branch.startsWith('/') || branch.endsWith('/')) {
    throw new GitHubCmsError('Nama branch GitHub tidak valid.', { code: 'VALIDATION' });
  }
}

function encodeSafeRepoPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.endsWith('/') || trimmed.includes('\\')) {
    throw new GitHubCmsError('Path berkas repositori tidak valid.', { code: 'VALIDATION' });
  }

  const segments = trimmed.split('/');
  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..' || !SAFE_SEGMENT_RE.test(segment)) {
      throw new GitHubCmsError('Path berkas repositori tidak valid.', { code: 'VALIDATION' });
    }
  }

  return segments.map(encodeURIComponent).join('/');
}

function mapHttpError(status: number): GitHubCmsError {
  if (status === 401) {
    return new GitHubCmsError(
      'Token GitHub tidak valid atau sudah kedaluwarsa (401). Periksa kembali PAT Anda.',
      { code: 'UNAUTHORIZED', status },
    );
  }
  if (status === 403) {
    return new GitHubCmsError(
      'Akses ditolak (403). Pastikan PAT memiliki izin Contents: Read and Write pada repositori ini.',
      { code: 'FORBIDDEN', status },
    );
  }
  if (status === 404) {
    return new GitHubCmsError(
      'Repositori, branch, atau berkas tidak ditemukan (404). Periksa konfigurasi owner/repo/branch.',
      { code: 'NOT_FOUND', status },
    );
  }
  if (status === 409) {
    return new GitHubCmsError(
      'Terjadi konflik versi berkas (409). Muat ulang halaman atau coba simpan ulang tanpa menghapus draf Anda.',
      { code: 'CONFLICT', status },
    );
  }
  return new GitHubCmsError(`Permintaan GitHub API gagal (status ${status}). Coba lagi beberapa saat.`, {
    code: 'API_ERROR',
    status,
  });
}

async function parseJsonRecord(response: Response): Promise<Record<string, unknown>> {
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new GitHubCmsError('Respons GitHub API tidak sesuai format yang diharapkan.', {
      code: 'API_ERROR',
      status: response.status,
    });
  }
  return payload as Record<string, unknown>;
}

export class GitHubCmsClient {
  private readonly token: string;
  private readonly owner: string;
  private readonly repo: string;
  private readonly branch: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: GitHubCmsConfig) {
    const token = config.token.trim();
    const owner = config.owner.trim();
    const repo = config.repo.trim();
    const branch = config.branch.trim();

    if (!token) {
      throw new GitHubCmsError('Token GitHub PAT wajib diisi.', { code: 'VALIDATION' });
    }
    assertSafeRepoConfig(owner, repo, branch);

    this.token = token;
    this.owner = owner;
    this.repo = repo;
    this.branch = branch;
    this.fetchImpl = config.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  private get headers(): Record<string, string> {
    return {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${this.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  private async request(url: string, init: RequestInit): Promise<Response> {
    try {
      return await this.fetchImpl(url, init);
    } catch {
      throw new GitHubCmsError(
        'Gagal terhubung ke GitHub API. Periksa koneksi internet Anda lalu coba lagi.',
        { code: 'NETWORK' },
      );
    }
  }

  async verifyConnection(): Promise<{ login: string; repoFullName: string; defaultBranch: string }> {
    const userRes = await this.request('https://api.github.com/user', {
      method: 'GET',
      headers: this.headers,
    });
    if (!userRes.ok) {
      throw mapHttpError(userRes.status);
    }
    const userData = await parseJsonRecord(userRes);
    const login = typeof userData.login === 'string' ? userData.login : '';
    if (!login) {
      throw new GitHubCmsError('Respons akun GitHub tidak valid.', { code: 'API_ERROR' });
    }

    const repoUrl = `https://api.github.com/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}`;
    const repoRes = await this.request(repoUrl, {
      method: 'GET',
      headers: this.headers,
    });
    if (!repoRes.ok) {
      throw mapHttpError(repoRes.status);
    }
    const repoData = await parseJsonRecord(repoRes);
    const repoFullName =
      typeof repoData.full_name === 'string' ? repoData.full_name : `${this.owner}/${this.repo}`;
    const defaultBranch =
      typeof repoData.default_branch === 'string' ? repoData.default_branch : this.branch;

    return { login, repoFullName, defaultBranch };
  }

  private async fetchFileSha(repoPath: string): Promise<string | null> {
    const encodedPath = encodeSafeRepoPath(repoPath);
    const url = `https://api.github.com/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(this.branch)}`;

    const res = await this.request(url, {
      method: 'GET',
      headers: this.headers,
    });

    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw mapHttpError(res.status);
    }

    const data = await parseJsonRecord(res);
    return typeof data.sha === 'string' ? data.sha : null;
  }

  private async putBase64File(
    repoPath: string,
    base64Content: string,
    message: string,
  ): Promise<{ sha: string; commitUrl?: string }> {
    const encodedPath = encodeSafeRepoPath(repoPath);
    const sha = await this.fetchFileSha(repoPath);

    const url = `https://api.github.com/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}/contents/${encodedPath}`;
    const payload: Record<string, string> = {
      message: message.trim() || `chore(kelola): update ${repoPath}`,
      content: base64Content.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, ''),
      branch: this.branch,
    };
    if (sha) {
      payload.sha = sha;
    }

    const res = await this.request(url, {
      method: 'PUT',
      headers: {
        ...this.headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw mapHttpError(res.status);
    }

    const result = await parseJsonRecord(res);
    const contentObj =
      result.content && typeof result.content === 'object'
        ? (result.content as Record<string, unknown>)
        : null;
    const commitObj =
      result.commit && typeof result.commit === 'object'
        ? (result.commit as Record<string, unknown>)
        : null;

    return {
      sha: typeof contentObj?.sha === 'string' ? contentObj.sha : sha ?? '',
      commitUrl: typeof commitObj?.html_url === 'string' ? commitObj.html_url : undefined,
    };
  }

  async commitJsonFile(
    path: string,
    data: unknown,
    message: string,
  ): Promise<{ sha: string; commitUrl?: string }> {
    const serialized = `${JSON.stringify(data, null, 2)}\n`;
    const base64Content = encodeUtf8Base64(serialized);
    return this.putBase64File(path, base64Content, message);
  }

  async uploadCertificateImage(
    fileName: string,
    base64Content: string,
    message?: string,
  ): Promise<{ imagePath: string; sha: string }> {
    const trimmed = fileName.trim();
    if (
      !trimmed ||
      trimmed.includes('..') ||
      trimmed.includes('/') ||
      trimmed.includes('\\') ||
      !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i.test(trimmed)
    ) {
      throw new GitHubCmsError('Nama file sertifikat tidak valid untuk diunggah.', {
        code: 'VALIDATION',
      });
    }

    const repoPath = `public/credentials/${trimmed}`;
    const result = await this.putBase64File(
      repoPath,
      base64Content,
      message ?? `chore(kelola): upload certificate ${trimmed}`,
    );

    return {
      imagePath: `/credentials/${trimmed}`,
      sha: result.sha,
    };
  }
}

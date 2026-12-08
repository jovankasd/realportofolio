export const PAT_STORAGE_KEY = 'realportofolio_gh_pat';
const MAX_CERT_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_PROJECT_THUMBNAIL_BYTES = 4 * 1024 * 1024;

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const ALLOWED_JSON_PATHS = new Set([
  'src/data/projects.json',
  'src/data/certifications.json',
  'src/data/profile.json',
]);

const ALLOWED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;
const SAFE_REPO_PART_RE = /^[A-Za-z0-9_.-]+$/;
const SAFE_BRANCH_RE = /^[A-Za-z0-9._/-]+$/;
const SAFE_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;

type GitHubCmsErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'NETWORK'
  | 'API_ERROR';

class GitHubCmsError extends Error {
  readonly status?: number;
  readonly code: GitHubCmsErrorCode;

  constructor(message: string, options: { code: GitHubCmsErrorCode; status?: number }) {
    super(message);
    this.name = 'GitHubCmsError';
    this.code = options.code;
    this.status = options.status;
  }
}

interface GitHubCmsConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  fetchImpl?: typeof fetch;
}

interface CertificateFileInput {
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

function encodeBytesBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function decodeBase64Bytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function hasValidImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return true;
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

export function encodeUtf8Base64(text: string): string {
  return encodeBytesBase64(new TextEncoder().encode(text));
}

export function decodeUtf8Base64(b64: string): string {
  return new TextDecoder().decode(decodeBase64Bytes(b64));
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

function validateRasterImageFile(
  file: CertificateFileInput,
  options: {
    maxBytes: number;
    maxLabel: string;
    defaultStem: string;
    itemLabel: string;
    slugPrefix?: string;
  },
): { safeFileName: string } {
  const rawName = file.name.trim();
  if (!rawName || rawName.includes('..') || rawName.includes('/') || rawName.includes('\\')) {
    throw new GitHubCmsError(`Nama file gambar ${options.itemLabel} tidak valid.`, {
      code: 'VALIDATION',
    });
  }

  const canonicalExt = ALLOWED_IMAGE_MIME_TO_EXT[file.type];
  if (!canonicalExt) {
    throw new GitHubCmsError('Format file harus PNG, JPG, atau WebP.', { code: 'VALIDATION' });
  }

  if (!ALLOWED_IMAGE_EXT_RE.test(rawName)) {
    throw new GitHubCmsError('Ekstensi file harus PNG, JPG, atau WebP.', { code: 'VALIDATION' });
  }

  if (file.size <= 0) {
    throw new GitHubCmsError(`Berkas gambar ${options.itemLabel} kosong.`, { code: 'VALIDATION' });
  }

  if (file.size > options.maxBytes) {
    throw new GitHubCmsError(
      `Ukuran file gambar ${options.itemLabel} maksimal ${options.maxLabel}.`,
      { code: 'VALIDATION' },
    );
  }

  const rawStem = rawName.replace(/\.[^.]+$/, '');
  const normalizedStem = rawStem
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/\.{2,}/g, '.')
    .slice(0, 80)
    .replace(/^[-.]+|[-.]+$/g, '');

  let safeStem = normalizedStem || options.defaultStem;

  const cleanPrefix = options.slugPrefix?.trim().toLowerCase() ?? '';
  if (
    cleanPrefix &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanPrefix) &&
    safeStem !== cleanPrefix &&
    !safeStem.startsWith(`${cleanPrefix}-`)
  ) {
    const combined = `${cleanPrefix}-${safeStem}`.slice(0, 80).replace(/[-.]+$/, '');
    safeStem = combined || cleanPrefix;
  }

  return { safeFileName: `${safeStem}.${canonicalExt}` };
}

export function validateCertificateImageFile(file: CertificateFileInput): { safeFileName: string } {
  return validateRasterImageFile(file, {
    maxBytes: MAX_CERT_IMAGE_BYTES,
    maxLabel: '2 MB',
    defaultStem: 'sertifikat',
    itemLabel: 'sertifikat',
  });
}

export function validateProjectThumbnailFile(
  file: CertificateFileInput,
  slugPrefix?: string,
): { safeFileName: string } {
  return validateRasterImageFile(file, {
    maxBytes: MAX_PROJECT_THUMBNAIL_BYTES,
    maxLabel: '4 MB',
    defaultStem: 'project-preview',
    itemLabel: 'proyek',
    slugPrefix,
  });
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

function assertAllowedJsonPath(path: string): string {
  const trimmed = path.trim();
  encodeSafeRepoPath(trimmed);
  if (!ALLOWED_JSON_PATHS.has(trimmed)) {
    throw new GitHubCmsError('Path berkas data JSON tidak diizinkan.', { code: 'VALIDATION' });
  }
  return trimmed;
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

  async verifyConnection(): Promise<{ login: string; repoFullName: string }> {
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

    return { login, repoFullName };
  }

  async getJsonFile<T = unknown>(path: string): Promise<{ data: T; sha: string } | null> {
    const safePath = assertAllowedJsonPath(path);
    const encodedPath = encodeSafeRepoPath(safePath);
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

    const record = await parseJsonRecord(res);
    const sha = typeof record.sha === 'string' ? record.sha : '';
    const content = typeof record.content === 'string' ? record.content : '';
    if (!sha || !content) {
      return null;
    }

    const decoded = decodeUtf8Base64(content);
    return { data: JSON.parse(decoded) as T, sha };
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
    expectedSha?: string,
  ): Promise<{ sha: string }> {
    const encodedPath = encodeSafeRepoPath(repoPath);
    const sha = expectedSha !== undefined ? expectedSha : await this.fetchFileSha(repoPath);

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

    return {
      sha: typeof contentObj?.sha === 'string' ? contentObj.sha : sha ?? '',
    };
  }

  async commitJsonFile(
    path: string,
    data: unknown,
    message: string,
    expectedSha?: string,
  ): Promise<{ sha: string }> {
    const safePath = assertAllowedJsonPath(path);
    const serialized = `${JSON.stringify(data, null, 2)}\n`;
    const base64Content = encodeUtf8Base64(serialized);
    return this.putBase64File(safePath, base64Content, message, expectedSha);
  }

  private async uploadRasterImage(
    repoDir: string,
    publicPrefix: string,
    fileName: string,
    base64Content: string,
    options: {
      maxBytes: number;
      maxLabel: string;
      itemLabel: string;
      commitMessage: string;
    },
  ): Promise<{ publicPath: string; sha: string }> {
    const trimmed = fileName.trim();
    if (
      !trimmed ||
      trimmed.includes('..') ||
      trimmed.includes('/') ||
      trimmed.includes('\\') ||
      !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i.test(trimmed)
    ) {
      throw new GitHubCmsError(`Nama file ${options.itemLabel} tidak valid untuk diunggah.`, {
        code: 'VALIDATION',
      });
    }

    let decodedBytes: Uint8Array;
    try {
      decodedBytes = decodeBase64Bytes(base64Content);
    } catch {
      throw new GitHubCmsError('Konten gambar Base64 tidak valid.', { code: 'VALIDATION' });
    }

    if (decodedBytes.byteLength <= 0 || decodedBytes.byteLength > options.maxBytes) {
      throw new GitHubCmsError(
        `Ukuran file gambar ${options.itemLabel} maksimal ${options.maxLabel}.`,
        { code: 'VALIDATION' },
      );
    }

    if (!hasValidImageMagicBytes(decodedBytes)) {
      throw new GitHubCmsError('Isi berkas bukan gambar PNG, JPG, atau WebP yang valid.', {
        code: 'VALIDATION',
      });
    }

    const repoPath = `${repoDir}/${trimmed}`;
    const result = await this.putBase64File(repoPath, base64Content, options.commitMessage);

    return {
      publicPath: `${publicPrefix}/${trimmed}`,
      sha: result.sha,
    };
  }

  async uploadCertificateImage(
    fileName: string,
    base64Content: string,
    message?: string,
  ): Promise<{ imagePath: string; sha: string }> {
    const { publicPath, sha } = await this.uploadRasterImage(
      'public/credentials',
      '/credentials',
      fileName,
      base64Content,
      {
        maxBytes: MAX_CERT_IMAGE_BYTES,
        maxLabel: '2 MB',
        itemLabel: 'sertifikat',
        commitMessage: message ?? `chore(kelola): upload certificate ${fileName.trim()}`,
      },
    );

    return {
      imagePath: publicPath,
      sha,
    };
  }

  async uploadProjectThumbnail(
    fileName: string,
    base64Content: string,
    message?: string,
  ): Promise<{ thumbnailPath: string; sha: string }> {
    const { publicPath, sha } = await this.uploadRasterImage(
      'public/images/projects',
      '/images/projects',
      fileName,
      base64Content,
      {
        maxBytes: MAX_PROJECT_THUMBNAIL_BYTES,
        maxLabel: '4 MB',
        itemLabel: 'proyek',
        commitMessage: message ?? `chore(kelola): upload project thumbnail ${fileName.trim()}`,
      },
    );

    return {
      thumbnailPath: publicPath,
      sha,
    };
  }
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearStoredPat,
  decodeUtf8Base64,
  encodeUtf8Base64,
  getStoredPat,
  GitHubCmsClient,
  PAT_STORAGE_KEY,
  saveStoredPat,
  validateCertificateImageFile,
  validateProjectThumbnailFile,
} from '../githubCms';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('UTF-8 Base64 encoding', () => {
  it('round-trips non-ASCII UTF-8 strings (em-dash, middle dot, Indonesian text) without corruption', () => {
    const sample = 'SPK Bansos Hibrida — Deterministic SAW · Gemini XAI · Evaluasi Warga';
    const encoded = encodeUtf8Base64(sample);
    expect(encoded).toMatch(/^[A-Za-z0-9+/=]+$/);
    expect(decodeUtf8Base64(encoded)).toBe(sample);
  });
});

describe('PAT sessionStorage isolation', () => {
  it('stores GitHub PAT exclusively in sessionStorage and never writes to localStorage', () => {
    saveStoredPat('ghp_test_session_only_token');

    expect(window.sessionStorage.getItem(PAT_STORAGE_KEY)).toBe('ghp_test_session_only_token');
    expect(getStoredPat()).toBe('ghp_test_session_only_token');
    expect(window.localStorage.getItem(PAT_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.length).toBe(0);

    clearStoredPat();
    expect(getStoredPat()).toBeNull();
    expect(window.sessionStorage.getItem(PAT_STORAGE_KEY)).toBeNull();
  });
});

describe('Certificate image validation guardrails', () => {
  it('accepts valid PNG, JPG, and WebP files <= 2 MB and normalizes safe filenames', () => {
    expect(
      validateCertificateImageFile({ name: 'Sertifikat AI 2026.PNG', type: 'image/png', size: 512_000 }),
    ).toEqual({ safeFileName: 'sertifikat-ai-2026.png' });

    expect(
      validateCertificateImageFile({ name: 'dicoding_cloud.jpeg', type: 'image/jpeg', size: 1_500_000 }),
    ).toEqual({ safeFileName: 'dicoding_cloud.jpg' });

    expect(
      validateCertificateImageFile({ name: 'bnsp-web.webp', type: 'image/webp', size: 2 * 1024 * 1024 }),
    ).toEqual({ safeFileName: 'bnsp-web.webp' });
  });

  it('rejects non-image/SVG/executable files, path traversal names, and files > 2 MB before calling GitHub API', () => {
    expect(() =>
      validateCertificateImageFile({ name: 'hack.svg', type: 'image/svg+xml', size: 1024 }),
    ).toThrow(/PNG, JPG, atau WebP/i);

    expect(() =>
      validateCertificateImageFile({ name: 'payload.exe', type: 'application/octet-stream', size: 1024 }),
    ).toThrow(/PNG, JPG, atau WebP/i);

    expect(() =>
      validateCertificateImageFile({ name: 'spoof.svg', type: 'image/png', size: 1024 }),
    ).toThrow(/ekstensi|PNG, JPG, atau WebP/i);

    expect(() =>
      validateCertificateImageFile({ name: '../escape.png', type: 'image/png', size: 1024 }),
    ).toThrow(/nama file|tidak valid/i);

    expect(() =>
      validateCertificateImageFile({ name: 'big.png', type: 'image/png', size: 3 * 1024 * 1024 }),
    ).toThrow(/2 MB/i);
  });

  it('validates project thumbnail files <= 4 MB, applies slug prefix cleanly, and rejects unsafe files', () => {
    expect(
      validateProjectThumbnailFile(
        { name: 'Screenshot Dashboard.PNG', type: 'image/png', size: 3 * 1024 * 1024 },
        'dealer-pro',
      ),
    ).toEqual({ safeFileName: 'dealer-pro-screenshot-dashboard.png' });

    expect(
      validateProjectThumbnailFile(
        { name: 'dealer-pro-cover.webp', type: 'image/webp', size: 1_000_000 },
        'dealer-pro',
      ),
    ).toEqual({ safeFileName: 'dealer-pro-cover.webp' });

    expect(() =>
      validateProjectThumbnailFile(
        { name: 'xss.svg', type: 'image/svg+xml', size: 1024 },
        'dealer-pro',
      ),
    ).toThrow(/PNG, JPG, atau WebP/i);

    expect(() =>
      validateProjectThumbnailFile(
        { name: 'huge.png', type: 'image/png', size: 5 * 1024 * 1024 },
        'dealer-pro',
      ),
    ).toThrow(/4 MB/i);
  });
});

describe('GitHubCmsClient Contents API operations & error mapping', () => {
  it('fetches latest file SHA before PUT and commits UTF-8 Base64 JSON payload', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ sha: 'sha-latest-999' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          content: { sha: 'sha-new-1000' },
          commit: { html_url: 'https://github.com/jovankasd/realportofolio/commit/abc' },
        }),
      });

    const client = new GitHubCmsClient({
      token: 'ghp_test',
      owner: 'jovankasd',
      repo: 'realportofolio',
      branch: 'main',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const payload = [{ id: 'c1', note: 'Sertifikasi — 2026 · Valid' }];
    const result = await client.commitJsonFile(
      'src/data/certifications.json',
      payload,
      'chore(kelola): update certifications',
    );

    expect(result.sha).toBe('sha-new-1000');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [getUrl, getInit] = fetchMock.mock.calls[0];
    expect(getUrl).toBe(
      'https://api.github.com/repos/jovankasd/realportofolio/contents/src/data/certifications.json?ref=main',
    );
    expect((getInit as RequestInit).method).toBe('GET');

    const [putUrl, putInit] = fetchMock.mock.calls[1];
    expect(putUrl).toBe(
      'https://api.github.com/repos/jovankasd/realportofolio/contents/src/data/certifications.json',
    );
    expect((putInit as RequestInit).method).toBe('PUT');
    const body = JSON.parse(String((putInit as RequestInit).body));
    expect(body.sha).toBe('sha-latest-999');
    expect(body.branch).toBe('main');
    expect(JSON.parse(decodeUtf8Base64(body.content))).toEqual(payload);
  });

  it('surfaces friendly Indonesian errors for 401, 403, and 409 status codes', async () => {
    const makeClient = (responses: Array<{ ok: boolean; status: number; json: () => Promise<unknown> }>) => {
      const fetchMock = vi.fn();
      for (const res of responses) {
        fetchMock.mockResolvedValueOnce(res);
      }
      return new GitHubCmsClient({
        token: 'ghp_test',
        owner: 'jovankasd',
        repo: 'realportofolio',
        branch: 'main',
        fetchImpl: fetchMock as unknown as typeof fetch,
      });
    };

    const client401 = makeClient([
      { ok: false, status: 401, json: async () => ({ message: 'Bad credentials' }) },
    ]);
    await expect(
      client401.commitJsonFile('src/data/certifications.json', [], 'chore: test'),
    ).rejects.toThrow(/token.*tidak valid|kedaluwarsa|401/i);

    const client403 = makeClient([
      { ok: true, status: 200, json: async () => ({ sha: 'sha-1' }) },
      { ok: false, status: 403, json: async () => ({ message: 'Forbidden' }) },
    ]);
    await expect(
      client403.commitJsonFile('src/data/certifications.json', [], 'chore: test'),
    ).rejects.toThrow(/akses ditolak|izin.*contents|403/i);

    const client409 = makeClient([
      { ok: true, status: 200, json: async () => ({ sha: 'sha-123' }) },
      { ok: false, status: 409, json: async () => ({ message: 'conflict' }) },
    ]);
    await expect(
      client409.commitJsonFile('src/data/certifications.json', [], 'chore: test'),
    ).rejects.toThrow(/konflik versi|muat ulang/i);
  });

  it('uploads certificate images to public/credentials/ and rejects unsafe paths', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ message: 'Not Found' }) })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ content: { sha: 'img-sha-1' } }),
      });

    const client = new GitHubCmsClient({
      token: 'ghp_test',
      owner: 'jovankasd',
      repo: 'realportofolio',
      branch: 'main',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const uploaded = await client.uploadCertificateImage('cert-ai-2026.png', 'iVBORw0KGgo=');
    expect(uploaded).toEqual({
      imagePath: '/credentials/cert-ai-2026.png',
      sha: 'img-sha-1',
    });

    await expect(
      client.commitJsonFile('../secrets.json', {}, 'bad path'),
    ).rejects.toThrow(/path|tidak valid/i);

    await expect(
      client.commitJsonFile('package.json', {}, 'disallowed json path'),
    ).rejects.toThrow(/tidak diizinkan/i);

    await expect(
      client.uploadCertificateImage('spoof.png', encodeUtf8Base64('<svg onload="alert(1)"></svg>')),
    ).rejects.toThrow(/PNG, JPG, atau WebP/i);
  });

  it('uploads project thumbnails to public/images/projects/ and enforces image magic bytes', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ message: 'Not Found' }) })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ content: { sha: 'thumb-sha-1' } }),
      });

    const client = new GitHubCmsClient({
      token: 'ghp_test',
      owner: 'jovankasd',
      repo: 'realportofolio',
      branch: 'main',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const uploaded = await client.uploadProjectThumbnail('dealer-pro-preview.png', 'iVBORw0KGgo=');
    expect(uploaded).toEqual({
      thumbnailPath: '/images/projects/dealer-pro-preview.png',
      sha: 'thumb-sha-1',
    });
    expect(fetchMock.mock.calls[1][0]).toBe(
      'https://api.github.com/repos/jovankasd/realportofolio/contents/public/images/projects/dealer-pro-preview.png',
    );

    await expect(
      client.uploadProjectThumbnail('bad.png', encodeUtf8Base64('<svg></svg>')),
    ).rejects.toThrow(/PNG, JPG, atau WebP/i);
  });
});

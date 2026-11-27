import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import projectsRaw from '../../data/projects.json';
import { decodeUtf8Base64, encodeUtf8Base64, PAT_STORAGE_KEY } from '../../services/githubCms';
import { KelolaPage } from '../KelolaPage';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  document.querySelectorAll('meta[name="robots"]').forEach((el) => el.remove());
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderKelola() {
  return render(
    <MemoryRouter initialEntries={['/kelola']}>
      <KelolaPage />
    </MemoryRouter>,
  );
}

describe('KelolaPage', () => {
  it('injects meta robots noindex, nofollow on mount and cleans it up on unmount', () => {
    const { unmount } = renderKelola();

    const meta = document.querySelector('meta[name="robots"]');
    expect(meta).not.toBeNull();
    expect(meta).toHaveAttribute('content', 'noindex, nofollow');

    unmount();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('connects with GitHub PAT stored only in sessionStorage, syncs live repo JSON, validates Zod forms, commits updates, and clears token on logout', async () => {
    const fetchMock = vi
      .fn()
      // verifyConnection: GET /user
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ login: 'jovankasd' }),
      })
      // verifyConnection: GET /repos/jovankasd/realportofolio
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ full_name: 'jovankasd/realportofolio', default_branch: 'main' }),
      })
      // syncRemoteData: GET src/data/projects.json
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-proj-1',
          content: encodeUtf8Base64(JSON.stringify(projectsRaw)),
        }),
      })
      // syncRemoteData: GET src/data/certifications.json
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-cert-1',
          content: encodeUtf8Base64('[]'),
        }),
      })
      // commitJsonFile (projects): PUT with synced sha-proj-1
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ content: { sha: 'sha-proj-2' } }),
      })
      // uploadCertificateImage: GET SHA (404 new)
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Not Found' }),
      })
      // uploadCertificateImage: PUT image
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ content: { sha: 'sha-img-1' } }),
      })
      // commitJsonFile (certifications): PUT with synced sha-cert-1
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ content: { sha: 'sha-cert-2' } }),
      });

    vi.stubGlobal('fetch', fetchMock);

    try {
      renderKelola();

      const patInput = screen.getByLabelText(/GitHub Personal Access Token/i);
      fireEvent.change(patInput, { target: { value: 'ghp_valid_token_123' } });
      fireEvent.click(screen.getByRole('button', { name: /Hubungkan Token GitHub/i }));

      await waitFor(() => {
        expect(screen.getByText(/Token Terhubung/i)).toBeInTheDocument();
      });

      expect(window.sessionStorage.getItem(PAT_STORAGE_KEY)).toBe('ghp_valid_token_123');
      expect(window.localStorage.length).toBe(0);

      expect(screen.getByText('SPK Bansos Hibrida')).toBeInTheDocument();
      expect(screen.getByText('Dealer Pro')).toBeInTheDocument();
      expect(screen.getByText('Asisten RT 003')).toBeInTheDocument();
      expect(screen.getByText('Sentimen IndoBERT')).toBeInTheDocument();

      // Test Zod validation rejection on invalid slug before calling PUT on GitHub API
      fireEvent.change(screen.getByLabelText(/Slug Proyek/i), { target: { value: 'INVALID SLUG!!' } });
      fireEvent.change(screen.getByLabelText(/Judul Proyek/i), { target: { value: 'Proyek Baru' } });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/kebab-case|validasi/i);
      });
      // Only the 4 read-only connect+sync GET requests were fired; 0 PUT requests
      expect(fetchMock).toHaveBeenCalledTimes(4);

      const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
      fireEvent.click(editButtons[0]);
      fireEvent.change(screen.getByLabelText(/Ringkasan Singkat/i), {
        target: { value: 'Ringkasan terbarui untuk SPK Bansos deterministik dan aman privasi.' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(screen.getByText(/projects\.json berhasil dipublikasikan/i)).toBeInTheDocument();
      });
      expect(fetchMock).toHaveBeenCalledTimes(5);

      fireEvent.click(screen.getByRole('tab', { name: /Sertifikasi & Kredensial/i }));
      expect(screen.getByText(/Tersembunyi Otomatis \(0 sertifikat\)/i)).toBeInTheDocument();

      const fileInput = screen.getByLabelText(/Upload File Gambar Sertifikat/i);
      const badFile = new File(['<svg></svg>'], 'evil.svg', { type: 'image/svg+xml' });
      fireEvent.change(fileInput, { target: { files: [badFile] } });
      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/PNG, JPG, atau WebP/i);
      });

      const goodFile = new File([new Uint8Array([137, 80, 78, 71])], 'cert-cloud-2026.png', {
        type: 'image/png',
      });
      fireEvent.change(fileInput, { target: { files: [goodFile] } });
      fireEvent.change(screen.getByLabelText(/Judul Sertifikasi/i), {
        target: { value: 'Associate Cloud & AI Systems' },
      });
      fireEvent.change(screen.getByLabelText(/Lembaga Penerbit/i), {
        target: { value: 'Dicoding Indonesia' },
      });
      fireEvent.change(screen.getByLabelText(/Tahun Terbit/i), {
        target: { value: '2026' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Publish Sertifikasi ke GitHub/i }));

      await waitFor(() => {
        expect(screen.getByText(/certifications\.json berhasil dipublikasikan/i)).toBeInTheDocument();
      });
      expect(screen.getByText('Associate Cloud & AI Systems')).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(8);

      fireEvent.click(screen.getByRole('button', { name: /Hapus Token & Keluar/i }));
      expect(window.sessionStorage.getItem(PAT_STORAGE_KEY)).toBeNull();
      expect(screen.getByLabelText(/GitHub Personal Access Token/i)).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('syncs existing remote certifications on session restore and preserves user form draft on 409 Conflict', async () => {
    window.sessionStorage.setItem(PAT_STORAGE_KEY, 'ghp_existing_session');
    const existingRemoteCerts = [
      {
        id: 'cert-existing-1',
        title: 'Sertifikat Remote Sebelumnya',
        issuer: 'BNSP',
        issuedAt: '2026',
        imagePath: '/credentials/bnsp-1.png',
      },
    ];
    const fetchMock = vi
      .fn()
      // mount syncRemoteData: GET projects.json
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-proj-remote',
          content: encodeUtf8Base64(JSON.stringify(projectsRaw)),
        }),
      })
      // mount syncRemoteData: GET certifications.json (already has 1 cert on GitHub!)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-cert-remote',
          content: encodeUtf8Base64(JSON.stringify(existingRemoteCerts)),
        }),
      })
      // PUT projects.json -> 409 Conflict
      .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ message: 'conflict' }) });

    vi.stubGlobal('fetch', fetchMock);
    try {
      renderKelola();

      await waitFor(() => {
        expect(screen.getByRole('tab', { name: /1 · Aktif di Beranda/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);
      const summaryInput = screen.getByLabelText(/Ringkasan Singkat/i);
      const draftSummary = 'Draf ringkasan penting yang tidak boleh hilang saat 409.';
      fireEvent.change(summaryInput, { target: { value: draftSummary } });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/konflik versi|409/i);
      });
      expect(summaryInput).toHaveValue(draftSummary);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('validates optional project thumbnailPath in /kelola, persists valid paths, and omits blank values on commit', async () => {
    window.sessionStorage.setItem(PAT_STORAGE_KEY, 'ghp_existing_session');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-proj-1',
          content: encodeUtf8Base64(JSON.stringify(projectsRaw)),
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-cert-1',
          content: encodeUtf8Base64('[]'),
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ content: { sha: 'sha-proj-2' } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ content: { sha: 'sha-proj-3' } }),
      });

    vi.stubGlobal('fetch', fetchMock);
    try {
      renderKelola();

      await waitFor(() => {
        expect(screen.getByText('SPK Bansos Hibrida')).toBeInTheDocument();
      });

      const thumbInput = screen.getByLabelText(/Path Thumbnail Proyek/i);
      expect(thumbInput).toHaveAttribute('type', 'text');
      expect(thumbInput).not.toBeRequired();

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);
      fireEvent.change(thumbInput, { target: { value: '/images/../secret.png' } });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/thumbnailPath/i);
      });
      expect(fetchMock).toHaveBeenCalledTimes(2);

      fireEvent.change(thumbInput, { target: { value: '/images/projects/spk-bansos.webp' } });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(3);
      });
      const firstPutBody = JSON.parse(String(fetchMock.mock.calls[2][1].body));
      const firstSavedProjects = JSON.parse(decodeUtf8Base64(firstPutBody.content));
      expect(firstSavedProjects[0].thumbnailPath).toBe('/images/projects/spk-bansos.webp');

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);
      expect(thumbInput).toHaveValue('/images/projects/spk-bansos.webp');
      fireEvent.change(thumbInput, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Simpan & Publish Proyek/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(4);
      });
      const secondPutBody = JSON.parse(String(fetchMock.mock.calls[3][1].body));
      const secondSavedProjects = JSON.parse(decodeUtf8Base64(secondPutBody.content));
      expect('thumbnailPath' in secondSavedProjects[0]).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

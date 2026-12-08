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
      fireEvent.click(screen.getByRole('button', { name: /Connect GitHub Token/i }));

      await waitFor(() => {
        expect(screen.getByText(/Connected · jovankasd\/realportofolio/i)).toBeInTheDocument();
      });

      expect(window.sessionStorage.getItem(PAT_STORAGE_KEY)).toBe('ghp_valid_token_123');
      expect(window.localStorage.length).toBe(0);

      expect(screen.getByText('SPK Bansos Hibrida')).toBeInTheDocument();
      expect(screen.getByText('Dealer Pro')).toBeInTheDocument();
      expect(screen.getByText('Asisten RT 003')).toBeInTheDocument();
      expect(screen.getByText('Sentimen IndoBERT')).toBeInTheDocument();

      // Test Zod validation rejection on invalid slug before calling PUT on GitHub API
      fireEvent.change(screen.getByLabelText(/Project Slug/i), { target: { value: 'INVALID SLUG!!' } });
      fireEvent.change(screen.getByLabelText(/Project Title/i), { target: { value: 'New Project' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Publish Project/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/kebab-case|validation/i);
      });
      // Only the 4 read-only connect+sync GET requests were fired; 0 PUT requests
      expect(fetchMock).toHaveBeenCalledTimes(4);

      const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
      fireEvent.click(editButtons[0]);
      fireEvent.change(screen.getByLabelText(/Short Summary/i), {
        target: { value: 'Updated deterministic summary for SPK Bansos Hibrida.' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Save & Publish Project/i }));

      await waitFor(() => {
        expect(screen.getByText(/Published src\/data\/projects\.json to GitHub/i)).toBeInTheDocument();
      });
      expect(fetchMock).toHaveBeenCalledTimes(5);

      fireEvent.click(screen.getByRole('tab', { name: /Certifications/i }));
      expect(screen.getByText(/Auto-hidden \(0 certifications\)/i)).toBeInTheDocument();

      const fileInput = screen.getByLabelText(/Upload Certificate Image/i);
      const badFile = new File(['<svg></svg>'], 'evil.svg', { type: 'image/svg+xml' });
      fireEvent.change(fileInput, { target: { files: [badFile] } });
      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/PNG, JPG, atau WebP/i);
      });

      const goodFile = new File([new Uint8Array([137, 80, 78, 71])], 'cert-cloud-2026.png', {
        type: 'image/png',
      });
      fireEvent.change(fileInput, { target: { files: [goodFile] } });
      fireEvent.change(screen.getByLabelText(/Certification Title/i), {
        target: { value: 'Associate Cloud & AI Systems' },
      });
      fireEvent.change(screen.getByLabelText(/Issuing Organization/i), {
        target: { value: 'Dicoding Indonesia' },
      });
      fireEvent.change(screen.getByLabelText(/Issue Year/i), {
        target: { value: '2026' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Publish Certification to GitHub/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/Published src\/data\/certifications\.json to GitHub/i),
        ).toBeInTheDocument();
      });
      expect(screen.getByText('Associate Cloud & AI Systems')).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(8);

      fireEvent.click(screen.getByRole('button', { name: /Clear Token & Sign Out/i }));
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
        title: 'Existing Remote Certificate',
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
        expect(screen.getByRole('tab', { name: /1 · Active on homepage/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);
      const summaryInput = screen.getByLabelText(/Short Summary/i);
      const draftSummary = 'Important draft summary that must survive a 409 conflict.';
      fireEvent.change(summaryInput, { target: { value: draftSummary } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Publish Project/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/konflik versi|409/i);
      });
      expect(summaryInput).toHaveValue(draftSummary);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('uploads project screenshots directly via file button in /kelola, persists thumbnailPath, and reverts to schematic on clear', async () => {
    window.sessionStorage.setItem(PAT_STORAGE_KEY, 'ghp_existing_session');
    const createObjectUrlSpy = vi.fn(() => 'blob:project-preview-1');
    const revokeObjectUrlSpy = vi.fn();
    const originalCreateObjectUrl = URL.createObjectURL;
    const originalRevokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = createObjectUrlSpy;
    URL.revokeObjectURL = revokeObjectUrlSpy;

    const fetchMock = vi
      .fn()
      // mount sync: GET projects.json
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-proj-1',
          content: encodeUtf8Base64(JSON.stringify(projectsRaw)),
        }),
      })
      // mount sync: GET certifications.json
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sha: 'sha-cert-1',
          content: encodeUtf8Base64('[]'),
        }),
      })
      // uploadProjectThumbnail: GET existing SHA (404 new)
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Not Found' }),
      })
      // uploadProjectThumbnail: PUT public/images/projects/...
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ content: { sha: 'sha-thumb-1' } }),
      })
      // commitJsonFile: PUT projects.json with thumbnailPath
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ content: { sha: 'sha-proj-2' } }),
      })
      // commitJsonFile: PUT projects.json after reverting to schematic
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

      expect(screen.queryByLabelText(/Project Thumbnail Path/i)).toBeNull();
      expect(screen.getByRole('button', { name: /Upload image/i })).toBeInTheDocument();

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);

      const fileInput = screen.getByLabelText(/Upload project image/i);
      const badFile = new File(['<svg></svg>'], 'evil.svg', { type: 'image/svg+xml' });
      fireEvent.change(fileInput, { target: { files: [badFile] } });

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/PNG, JPG, atau WebP/i);
      });
      expect(fetchMock).toHaveBeenCalledTimes(2);

      const goodFile = new File([new Uint8Array([137, 80, 78, 71])], 'dashboard.png', {
        type: 'image/png',
      });
      fireEvent.change(fileInput, { target: { files: [goodFile] } });

      expect(
        screen.getByText(
          /Ready to upload · \/images\/projects\/spk-bansos-jurangmangu-barat-dashboard\.png/i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Replace image/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Use schematic/i })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Save & Publish Project/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(5);
      });
      expect(fetchMock.mock.calls[3][0]).toBe(
        'https://api.github.com/repos/jovankasd/realportofolio/contents/public/images/projects/spk-bansos-jurangmangu-barat-dashboard.png',
      );
      const firstPutBody = JSON.parse(String(fetchMock.mock.calls[4][1].body));
      const firstSavedProjects = JSON.parse(decodeUtf8Base64(firstPutBody.content));
      expect(firstSavedProjects[0].thumbnailPath).toBe(
        '/images/projects/spk-bansos-jurangmangu-barat-dashboard.png',
      );

      fireEvent.click(screen.getAllByRole('button', { name: /^Edit$/i })[0]);
      expect(
        screen.getByText(
          /Active image · \/images\/projects\/spk-bansos-jurangmangu-barat-dashboard\.png/i,
        ),
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Use schematic/i }));
      expect(screen.getByText(/Using automatic architectural schematic/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Save & Publish Project/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(6);
      });
      const secondPutBody = JSON.parse(String(fetchMock.mock.calls[5][1].body));
      const secondSavedProjects = JSON.parse(decodeUtf8Base64(secondPutBody.content));
      expect('thumbnailPath' in secondSavedProjects[0]).toBe(false);
    } finally {
      URL.createObjectURL = originalCreateObjectUrl;
      URL.revokeObjectURL = originalRevokeObjectUrl;
      vi.unstubAllGlobals();
    }
  });
});

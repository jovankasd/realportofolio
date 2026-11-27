import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import profileRaw from '../../data/profile.json';
import projectsRaw from '../../data/projects.json';
import { validateProfile, validateProjects } from '../../schemas/content';
import { FooterSection } from '../FooterSection';
import { ProcessAndProfileSection } from '../ProcessAndProfileSection';
import { SelectedWorksSection } from '../SelectedWorksSection';

const projects = validateProjects(projectsRaw);
const profile = validateProfile(profileRaw);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('SelectedWorksSection', () => {
  it('renders 4 clean showcase cards with honest project photo slot placeholders (no SVG diagrams or summary clutter)', () => {
    const { container } = render(
      <MemoryRouter>
        <SelectedWorksSection projects={projects} />
      </MemoryRouter>,
    );

    const section = container.querySelector('section#karya');
    expect(section).toBeInTheDocument();
    expect(section).toHaveClass('bg-carbon-stage');

    expect(screen.getByText('SPK BANSOS HIBRIDA')).toBeInTheDocument();
    expect(screen.getByText('DEALER PRO')).toBeInTheDocument();
    expect(screen.getByText('ASISTEN RT 003')).toBeInTheDocument();
    expect(screen.getByText('SENTIMEN INDOBERT')).toBeInTheDocument();
    expect(screen.getByText('PWA WARGA OFFLINE-FIRST')).toBeInTheDocument();
    expect(screen.queryByText(/PERAN · SOLO DEVELOPER/i)).not.toBeInTheDocument();

    // Homepage cards focus on visual photo slots rather than embedded architecture SVGs or long summaries
    expect(screen.queryByTestId('architecture-flow-svg')).not.toBeInTheDocument();
    expect(screen.queryByText(/ALUR ARSITEKTUR/i)).not.toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(0);

    const placeholders = screen.getAllByTestId('project-thumbnail-placeholder');
    expect(placeholders).toHaveLength(4);
    for (const slot of placeholders) {
      expect(slot).toHaveTextContent(/Slot Foto Halaman Depan Proyek/i);
    }

    const detailLinks = screen.getAllByRole('link').filter((link) =>
      link.getAttribute('href')?.startsWith('/proyek/'),
    );
    expect(detailLinks).toHaveLength(4);
    expect(detailLinks[0]).toHaveAttribute('href', '/proyek/spk-bansos-jurangmangu-barat');

    expect(screen.getByRole('link', { name: /Lihat Arsip Lengkap/i })).toHaveAttribute(
      'href',
      '/proyek',
    );
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|projects\.json|\u2014/i);
  });

  it('renders a real project preview image when thumbnailPath is provided and falls back to placeholder on error', () => {
    const projectsWithThumb = [
      { ...projects[0], thumbnailPath: '/images/projects/spk-bansos.webp' },
      ...projects.slice(1),
    ];

    render(
      <MemoryRouter>
        <SelectedWorksSection projects={projectsWithThumb} />
      </MemoryRouter>,
    );

    const img = screen.getByAltText(/Pratinjau halaman depan SPK Bansos Hibrida/i);
    expect(img).toHaveAttribute('src', '/images/projects/spk-bansos.webp');
    expect(screen.getAllByTestId('project-thumbnail-placeholder')).toHaveLength(3);

    fireEvent.error(img);
    expect(screen.getAllByTestId('project-thumbnail-placeholder')).toHaveLength(4);
  });
});

describe('ProcessAndProfileSection', () => {
  it('renders interactive stage inspector without raw Python code, supports step & keyboard navigation, and filters skills', () => {
    const { container, rerender } = render(
      <ProcessAndProfileSection profile={profile} certificationCount={0} />,
    );

    const prosesSection = container.querySelector('section#proses');
    const profilSection = container.querySelector('section#profil');
    expect(prosesSection).toBeInTheDocument();
    expect(profilSection).toBeInTheDocument();
    expect(prosesSection?.contains(profilSection ?? null)).toBe(false);

    // Raw Python code proofs must not appear in #proses UI
    expect(prosesSection?.querySelector('pre')).toBeNull();
    expect(screen.queryByText(/PRECISION = Decimal/)).not.toBeInTheDocument();
    expect(screen.queryByText(/class XaiNarrative/)).not.toBeInTheDocument();
    expect(screen.queryByText(/saw_engine\.py|xai_service\.py/i)).not.toBeInTheDocument();

    const inspector = screen.getByTestId('process-stage-inspector');
    expect(inspector).toHaveTextContent(/TAHAP 01 \/ 04/i);
    expect(inspector).toHaveTextContent(/01 · INPUT/i);
    expect(inspector).toHaveTextContent(/02 · GUARDRAIL & BATAS/i);
    expect(inspector).toHaveTextContent(/03 · OUTPUT NYATA/i);
    expect(inspector).toHaveTextContent(profile.aiProcessSteps[0].input);
    expect(inspector).toHaveTextContent(profile.aiProcessSteps[0].guardrail);
    expect(inspector).toHaveTextContent(profile.aiProcessSteps[0].output);

    const step01Button = screen.getByRole('button', { name: /01.*DISCOVER & ARSITEKTUR/i });
    const step04Button = screen.getByRole('button', { name: /04.*AUDIT & VERIFIKASI/i });
    const prevButton = screen.getByRole('button', { name: /Tahap Sebelumnya/i });
    const nextButton = screen.getByRole('button', { name: /Tahap Berikutnya/i });

    expect(step01Button).toHaveAttribute('aria-pressed', 'true');
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    fireEvent.click(nextButton);
    expect(inspector).toHaveTextContent(/TAHAP 02 \/ 04/i);
    expect(inspector).toHaveTextContent(profile.aiProcessSteps[1].guardrail);
    expect(prevButton).toBeEnabled();

    fireEvent.keyDown(step01Button, { key: 'End' });
    expect(step04Button).toHaveAttribute('aria-pressed', 'true');
    expect(inspector).toHaveTextContent(/TAHAP 04 \/ 04/i);
    expect(inspector).toHaveTextContent(profile.aiProcessSteps[3].output);
    expect(nextButton).toBeDisabled();

    fireEvent.click(prevButton);
    expect(inspector).toHaveTextContent(/TAHAP 03 \/ 04/i);

    // #profil education, quote, and interactive skill filter
    expect(screen.getByText(/Universitas Pamulang/i)).toBeInTheDocument();
    expect(screen.getByText(/SMA Negeri 10 Tangerang Selatan/i)).toBeInTheDocument();
    expect(
      screen.getByText(/AI yang hebat bukan yang menggantikan cara berpikir manusia/i),
    ).toBeInTheDocument();

    const frontendFilter = screen.getByRole('button', { name: 'Frontend & UI' });
    fireEvent.click(frontendFilter);
    expect(frontendFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.queryByText('Laravel / PHP')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Semua' }));
    expect(screen.getByText('Laravel / PHP')).toBeInTheDocument();

    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);

    rerender(<ProcessAndProfileSection profile={profile} certificationCount={2} />);
    expect(screen.getByRole('link', { name: /2 Sertifikasi Aktif/i })).toHaveAttribute(
      'href',
      '#sertifikasi',
    );
  });
});

describe('FooterSection', () => {
  it('renders privacy-safe contact info, interactive Salin Email button, CV PDF download link, and J/S monogram', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const { container } = render(<FooterSection profile={profile} />);

    expect(container.querySelector('footer#kontak')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Unduh CV Baru \(PDF\)/i })).toHaveAttribute(
      'href',
      '/CV_Jovanka_Surya_Dilla_IT.pdf',
    );
    expect(screen.getByRole('link', { name: /jovankasuryad58296@gmail\.com/i })).toHaveAttribute(
      'href',
      'mailto:jovankasuryad58296@gmail.com',
    );
    expect(screen.getByRole('link', { name: /github\.com\/jovankasd/i })).toHaveAttribute(
      'href',
      'https://github.com/jovankasd',
    );
    expect(screen.getByText(/\+62 8XX-XXXX-XXXX/)).toBeInTheDocument();
    expect(screen.getByText('J/S')).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Salin Email/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(profile.contact.email);
      expect(screen.getByRole('button', { name: /Email tersalin/i })).toBeInTheDocument();
    });

    const links = screen.getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href')?.includes('/kelola'))).toBe(false);
    expect(links.some((link) => link.getAttribute('href')?.includes('wa.me'))).toBe(false);
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });
});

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
  it('renders intro statement, editorial hairline project index, bespoke UI schematic previews, and links to /work/:slug', () => {
    const { container } = render(
      <MemoryRouter>
        <SelectedWorksSection projects={projects} profile={profile} />
      </MemoryRouter>,
    );

    const section = container.querySelector('section#work');
    expect(section).toBeInTheDocument();
    expect(section).toHaveClass('bg-canvas');

    expect(screen.getAllByText('SPK Bansos Hibrida').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Dealer Pro').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Asisten RT 003').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Sentimen IndoBERT').length).toBeGreaterThanOrEqual(1);

    // No empty placeholder text boxes ("Slot Foto Halaman Depan Proyek")
    expect(screen.queryByText(/Slot Foto Halaman Depan Proyek/i)).not.toBeInTheDocument();
    expect(screen.getAllByTestId('project-schematic-preview').length).toBeGreaterThanOrEqual(4);

    const detailLinks = screen.getAllByRole('link').filter((link) =>
      link.getAttribute('href')?.startsWith('/work/'),
    );
    expect(detailLinks.length).toBeGreaterThanOrEqual(4);
    expect(detailLinks[0]).toHaveAttribute('href', '/work/spk-bansos-jurangmangu-barat');

    expect(screen.getByRole('link', { name: /View full archive/i })).toHaveAttribute('href', '/work');
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|projects\.json|\u2014/i);

    const autoSwipeToggle = screen.getByRole('button', { name: /Pause automatic project carousel/i });
    expect(autoSwipeToggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(autoSwipeToggle);
    expect(
      screen.getByRole('button', { name: /Resume automatic project carousel/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders uploaded thumbnailPath images when provided and falls back cleanly on image error', () => {
    const projectsWithThumb = [
      { ...projects[0], thumbnailPath: '/images/projects/spk-bansos.webp' },
      ...projects.slice(1),
    ];

    const { container } = render(
      <MemoryRouter>
        <SelectedWorksSection projects={projectsWithThumb} profile={profile} />
      </MemoryRouter>,
    );

    const imgs = container.querySelectorAll('img[src="/images/projects/spk-bansos.webp"]');
    expect(imgs.length).toBeGreaterThanOrEqual(1);

    for (const img of imgs) {
      fireEvent.error(img);
    }

    expect(container.querySelectorAll('img[src="/images/projects/spk-bansos.webp"]')).toHaveLength(0);
  });
});

describe('ProcessAndProfileSection (#about)', () => {
  it('renders 3 engineering principles, clean Swiss hairline technical stack ledger, education history, and zero tag-cloud/self-quote clutter', () => {
    const { container, rerender } = render(
      <ProcessAndProfileSection profile={profile} certificationCount={0} />,
    );

    const aboutSection = container.querySelector('section#about');
    expect(aboutSection).toBeInTheDocument();
    expect(screen.getByText('Deterministic core first')).toBeInTheDocument();
    expect(screen.getByText('Bounded, privacy-safe AI')).toBeInTheDocument();
    expect(screen.getByText('Built to run live')).toBeInTheDocument();

    expect(screen.getByText('Frontend & Motion')).toBeInTheDocument();
    expect(screen.getByText('Backend & Data')).toBeInTheDocument();
    expect(screen.getByText('AI & Engineering')).toBeInTheDocument();
    expect(screen.getByText(/React, TypeScript, Vite/i)).toBeInTheDocument();
    expect(screen.getByText(/Django \/ DRF, Laravel \/ PHP/i)).toBeInTheDocument();

    expect(screen.getByText('Universitas Pamulang')).toBeInTheDocument();
    expect(screen.getByText('SMA Negeri 10 Tangerang Selatan')).toBeInTheDocument();
    expect(aboutSection?.querySelector('blockquote')).toBeNull();
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);

    rerender(<ProcessAndProfileSection profile={profile} certificationCount={2} />);
    expect(screen.getByRole('link', { name: /View 2 verified certifications/i })).toHaveAttribute(
      'href',
      '#certifications',
    );
  });
});

describe('FooterSection (#contact)', () => {
  it('renders obsidian footer, magnetic email CTA, copy-email state, CV download, live WIB time, and omits masked phone clutter', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const { container } = render(<FooterSection profile={profile} />);

    expect(container.querySelector('footer#contact')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Download CV \(PDF\)/i })).toHaveAttribute(
      'href',
      '/CV_Jovanka_Surya_Dilla_IT.pdf',
    );
    expect(screen.getByRole('link', { name: /Email Jovanka/i })).toHaveAttribute(
      'href',
      'mailto:jovankasuryad58296@gmail.com',
    );
    expect(screen.getByRole('link', { name: /github\.com\/jovankasd/i })).toHaveAttribute(
      'href',
      'https://github.com/jovankasd',
    );
    expect(screen.getByText(/WIB · Tangerang Selatan, Indonesia/i)).toBeInTheDocument();

    // Masked phone string should not clutter public footer UI
    expect(screen.queryByText(/\+62 8XX-XXXX-XXXX/)).not.toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Copy email/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(profile.contact.email);
      expect(screen.getByRole('button', { name: /Email copied/i })).toBeInTheDocument();
    });

    const links = screen.getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href')?.includes('/kelola'))).toBe(false);
    expect(links.some((link) => link.getAttribute('href')?.includes('wa.me'))).toBe(false);
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });
});

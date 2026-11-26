import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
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
});

describe('SelectedWorksSection', () => {
  it('renders 4 featured posters with solo developer proof strips, compact architecture flows, and archive link', () => {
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
    expect(screen.getAllByText(/PERAN · SOLO DEVELOPER/i)).toHaveLength(4);

    const diagrams = screen.getAllByTestId('architecture-flow-svg');
    expect(diagrams).toHaveLength(4);
    for (const diagram of diagrams) {
      expect(diagram.tagName.toLowerCase()).toBe('svg');
      expect(diagram).toHaveAttribute('data-variant', 'compact');
    }

    const detailLinks = screen.getAllByRole('link').filter((link) =>
      link.getAttribute('href')?.startsWith('/proyek/'),
    );
    expect(detailLinks).toHaveLength(4);
    expect(detailLinks[0]).toHaveAttribute('href', '/proyek/spk-bansos-jurangmangu-barat');

    expect(screen.getByRole('link', { name: /Arsip Lengkap \(\/proyek\)/i })).toHaveAttribute(
      'href',
      '/proyek',
    );
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\u2014/i);
  });
});

describe('ProcessAndProfileSection', () => {
  it('renders balanced 3 columns, interactive AI process steps 01-04, demo readiness card, and code guardrails strip', () => {
    const { container } = render(
      <ProcessAndProfileSection profile={profile} certificationCount={0} />,
    );

    expect(container.querySelector('#proses')).toBeInTheDocument();
    expect(container.querySelector('#profil')).toBeInTheDocument();
    expect(screen.getByText(/Universitas Pamulang/i)).toBeInTheDocument();
    expect(screen.getByText(/SMA Negeri 10 Tangerang Selatan/i)).toBeInTheDocument();
    expect(screen.getByText(/MODUL SERTIFIKASI OTOMATIS/i)).toBeInTheDocument();
    expect(screen.getByText(/KESIAPAN DEMO LANGSUNG/i)).toBeInTheDocument();
    expect(screen.getByText(/PRECISION = Decimal\("0\.0001"\)/)).toBeInTheDocument();
    expect(screen.getByText(/class XaiNarrative\(BaseModel\):/)).toBeInTheDocument();
    expect(
      screen.getByText(/AI yang hebat bukan yang menggantikan cara berpikir manusia/i),
    ).toBeInTheDocument();

    const step01Button = screen.getByRole('button', { name: /01.*DISCOVER & ARSITEKTUR/i });
    const step04Button = screen.getByRole('button', { name: /04.*AUDIT & VERIFIKASI/i });
    expect(step01Button).toHaveAttribute('aria-pressed', 'true');
    expect(step04Button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(step04Button);
    expect(step04Button).toHaveAttribute('aria-pressed', 'true');
    expect(step01Button).toHaveAttribute('aria-pressed', 'false');
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\u2014/i);
  });
});

describe('FooterSection', () => {
  it('renders privacy-safe contact info, CV PDF download link, J/S monogram, and hides /kelola from public UI', () => {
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

    const links = screen.getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href')?.includes('/kelola'))).toBe(false);
    expect(links.some((link) => link.getAttribute('href')?.includes('wa.me'))).toBe(false);
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });
});

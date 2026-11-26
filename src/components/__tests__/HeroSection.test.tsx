import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import profileRaw from '../../data/profile.json';
import { validateProfile } from '../../schemas/content';
import { HeroCanvas3D } from '../HeroCanvas3D';
import { HeroSection } from '../HeroSection';

const profile = validateProfile(profileRaw);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('HeroSection & Navbar', () => {
  it('renders Porcelain Cyclorama backdrop, outline PORTFOLIO, grounded portrait, 4 orbit cards, 3 stats, and hides Certifications when empty', () => {
    const { container } = render(
      <MemoryRouter>
        <HeroSection profile={profile} projectCount={4} hasCertifications={false} />
      </MemoryRouter>,
    );

    const section = container.querySelector('section#beranda');
    expect(section).toBeInTheDocument();
    expect(section).toHaveClass('bg-porcelain-cyclorama');

    const outlineBackdrop = screen.getByText('PORTFOLIO');
    expect(outlineBackdrop).toBeInTheDocument();
    expect(outlineBackdrop).toHaveClass('hero-outline-text');

    const portrait = screen.getByAltText(/Jovanka Surya Dilla/i);
    expect(portrait).toHaveAttribute('src', '/images/FotoSaya_cutout.png');
    expect(portrait).toHaveClass('object-bottom');
    expect(portrait.parentElement).toHaveClass('lg:bottom-0');

    expect(container.querySelector('[data-testid="hero-bottom-bar"]')).not.toBeInTheDocument();

    expect(screen.getByText(/01 · AGEN ARSITEK/i)).toBeInTheDocument();
    expect(screen.getByText(/Arsitektur efisien & skema data aman/i)).toBeInTheDocument();
    expect(screen.getByText(/02 · AGEN UI \/ UX/i)).toBeInTheDocument();
    expect(screen.getByText(/Monokrom editorial & kontras WCAG/i)).toBeInTheDocument();
    expect(screen.getByText(/03 · AGEN ENGINEER/i)).toBeInTheDocument();
    expect(screen.getByText(/React 19, Three\.js & \/kelola/i)).toBeInTheDocument();
    expect(screen.getByText(/04 · AGEN AUDITOR/i)).toBeInTheDocument();
    expect(screen.getByText(/Uji Vitest & nol data fiktif/i)).toBeInTheDocument();

    expect(screen.getByText(/04\s+PROYEK NYATA GITHUB/i)).toBeInTheDocument();
    expect(screen.getByText(/STATIC\s+ARSITEKTUR CEPAT/i)).toBeInTheDocument();
    expect(screen.getByText(/S1 TI\s+UNPAM · 2023–SKRG/i)).toBeInTheDocument();

    expect(screen.queryByRole('link', { name: /Sertifikasi/i })).not.toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href')?.includes('/kelola'))).toBe(false);
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\u2014/i);
  });

  it('shows Certifications link when hasCertifications is true, formats dynamic projectCount, and toggles mobile menu via keyboard', () => {
    render(
      <MemoryRouter>
        <HeroSection profile={profile} projectCount={5} hasCertifications={true} />
      </MemoryRouter>,
    );

    const certLink = screen.getByRole('link', { name: /Sertifikasi/i });
    expect(certLink).toBeInTheDocument();
    expect(certLink).toHaveAttribute('href', '#sertifikasi');

    expect(screen.getByText(/05\s+PROYEK NYATA GITHUB/i)).toBeInTheDocument();

    const toggleButton = screen.getByRole('button', { name: /buka menu navigasi/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /tutup menu navigasi/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Sertifikasi/i }).length).toBeGreaterThanOrEqual(2);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /buka menu navigasi/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});

describe('HeroCanvas3D resilience', () => {
  it('renders fallback safely in jsdom without WebGL and unmounts without console errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(<HeroCanvas3D />);

    const canvasStage = screen.getByTestId('hero-canvas-3d');
    expect(canvasStage).toBeInTheDocument();
    expect(canvasStage).toHaveAttribute('data-render-mode', 'fallback');
    expect(canvasStage).toHaveAttribute('aria-hidden', 'true');

    unmount();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('respects prefers-reduced-motion: reduce without scheduling animation frames', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    try {
      render(<HeroCanvas3D />);
      const canvasStage = screen.getByTestId('hero-canvas-3d');
      expect(canvasStage).toHaveAttribute('data-motion', 'reduced');
      expect(rafSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

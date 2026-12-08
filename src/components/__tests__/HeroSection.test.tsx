import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import profileRaw from '../../data/profile.json';
import projectsRaw from '../../data/projects.json';
import { validateProfile, validateProjects } from '../../schemas/content';
import { HeroSection } from '../HeroSection';

const profile = validateProfile(profileRaw);
const projects = validateProjects(projectsRaw);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('HeroSection & Studio Navbar', () => {
  it('renders non-sticky studio header, full-bleed cutout portrait hero, single semantic H1, kinetic marquee with pause control, and hides Certifications when empty', () => {
    const { container } = render(
      <MemoryRouter>
        <HeroSection profile={profile} projects={projects} hasCertifications={false} />
      </MemoryRouter>,
    );

    const header = container.querySelector('header');
    expect(header).toBeInTheDocument();
    expect(header).not.toHaveClass('fixed');
    expect(screen.getByText('Code by Jovanka')).toBeInTheDocument();

    const orbWrap = screen.getByTestId('floating-menu-orb-wrap');
    expect(orbWrap).toHaveClass('scale-0', 'opacity-0');

    const section = container.querySelector('section#top');
    expect(section).toBeInTheDocument();

    // Only one semantic h1 even with duplicated kinetic marquee visual copies
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Jovanka Surya Dilla');
    expect(screen.getByText('Software & AI Engineer')).toBeInTheDocument();

    const portrait = screen.getByAltText(/Jovanka Surya Dilla/i);
    expect(portrait).toHaveAttribute('src', '/images/FotoSaya_cutout.png');
    expect(portrait).toHaveAttribute('loading', 'eager');

    expect(screen.getByText('04 shipped systems')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Selected work$/i })).toHaveAttribute('href', '#work');
    expect(screen.getByRole('link', { name: /Resume \(PDF\)/i })).toHaveAttribute(
      'href',
      '/CV_Jovanka_Surya_Dilla_IT.pdf',
    );
    expect(screen.getByRole('link', { name: /^GitHub$/i })).toHaveAttribute(
      'href',
      profile.contact.githubUrl,
    );

    // Regression guard: neither Hero overlay container may intercept pointer events over sibling controls
    expect(screen.getByTestId('hero-bottom-scrim')).toHaveClass('pointer-events-none', 'z-20');
    expect(screen.getByTestId('hero-editorial-anchors')).toHaveClass('pointer-events-none', 'z-30');

    // Accessible pause control for continuous kinetic text (R-39)
    expect(screen.getByTestId('hero-kinetic-track')).toBeInTheDocument();
    const pauseBtn = screen.getByRole('button', { name: /Pause text motion/i });
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(pauseBtn);
    expect(screen.getByRole('button', { name: /Resume text motion/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.queryByTestId('hero-kinetic-track')).not.toBeInTheDocument();

    expect(screen.queryByRole('link', { name: /Certifications/i })).not.toBeInTheDocument();

    // No AI-slop relics
    expect(screen.queryByText(/^PORTFOLIO$/)).not.toBeInTheDocument();
    expect(screen.queryByText(/AI ORBIT/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AGEN ARSITEK/i)).not.toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links.some((link) => link.getAttribute('href')?.includes('/kelola'))).toBe(false);
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });

  it('reveals floating magnetic orb on scroll, opens Curved Obsidian Studio Drawer, shows Certifications when populated, and closes on Escape', () => {
    render(
      <MemoryRouter>
        <HeroSection profile={profile} projects={projects} hasCertifications={true} />
      </MemoryRouter>,
    );

    const certLink = screen.getByRole('link', { name: /Certifications/i });
    expect(certLink).toBeInTheDocument();
    expect(certLink).toHaveAttribute('href', '#certifications');

    Object.defineProperty(window, 'scrollY', { value: 320, configurable: true });
    fireEvent.scroll(window);

    const orbWrap = screen.getByTestId('floating-menu-orb-wrap');
    expect(orbWrap).toHaveClass('scale-100', 'opacity-100');

    const floatingOrbBtn = screen.getByRole('button', { name: /open floating navigation menu/i });
    expect(floatingOrbBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(floatingOrbBtn);
    expect(screen.getByRole('dialog', { name: /Studio navigation/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Certifications/i }).length).toBeGreaterThanOrEqual(2);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Studio navigation/i })).not.toBeInTheDocument();
  });
});

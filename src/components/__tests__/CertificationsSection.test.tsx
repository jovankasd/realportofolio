import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CertificationsSection } from '../CertificationsSection';

afterEach(() => {
  cleanup();
});

describe('CertificationsSection auto-hide, Work-aligned showcase & modal proof', () => {
  it('renders nothing at all (0 DOM nodes) when certifications array is empty by default', () => {
    const { container } = render(<CertificationsSection certifications={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders 3 dummy sample certificates with archive link and auto-swipe toggle when showSamplesWhenEmpty is enabled', () => {
    render(<CertificationsSection certifications={[]} showSamplesWhenEmpty />);

    expect(screen.getByRole('heading', { level: 2, name: /^Certifications$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View full archive \(3\)/i })).toHaveAttribute(
      'href',
      '/certifications',
    );
    expect(screen.getAllByText('Full-Stack Web Systems Architecture').length).toBeGreaterThanOrEqual(
      1,
    );

    const autoBtn = screen.getByRole('button', {
      name: /Pause automatic certifications carousel/i,
    });
    expect(autoBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(autoBtn);
    expect(
      screen.getByRole('button', { name: /Resume automatic certifications carousel/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders certificate index/cards and opens/closes the proof modal with Escape when populated', () => {
    render(
      <CertificationsSection
        certifications={[
          {
            id: 'c1',
            title: 'Associate AI Engineer',
            issuer: 'Dicoding',
            issuedAt: '2026',
            credentialId: 'DIC-2026-001',
            verifyUrl: 'https://www.dicoding.com/certificates/DIC-2026-001',
            imagePath: '/credentials/cert-ai.png',
          },
        ]}
      />,
    );

    expect(screen.getAllByText('Associate AI Engineer').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Dicoding/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Verify credential/i })).toHaveAttribute(
      'href',
      'https://www.dicoding.com/certificates/DIC-2026-001',
    );

    const openBtns = screen.getAllByRole('button', { name: /Inspect certificate/i });
    fireEvent.click(openBtns[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByAltText(/Full certificate image for Associate AI Engineer/i)).toHaveAttribute(
      'src',
      '/credentials/cert-ai.png',
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

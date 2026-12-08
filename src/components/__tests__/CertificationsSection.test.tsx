import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CertificationsSection } from '../CertificationsSection';

afterEach(() => {
  cleanup();
});

describe('CertificationsSection auto-hide & modal proof', () => {
  it('renders nothing at all (0 DOM nodes) when certifications array is empty', () => {
    const { container } = render(<CertificationsSection certifications={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders certificate cards and opens/closes the proof modal with Escape when populated', () => {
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

    expect(screen.getByText('Associate AI Engineer')).toBeInTheDocument();
    expect(screen.getByText(/Dicoding/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Verify credential/i })).toHaveAttribute(
      'href',
      'https://www.dicoding.com/certificates/DIC-2026-001',
    );

    const openBtn = screen.getByRole('button', { name: /Inspect certificate/i });
    fireEvent.click(openBtn);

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

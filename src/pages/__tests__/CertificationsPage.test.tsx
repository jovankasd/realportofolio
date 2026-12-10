import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { CertificationsPage } from '../CertificationsPage';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = 'en';
});

afterEach(() => {
  cleanup();
});

function renderPage(initialEntry = '/certifications') {
  return render(
    <LocaleProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <CertificationsPage />
      </MemoryRouter>
    </LocaleProvider>,
  );
}

describe('CertificationsPage (/certifications)', () => {
  it('renders 3 honestly labeled sample certificates, filters by category, opens/closes inspection modal with Escape, and keeps zero forbidden copy', () => {
    const { container } = renderPage();

    expect(screen.getByRole('heading', { level: 1, name: /^Certifications$/i })).toBeInTheDocument();
    expect(screen.getByTestId('sample-certifications-notice')).toBeInTheDocument();
    expect(screen.getAllByTestId('certificate-preview-plate')).toHaveLength(3);
    expect(screen.getByTestId('featured-cert-card')).toHaveClass('lg:col-span-2');

    expect(screen.getByRole('heading', { level: 2, name: 'Full-Stack Web Systems Architecture' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Applied Machine Learning & NLP Foundations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Automated Testing & Production Deployment' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Applied AI \(1\)/i }));
    expect(screen.getAllByTestId('certificate-preview-plate')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: 'Applied Machine Learning & NLP Foundations' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'Full-Stack Web Systems Architecture' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /All \(3\)/i }));
    expect(screen.getAllByTestId('certificate-preview-plate')).toHaveLength(3);

    const inspectBtns = screen.getAllByRole('button', { name: /^Inspect certificate$/i });
    fireEvent.click(inspectBtns[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog.textContent).toContain('SAMPLE-WEB-2026-01');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });

  it('switches CertificationsPage copy live to Bahasa Indonesia without forbidden patterns', () => {
    const { container } = renderPage('/sertifikat');

    const idButtons = screen.getAllByRole('button', { name: /Bahasa Indonesia/i });
    fireEvent.click(idButtons[0]);

    expect(screen.getByRole('heading', { level: 1, name: /^Sertifikasi$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Arsitektur Sistem Web Full-Stack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Dasar Machine Learning & NLP Terapan' })).toBeInTheDocument();
    expect(container.textContent ?? '').not.toMatch(/Cikini|Rp\s*0|hemat biaya|\/kelola|\u2014/i);
  });
});

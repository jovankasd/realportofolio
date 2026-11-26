import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ProjectDetailPage } from '../ProjectDetailPage';

afterEach(() => {
  cleanup();
});

function renderAtRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProjectDetailPage', () => {
  it('renders full case study for /proyek/spk-bansos-jurangmangu-barat with 4-node full diagram, 4 case cards, Prev/Next nav, and private repo badge without broken links', () => {
    const { container } = renderAtRoute('/proyek/spk-bansos-jurangmangu-barat');

    expect(screen.getByRole('heading', { level: 1, name: /SPK Bansos Hibrida/i })).toBeInTheDocument();

    const diagram = screen.getByTestId('architecture-flow-svg');
    expect(diagram).toHaveAttribute('data-variant', 'full');
    expect(screen.getAllByTestId('architecture-node')).toHaveLength(4);
    expect(screen.getByText('React 18 + TS')).toBeInTheDocument();
    expect(screen.getByText('Django REST + JWT')).toBeInTheDocument();
    expect(screen.getByText('Engine SAW Decimal')).toBeInTheDocument();
    expect(screen.getByText('Gemini XAI + Fallback')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /01 · Masalah Lapangan/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /02 · Arsitektur & Solusi/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /03 · Peran & Teknologi Nyata/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /04 · Status Akses & Demo/i })).toBeInTheDocument();

    expect(screen.getAllByText(/Repo Privat · Demo Lokal Tersedia/i).length).toBeGreaterThanOrEqual(1);

    const anchors = Array.from(container.querySelectorAll('a'));
    expect(anchors.some((a) => !a.getAttribute('href') || a.getAttribute('href') === 'null')).toBe(false);
    expect(screen.queryByRole('link', { name: /Buka Repositori GitHub/i })).not.toBeInTheDocument();

    const prevLink = screen.getByRole('link', { name: /Sebelumnya: Sentimen IndoBERT/i });
    const nextLink = screen.getByRole('link', { name: /Berikutnya: Dealer Pro/i });
    expect(prevLink).toHaveAttribute('href', '/proyek/sentiment-analysis-web');
    expect(nextLink).toHaveAttribute('href', '/proyek/projek-auto-company');
  });

  it('renders a safe GitHub repository link for public projects', () => {
    renderAtRoute('/proyek/projek-auto-company');

    expect(screen.getByRole('heading', { level: 1, name: /Dealer Pro/i })).toBeInTheDocument();
    const repoLink = screen.getByRole('link', { name: /Buka Repositori GitHub/i });
    expect(repoLink).toHaveAttribute('href', 'https://github.com/jovankasd/projek_auto-company');
  });

  it('renders a clean Proyek Tidak Ditemukan state with back links for unknown slugs', () => {
    renderAtRoute('/proyek/slug-tidak-dikenal');

    expect(screen.getByRole('heading', { name: /Proyek Tidak Ditemukan/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Kembali ke Beranda/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Lihat Arsip Proyek/i })).toHaveAttribute('href', '/proyek');
  });
});

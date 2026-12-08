import { cleanup, render, screen, within } from '@testing-library/react';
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
        <Route path="/work/:slug" element={<ProjectDetailPage />} />
        <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProjectDetailPage', () => {
  it('renders editorial case study for /work/spk-bansos-jurangmangu-barat with obsidian blueprint stage, 4-node architecture diagram, 4/8 narrative bands, Next Case teaser, and private repo status', () => {
    const { container } = renderAtRoute('/work/spk-bansos-jurangmangu-barat');

    expect(screen.getByRole('heading', { level: 1, name: /SPK Bansos Hibrida/i })).toBeInTheDocument();
    expect(screen.getByTestId('system-blueprint-stage')).toBeInTheDocument();

    const diagram = screen.getByTestId('architecture-flow-svg');
    expect(diagram).toHaveAttribute('data-variant', 'full');
    expect(screen.getAllByTestId('architecture-node')).toHaveLength(4);
    expect(within(diagram).getByText('React 18 + TS')).toBeInTheDocument();
    expect(within(diagram).getByText('Django REST + JWT')).toBeInTheDocument();
    expect(within(diagram).getByText('Decimal SAW Engine')).toBeInTheDocument();
    expect(within(diagram).getByText('Gemini XAI + Fallback')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Field problem/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Architecture & solution/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Verified stack & access/i })).toBeInTheDocument();

    expect(screen.getAllByText(/Private Repository · Local Demo Available/i).length).toBeGreaterThanOrEqual(1);

    const anchors = Array.from(container.querySelectorAll('a'));
    expect(anchors.some((a) => !a.getAttribute('href') || a.getAttribute('href') === 'null')).toBe(false);
    expect(screen.queryByRole('link', { name: /Open GitHub repository/i })).not.toBeInTheDocument();

    const prevLink = screen.getByRole('link', { name: /Previous: Sentimen IndoBERT/i });
    const nextLink = screen.getByRole('link', { name: /Next case.*Dealer Pro/i });
    expect(prevLink).toHaveAttribute('href', '/work/sentiment-analysis-web');
    expect(nextLink).toHaveAttribute('href', '/work/projek-auto-company');
  });

  it('renders a safe GitHub repository link for public projects and keeps /proyek/:slug alias working', () => {
    renderAtRoute('/proyek/projek-auto-company');

    expect(screen.getByRole('heading', { level: 1, name: /Dealer Pro/i })).toBeInTheDocument();
    const repoLink = screen.getByRole('link', { name: /Open GitHub repository/i });
    expect(repoLink).toHaveAttribute('href', 'https://github.com/jovankasd/projek_auto-company');
  });

  it('renders a clean Project not found state with back links for unknown slugs', () => {
    renderAtRoute('/work/unknown-slug');

    expect(screen.getByRole('heading', { name: /Project not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /View all projects/i })).toHaveAttribute('href', '/work');
  });
});

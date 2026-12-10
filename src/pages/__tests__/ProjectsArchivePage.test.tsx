import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { projectsData } from '../../schemas/content';
import { ProjectsArchivePage } from '../ProjectsArchivePage';

afterEach(() => {
  cleanup();
});

describe('ProjectsArchivePage (/work)', () => {
  it('uses symmetric 2-column cards when project count is even (4 projects)', () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={['/work']}>
          <ProjectsArchivePage projects={projectsData} />
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(screen.queryByTestId('featured-project-card')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: /Public GitHub \(2\)/i }));
    expect(screen.queryByTestId('featured-project-card')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('promotes the first card to full-width featured lead (lg:col-span-2) when visible project count is odd', () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={['/work']}>
          <ProjectsArchivePage projects={projectsData.slice(0, 3)} />
        </MemoryRouter>
      </LocaleProvider>,
    );

    const featuredCard = screen.getByTestId('featured-project-card');
    expect(featuredCard).toHaveClass('lg:col-span-2');
    expect(screen.getAllByRole('article')).toHaveLength(3);

    // Filtering to Public GitHub leaves 1 project -> also spans full width
    fireEvent.click(screen.getByRole('button', { name: /Public GitHub \(1\)/i }));
    expect(screen.getByTestId('featured-project-card')).toHaveClass('lg:col-span-2');
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
});

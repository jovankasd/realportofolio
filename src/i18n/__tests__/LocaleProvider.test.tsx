import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HomePage } from '../../pages/HomePage';
import { ProjectDetailPage } from '../../pages/ProjectDetailPage';
import { profileData, projectsData } from '../../schemas/content';
import { LOCALE_STORAGE_KEY, LocaleProvider } from '../LocaleProvider';
import { localizeProfile, localizeProject, UI_COPY } from '../translations';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = 'en';
});

afterEach(() => {
  cleanup();
});

describe('Bilingual EN / ID Support', () => {
  it('switches the homepage live between English and Indonesian, persists to localStorage, and updates html lang', () => {
    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={['/']}>
          <HomePage />
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByRole('link', { name: /^Selected work$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /How the systems are put together/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Let's build something concrete\./i })).toBeInTheDocument();

    const idButtons = screen.getAllByRole('button', { name: /Bahasa Indonesia/i });
    fireEvent.click(idButtons[0]);

    expect(document.documentElement.lang).toBe('id');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('id');
    expect(screen.getByRole('link', { name: /^Karya pilihan$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Cara sistem dirancang dan dibangun/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Mari bangun sistem yang nyata\./i })).toBeInTheDocument();

    const enButtons = screen.getAllByRole('button', { name: /^English$/i });
    fireEvent.click(enButtons[0]);

    expect(document.documentElement.lang).toBe('en');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    expect(screen.getByRole('link', { name: /^Selected work$/i })).toBeInTheDocument();
  });

  it('hydrates stored Indonesian preference on Case Study routes and keeps zero forbidden copy or em dashes', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'id');

    render(
      <LocaleProvider>
        <MemoryRouter initialEntries={['/work/spk-bansos-jurangmangu-barat']}>
          <Routes>
            <Route path="/work/:slug" element={<ProjectDetailPage />} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>,
    );

    expect(document.documentElement.lang).toBe('id');
    expect(screen.getByRole('heading', { name: /Masalah lapangan/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Arsitektur & solusi/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Stack & akses terverifikasi/i })).toBeInTheDocument();

    const serializedId = JSON.stringify({
      ui: UI_COPY.id,
      profile: localizeProfile(profileData, 'id'),
      projects: projectsData.map((p) => localizeProject(p, 'id')),
    });
    expect(serializedId).not.toMatch(/Cikini|Rp\s*0|hemat biaya|wa\.me|\u2014/i);
  });
});

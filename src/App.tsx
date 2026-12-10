import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PageTransitionProvider } from './components/PageTransitionProvider';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { LocaleProvider } from './i18n/LocaleProvider';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsArchivePage } from './pages/ProjectsArchivePage';

const CertificationsPage = lazy(() =>
  import('./pages/CertificationsPage').then((mod) => ({ default: mod.CertificationsPage })),
);

const KelolaPage = lazy(() =>
  import('./pages/KelolaPage').then((mod) => ({ default: mod.KelolaPage })),
);

export function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <SmoothScrollProvider>
          <PageTransitionProvider>
            <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/work" element={<ProjectsArchivePage />} />
                <Route path="/work/:slug" element={<ProjectDetailPage />} />
                <Route path="/proyek" element={<ProjectsArchivePage />} />
                <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
                <Route path="/certifications" element={<CertificationsPage />} />
                <Route path="/sertifikat" element={<CertificationsPage />} />
                <Route path="/kelola" element={<KelolaPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </PageTransitionProvider>
        </SmoothScrollProvider>
      </BrowserRouter>
    </LocaleProvider>
  );
}

export default App;

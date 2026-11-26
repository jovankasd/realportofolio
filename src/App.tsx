import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsArchivePage } from './pages/ProjectsArchivePage';

const KelolaPage = lazy(() =>
  import('./pages/KelolaPage').then((mod) => ({ default: mod.KelolaPage })),
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash || typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-screen bg-porcelain" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/proyek" element={<ProjectsArchivePage />} />
          <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
          <Route path="/kelola" element={<KelolaPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;

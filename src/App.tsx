import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { KelolaPage } from './pages/KelolaPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsArchivePage } from './pages/ProjectsArchivePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/proyek" element={<ProjectsArchivePage />} />
      <Route path="/proyek/:slug" element={<ProjectDetailPage />} />
      <Route path="/kelola" element={<KelolaPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;

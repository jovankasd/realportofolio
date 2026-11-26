import { ArrowLeft, ArrowUpRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArchitectureFlowSvg } from '../components/ArchitectureFlowSvg';
import { FooterSection } from '../components/FooterSection';
import { Navbar } from '../components/Navbar';
import certificationsRaw from '../data/certifications.json';
import profileRaw from '../data/profile.json';
import projectsRaw from '../data/projects.json';
import {
  type Certification,
  type ProfileData,
  type Project,
  validateCertifications,
  validateProfile,
  validateProjects,
} from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

const defaultProfile = validateProfile(profileRaw);
const defaultProjects = validateProjects(projectsRaw);
const defaultCertifications = validateCertifications(certificationsRaw);

type VisibilityFilter = 'all' | 'public' | 'private';

export interface ProjectsArchivePageProps {
  profile?: ProfileData;
  projects?: Project[];
  certifications?: Certification[];
}

export function ProjectsArchivePage({
  profile = defaultProfile,
  projects = defaultProjects,
  certifications = defaultCertifications,
}: ProjectsArchivePageProps) {
  const [filter, setFilter] = useState<VisibilityFilter>('all');

  const filteredProjects = projects.filter((project) => {
    if (filter === 'public') return !project.isPrivate;
    if (filter === 'private') return project.isPrivate;
    return true;
  });

  const filterButtons: Array<{ key: VisibilityFilter; label: string }> = [
    { key: 'all', label: `Semua (${projects.length})` },
    {
      key: 'public',
      label: `Repo Publik (${projects.filter((project) => !project.isPrivate).length})`,
    },
    {
      key: 'private',
      label: `Repo Privat (${projects.filter((project) => project.isPrivate).length})`,
    },
  ];

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <div className="bg-porcelain-cyclorama pb-12">
        <Navbar hasCertifications={certifications.length > 0} brandName={profile.identity.shortBrand} />

        <div className="mx-auto mt-10 w-full max-w-[1296px] px-5 sm:px-8 lg:px-12">
          <Link
            to="/#karya"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>

          <p className="mt-6 font-mono text-[11px] font-bold tracking-[0.12em] text-cobalt">
            ARSIP PROYEK NYATA · GITHUB JOVANKASD
          </p>
          <h1 className="mt-2 font-serif text-[36px] font-bold leading-[1.06] text-ink sm:text-[48px]">
            Seluruh Rekam Jejak Proyek
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Daftar lengkap proyek terverifikasi dari repositori publik maupun privat yang siap
            didemokan langsung.
          </p>

          <div
            role="group"
            aria-label="Filter visibilitas repositori"
            className="mt-6 flex flex-wrap gap-2"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(btn.key)}
                  className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-line-light bg-white text-ink hover:bg-surface-muted'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1296px] px-5 py-12 sm:px-8 lg:px-12">
        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-line-light bg-white p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              Tidak ada proyek yang sesuai dengan filter ini.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-xs font-semibold text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              Tampilkan Semua Proyek
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredProjects.map((project) => (
              <article
                key={project.slug}
                className="flex flex-col justify-between rounded-2xl border border-line-light bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-cobalt">
                      {project.number} · {project.subtitle}
                    </span>
                    {project.isPrivate ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line-light bg-surface-muted px-3 py-1 font-mono text-[11px] font-semibold text-ink-secondary">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Repo Privat · Demo Lokal Tersedia</span>
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                        Repo Publik · GitHub
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-serif text-[28px] font-bold leading-tight text-ink">
                    {project.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {project.summary}
                  </p>

                  <div className="mt-4">
                    <ArchitectureFlowSvg
                      nodes={project.architectureNodes}
                      variant="compact"
                      theme="light"
                    />
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-line-light bg-surface-muted px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line-light pt-4">
                  <Link
                    to={`/proyek/${project.slug}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                  >
                    Baca Studi Kasus
                  </Link>
                  {!project.isPrivate && project.repoUrl && isSafeHttpsUrl(project.repoUrl) ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                    >
                      <span>Buka Repositori GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <FooterSection profile={profile} />
    </div>
  );
}

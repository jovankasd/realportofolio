import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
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

export interface ProjectDetailPageProps {
  profile?: ProfileData;
  projects?: Project[];
  certifications?: Certification[];
}

export function ProjectDetailPage({
  profile = defaultProfile,
  projects = defaultProjects,
  certifications = defaultCertifications,
}: ProjectDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projectIndex >= 0 ? projects[projectIndex] : null;

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-porcelain text-ink">
        <div>
          <Navbar
            hasCertifications={certifications.length > 0}
            brandName={profile.identity.shortBrand}
          />
          <main className="mx-auto max-w-2xl px-5 py-24 text-center sm:px-8">
            <p className="font-mono text-xs font-bold tracking-[0.12em] text-cobalt">
              404 · RUTE PROYEK TIDAK DITEMUKAN
            </p>
            <h1 className="mt-3 font-serif text-[38px] font-bold leading-tight text-ink sm:text-[46px]">
              Proyek Tidak Ditemukan
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Studi kasus dengan slug{' '}
              <code className="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs text-ink">
                {slug ?? '(kosong)'}
              </code>{' '}
              tidak tersedia dalam arsip proyek aktif.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Kembali ke Beranda
              </Link>
              <Link
                to="/proyek"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-light bg-white px-6 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Lihat Arsip Proyek
              </Link>
            </div>
          </main>
        </div>
        <FooterSection profile={profile} />
      </div>
    );
  }

  const prevProject = projects[(projectIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(projectIndex + 1) % projects.length];
  const safeRepoUrl =
    !project.isPrivate && project.repoUrl && isSafeHttpsUrl(project.repoUrl)
      ? project.repoUrl
      : null;

  return (
    <div className="min-h-screen bg-porcelain text-ink">
      <div className="bg-porcelain-cyclorama pb-12">
        <Navbar
          hasCertifications={certifications.length > 0}
          brandName={profile.identity.shortBrand}
        />

        <div className="mx-auto mt-8 w-full max-w-[1296px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/#karya"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Selected Works</span>
            </Link>

            {project.isPrivate ? (
              <span className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-line-light bg-white px-4 font-mono text-[11px] font-bold tracking-[0.04em] text-ink">
                <Lock className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
                <span>Repo Privat · Demo Lokal Tersedia</span>
              </span>
            ) : safeRepoUrl ? (
              <a
                href={safeRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                <span>Buka Repositori GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>

          <div className="mt-8">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-cobalt">
              {project.number} · {project.category.toUpperCase()}
            </p>
            <h1 className="mt-2 font-serif text-[38px] font-bold leading-[1.06] tracking-[-0.01em] text-ink sm:text-[52px]">
              {project.title}
            </h1>
            <p className="mt-2 font-mono text-xs font-semibold tracking-[0.06em] text-ink-secondary">
              {project.subtitle} · {project.roleHighlight}
              {project.roleProof ? ` · ${project.roleProof}` : ''}
            </p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary">
              {project.summary}
            </p>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1296px] px-5 py-12 sm:px-8 lg:px-12">
        <section
          aria-labelledby="architecture-heading"
          className="rounded-2xl border border-line-light bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="architecture-heading"
              className="font-mono text-xs font-bold tracking-[0.1em] text-cobalt"
            >
              DIAGRAM ARSITEKTUR SISTEM (DATA-DRIVEN SVG)
            </h2>
            <span className="font-mono text-[11px] text-ink-secondary">
              {project.architectureNodes.length} Tahap Alur Data
            </span>
          </div>
          <div className="mt-4">
            <ArchitectureFlowSvg
              nodes={project.architectureNodes}
              variant="full"
              theme="light"
            />
          </div>
        </section>

        <section aria-label="Bedah studi kasus" className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-line-light bg-white p-6">
            <h2 className="font-mono text-xs font-bold tracking-[0.08em] text-cobalt">
              01 · Masalah Lapangan
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-ink-secondary">{project.problem}</p>
          </article>

          <article className="rounded-2xl border border-line-light bg-white p-6">
            <h2 className="font-mono text-xs font-bold tracking-[0.08em] text-cobalt">
              02 · Arsitektur &amp; Solusi
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-ink-secondary">{project.solution}</p>
          </article>

          <article className="rounded-2xl border border-line-light bg-white p-6">
            <h2 className="font-mono text-xs font-bold tracking-[0.08em] text-cobalt">
              03 · Peran &amp; Teknologi Nyata
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-ink-secondary">{project.roleAndStack}</p>
            <ul aria-label="Daftar teknologi terverifikasi" className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line-light bg-surface-muted px-2.5 py-1 font-mono text-[11px] font-medium text-ink"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-line-light bg-white p-6">
            <h2 className="font-mono text-xs font-bold tracking-[0.08em] text-cobalt">
              04 · Status Akses &amp; Demo
            </h2>
            <p className="mt-3 text-sm leading-[1.7] text-ink-secondary">{project.accessAndDemo}</p>
            <div className="mt-5">
              {project.isPrivate ? (
                <span className="inline-flex items-center gap-2 rounded-xl border border-line-light bg-surface-muted px-3.5 py-2 font-mono text-xs font-semibold text-ink">
                  <Lock className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
                  <span>Repo Privat · Demo Lokal Tersedia</span>
                </span>
              ) : safeRepoUrl ? (
                <a
                  href={safeRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-white px-5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                >
                  <span>Lihat Kode Sumber di GitHub</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </article>
        </section>

        <nav
          aria-label="Navigasi antar proyek"
          className="mt-10 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-line-dark bg-carbon px-6 py-5 text-white md:flex-row md:items-center"
        >
          <Link
            to={`/proyek/${prevProject.slug}`}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-zinc-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sebelumnya: {prevProject.title}</span>
          </Link>

          <p className="text-center font-mono text-[11px] font-bold tracking-[0.08em] text-zinc-300">
            PROYEK {project.number} / {String(projects.length).padStart(2, '0')} ·{' '}
            {project.demoNote.toUpperCase()}
          </p>

          <Link
            to={`/proyek/${nextProject.slug}`}
            className="inline-flex min-h-[44px] items-center justify-end gap-2 text-xs font-semibold text-zinc-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
          >
            <span>Berikutnya: {nextProject.title}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </nav>
      </main>

      <FooterSection profile={profile} />
    </div>
  );
}

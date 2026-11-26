import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../schemas/content';
import { ArchitectureFlowSvg } from './ArchitectureFlowSvg';

export interface SelectedWorksSectionProps {
  projects: Project[];
}

const CARD_THEME_STYLES: Record<
  Project['cardTheme'],
  {
    surface: string;
    isDark: boolean;
    meta: string;
    subtitle: string;
    summary: string;
    proofBox: string;
    proofLabel: string;
    proofValue: string;
    tag: string;
    divider: string;
  }
> = {
  carbon: {
    surface: 'border-line-dark bg-gradient-to-b from-[#1F1F26] to-[#121216] text-white',
    isDark: true,
    meta: 'text-zinc-300',
    subtitle: 'text-cobalt-light',
    summary: 'text-zinc-300',
    proofBox: 'border-line-dark bg-[#0D0D11]',
    proofLabel: 'text-cobalt-light',
    proofValue: 'text-zinc-200',
    tag: 'border-line-dark bg-[#18181E] text-zinc-200',
    divider: 'border-line-dark',
  },
  white: {
    surface: 'border-line-light bg-white text-ink',
    isDark: false,
    meta: 'text-ink-secondary',
    subtitle: 'text-cobalt',
    summary: 'text-ink-secondary',
    proofBox: 'border-line-light bg-surface-muted',
    proofLabel: 'text-cobalt',
    proofValue: 'text-ink',
    tag: 'border-line-light bg-surface-muted text-ink-secondary',
    divider: 'border-line-light',
  },
  graphite: {
    surface: 'border-zinc-700/80 bg-gradient-to-b from-[#1E2028] to-[#14161D] text-white',
    isDark: true,
    meta: 'text-zinc-300',
    subtitle: 'text-emerald-light',
    summary: 'text-zinc-300',
    proofBox: 'border-zinc-700/80 bg-[#101218]',
    proofLabel: 'text-emerald-light',
    proofValue: 'text-zinc-200',
    tag: 'border-zinc-700/80 bg-[#1A1C24] text-zinc-200',
    divider: 'border-zinc-700/80',
  },
  mist: {
    surface: 'border-line-light bg-[#F4F4F5] text-ink',
    isDark: false,
    meta: 'text-ink-secondary',
    subtitle: 'text-cobalt',
    summary: 'text-ink-secondary',
    proofBox: 'border-line-light bg-white',
    proofLabel: 'text-cobalt',
    proofValue: 'text-ink',
    tag: 'border-line-light bg-white text-ink-secondary',
    divider: 'border-line-light',
  },
};

export function SelectedWorksSection({ projects }: SelectedWorksSectionProps) {
  const featured = projects.filter((project) => project.isFeatured).slice(0, 4);
  const visibleProjects = featured.length > 0 ? featured : projects.slice(0, 4);
  const headingText =
    visibleProjects.length === 4
      ? 'Empat Karya Nyata yang Sudah Dibangun'
      : `${visibleProjects.length} Karya Nyata yang Sudah Dibangun`;

  return (
    <section
      id="karya"
      aria-labelledby="selected-works-heading"
      className="bg-carbon-stage px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-cobalt-light">
              SELECTED WORKS · REKAM JEJAK NYATA GITHUB
            </p>
            <h2
              id="selected-works-heading"
              className="mt-2 font-serif text-[34px] font-bold leading-[1.08] tracking-[-0.01em] text-white sm:text-[44px]"
            >
              {headingText}
            </h2>
          </div>

          <a
            href="https://github.com/jovankasd"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-line-dark bg-[#141419] px-5 font-mono text-xs font-semibold tracking-[0.06em] text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1E1E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light sm:self-auto"
          >
            <span>GITHUB.COM/JOVANKASD</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {visibleProjects.map((project) => {
            const theme = CARD_THEME_STYLES[project.cardTheme];
            const accentBar =
              project.accentColor === 'emerald' ? 'bg-emerald-accent' : 'bg-cobalt';

            return (
              <article key={project.slug} className="flex flex-col">
                <Link
                  to={`/proyek/${project.slug}`}
                  className={`group flex flex-1 flex-col justify-between rounded-2xl border p-5 motion-safe:transition-transform motion-safe:duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light ${theme.surface}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                      <span className={theme.meta}>{project.number}</span>
                      <span className={theme.meta}>{project.demoNote}</span>
                    </div>

                    <div className="mt-4">
                      <h3 className="font-serif text-[25px] font-bold leading-[1.08] tracking-[-0.01em]">
                        {project.title.toUpperCase()}
                      </h3>
                      <p className={`mt-1.5 font-mono text-[10.5px] font-bold tracking-[0.06em] ${theme.subtitle}`}>
                        {project.subtitle}
                      </p>
                      <div className={`my-3.5 h-0.5 w-10 ${accentBar}`} aria-hidden="true" />
                      <p className={`text-[13px] leading-[1.58] ${theme.summary}`}>
                        {project.summary}
                      </p>
                    </div>

                    <div className={`mt-4 rounded-xl border px-3.5 py-2.5 ${theme.proofBox}`}>
                      <p className={`font-mono text-[10px] font-bold tracking-[0.06em] ${theme.proofLabel}`}>
                        {project.roleHighlight}
                      </p>
                      {project.roleProof ? (
                        <p className={`mt-1 text-xs font-semibold ${theme.proofValue}`}>
                          {project.roleProof}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-4">
                      <p className={`mb-2 font-mono text-[10px] font-bold tracking-[0.08em] ${theme.meta}`}>
                        ALUR ARSITEKTUR
                      </p>
                      <ArchitectureFlowSvg
                        nodes={project.architectureNodes}
                        variant="compact"
                        theme={theme.isDark ? 'dark' : 'light'}
                      />
                    </div>
                  </div>

                  <div className={`mt-5 border-t pt-4 ${theme.divider}`}>
                    <ul aria-label={`Teknologi ${project.title}`} className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 3).map((tech) => (
                        <li
                          key={tech}
                          className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-medium ${theme.tag}`}
                        >
                          {tech}
                        </li>
                      ))}
                      {project.stack.length > 3 ? (
                        <li
                          className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-medium ${theme.tag}`}
                        >
                          +{project.stack.length - 3}
                        </li>
                      ) : null}
                    </ul>

                    <p className="mt-3.5 font-mono text-[11px] font-bold tracking-[0.04em] underline-offset-4 group-hover:underline">
                      Buka Studi Kasus
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line-dark bg-[#121216] px-5 py-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs leading-relaxed text-zinc-300">
            {projects.length} Proyek Aktif (src/data/projects.json) · Klik kartu mana saja untuk
            Studi Kasus Penuh
          </p>
          <Link
            to="/proyek"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-zinc-600 bg-white px-5 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
          >
            Arsip Lengkap (/proyek)
          </Link>
        </div>
      </div>
    </section>
  );
}

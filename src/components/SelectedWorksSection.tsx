import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '../schemas/content';

export interface SelectedWorksSectionProps {
  projects: Project[];
}

interface CardThemeTokens {
  surface: string;
  meta: string;
  subtitle: string;
  divider: string;
  cta: string;
  frameBg: string;
  tick: string;
  slotText: string;
  slotHint: string;
}

const DARK_CARD_BASE: Omit<CardThemeTokens, 'surface'> = {
  meta: 'text-zinc-400',
  subtitle: 'text-zinc-300',
  divider: 'border-zinc-800/90',
  cta: 'text-white',
  frameBg: 'border-zinc-700/80 bg-[#0D0D11]',
  tick: 'border-zinc-500 group-hover:border-zinc-300',
  slotText: 'text-zinc-200',
  slotHint: 'text-zinc-400',
};

const LIGHT_CARD_BASE: Omit<CardThemeTokens, 'surface' | 'frameBg' | 'divider'> = {
  meta: 'text-ink-secondary',
  subtitle: 'text-ink-secondary',
  cta: 'text-ink',
  tick: 'border-zinc-400 group-hover:border-ink',
  slotText: 'text-ink',
  slotHint: 'text-ink-muted',
};

const CARD_THEME_STYLES: Record<Project['cardTheme'], CardThemeTokens> = {
  carbon: {
    ...DARK_CARD_BASE,
    surface: 'border-zinc-800 bg-gradient-to-b from-[#1A1A20] to-[#111115] text-white',
  },
  graphite: {
    ...DARK_CARD_BASE,
    surface: 'border-zinc-700/75 bg-gradient-to-b from-[#1E1E25] to-[#131318] text-white',
  },
  white: {
    ...LIGHT_CARD_BASE,
    surface: 'border-line-light bg-white text-ink',
    divider: 'border-line-light',
    frameBg: 'border-zinc-300 bg-[#F4F4F5]',
  },
  mist: {
    ...LIGHT_CARD_BASE,
    surface: 'border-line-light bg-[#F4F4F5] text-ink',
    divider: 'border-zinc-300/80',
    frameBg: 'border-zinc-300 bg-white',
  },
};

const CORNER_TICKS = [
  'left-2.5 top-2.5 border-l border-t',
  'right-2.5 top-2.5 border-r border-t',
  'bottom-2.5 left-2.5 border-b border-l',
  'bottom-2.5 right-2.5 border-b border-r',
] as const;

export function SelectedWorksSection({ projects }: SelectedWorksSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [failedThumbnails, setFailedThumbnails] = useState<Record<string, boolean>>({});

  const featured = projects.filter((project) => project.isFeatured).slice(0, 4);
  const visibleProjects = featured.length > 0 ? featured : projects.slice(0, 4);
  const headingText =
    visibleProjects.length === 4
      ? 'Empat Karya Nyata yang Sudah Dibangun'
      : `${visibleProjects.length} Karya Nyata yang Sudah Dibangun`;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!gridRef.current || visibleProjects.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('[data-work-card]', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [visibleProjects.length]);

  return (
    <section
      ref={sectionRef}
      id="karya"
      aria-labelledby="selected-works-heading"
      className="scroll-mt-0 bg-carbon-stage px-5 pb-16 pt-24 text-white sm:px-8 lg:px-12 xl:flex xl:max-h-[1080px] xl:min-h-[100dvh] xl:flex-col xl:justify-center xl:pb-8 xl:pt-[84px] wide:pb-10 wide:pt-24"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-zinc-400">
              SELECTED WORKS · REKAM JEJAK NYATA GITHUB
            </p>
            <h2
              id="selected-works-heading"
              className="mt-1.5 font-display text-[30px] font-bold leading-[1.08] tracking-[-0.01em] text-white sm:text-[34px] wide:text-[40px]"
            >
              {headingText}
            </h2>
          </div>

          <a
            href="https://github.com/jovankasd"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-zinc-500 bg-zinc-900/75 px-5 font-mono text-xs font-semibold tracking-[0.06em] text-zinc-100 transition-colors hover:border-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:self-auto"
          >
            <span>GITHUB.COM/JOVANKASD</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div
          ref={gridRef}
          className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 wide:mt-7 wide:gap-5"
        >
          {visibleProjects.map((project) => {
            const theme = CARD_THEME_STYLES[project.cardTheme];
            const hasValidThumbnail = Boolean(project.thumbnailPath) && !failedThumbnails[project.slug];

            return (
              <article key={project.slug} data-work-card className="flex flex-col">
                <Link
                  to={`/proyek/${project.slug}`}
                  className={`group flex flex-1 flex-col justify-between rounded-2xl border p-3.5 wide:p-4 motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(0,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${theme.surface}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-semibold">
                      <span className={theme.meta}>{project.number}</span>
                      <span className={theme.meta}>{project.demoNote}</span>
                    </div>

                    <div
                      className={`relative mt-2.5 aspect-[16/10] w-full overflow-hidden rounded-xl border ${theme.frameBg}`}
                    >
                      {hasValidThumbnail ? (
                        <img
                          src={project.thumbnailPath}
                          alt={`Pratinjau halaman depan ${project.title}`}
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setFailedThumbnails((prev) =>
                              prev[project.slug] ? prev : { ...prev, [project.slug]: true },
                            )
                          }
                          className="h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div
                          data-testid="project-thumbnail-placeholder"
                          className="relative flex h-full w-full flex-col items-center justify-center px-4 text-center"
                        >
                          {CORNER_TICKS.map((cornerClass) => (
                            <span
                              key={cornerClass}
                              aria-hidden="true"
                              className={`pointer-events-none absolute h-2.5 w-2.5 transition-colors ${cornerClass} ${theme.tick}`}
                            />
                          ))}
                          <p className={`text-[11px] font-semibold leading-snug ${theme.slotText}`}>
                            Slot Foto Halaman Depan Proyek
                          </p>
                          <p
                            className={`mt-1 font-mono text-[9.5px] font-medium tracking-[0.06em] ${theme.slotHint}`}
                          >
                            16:10 · Pratinjau Beranda
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <h3 className="font-display text-[18px] font-bold leading-[1.15] tracking-[-0.01em] wide:text-[20px]">
                        {project.title.toUpperCase()}
                      </h3>
                      <p
                        className={`mt-1 line-clamp-1 font-mono text-[10px] font-bold tracking-[0.06em] ${theme.subtitle}`}
                      >
                        {project.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className={`mt-3 border-t pt-2.5 wide:mt-4 wide:pt-3 ${theme.divider}`}>
                    <p
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.04em] underline-offset-4 group-hover:underline ${theme.cta}`}
                    >
                      <span>Buka Studi Kasus</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-line-dark/90 pt-4 sm:flex-row sm:items-center wide:mt-6 wide:pt-5">
          <p className="font-mono text-xs leading-relaxed text-zinc-400">
            {projects.length} Studi Kasus Terkurasi · Klik proyek untuk membedah arsitektur lengkap
          </p>
          <Link
            to="/proyek"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-zinc-500 bg-white px-5 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Lihat Arsip Lengkap
          </Link>
        </div>
      </div>
    </section>
  );
}

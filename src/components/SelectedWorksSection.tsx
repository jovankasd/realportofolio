import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { localizeProfile, localizeProject } from '../i18n/translations';
import type { ProfileData, Project } from '../schemas/content';
import { Magnetic } from './Magnetic';
import { ProjectVisualPreview } from './ProjectVisualPreview';
import { TransitionLink } from './TransitionLink';

export interface SelectedWorksSectionProps {
  projects: Project[];
  profile: ProfileData;
}

export function SelectedWorksSection({ projects, profile }: SelectedWorksSectionProps) {
  const { locale, t } = useLocale();
  const activeProfile = localizeProfile(profile, locale);
  const localizedProjects = projects.map((project) => localizeProject(project, locale));

  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<((value: number) => void) | null>(null);
  const quickYRef = useRef<((value: number) => void) | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lastActiveIndex, setLastActiveIndex] = useState(0);
  const [isPointerFine, setIsPointerFine] = useState(false);

  const featured = localizedProjects.filter((project) => project.isFeatured).slice(0, 4);
  const visibleProjects = featured.length > 0 ? featured : localizedProjects.slice(0, 4);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsPointerFine(fine);

    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('[data-work-reveal]', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      if (fine && previewRef.current) {
        quickXRef.current = gsap.quickTo(previewRef.current, 'x', {
          duration: 0.48,
          ease: 'power3.out',
        });
        quickYRef.current = gsap.quickTo(previewRef.current, 'y', {
          duration: 0.48,
          ease: 'power3.out',
        });
      }
    }, sectionRef);

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      ctx.revert();
    };
  }, [visibleProjects.length]);

  const handleListMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isPointerFine || !previewRef.current) return;
    const width = 396;
    const height = 278;
    const preferRightX = event.clientX + 28;
    const rawX =
      preferRightX + width <= window.innerWidth - 24
        ? preferRightX
        : event.clientX - width - 28;
    const targetX = Math.min(Math.max(rawX, 24), window.innerWidth - width - 24);
    const targetY = Math.min(Math.max(event.clientY - height / 2, 88), window.innerHeight - height - 24);
    if (quickXRef.current && quickYRef.current) {
      quickXRef.current(targetX);
      quickYRef.current(targetY);
    } else {
      previewRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    }
  };

  const handleActivateRow = (index: number) => {
    setHoveredIndex(index);
    setLastActiveIndex(index);
  };

  const isPreviewVisible = hoveredIndex !== null && isPointerFine;
  const activeReelIndex = hoveredIndex ?? lastActiveIndex;

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="selected-work-heading"
      className="bg-canvas px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        {/* Editorial Intro Statement */}
        <div
          data-work-reveal
          className="grid grid-cols-1 gap-8 border-b border-border pb-16 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-24"
        >
          <p className="font-display text-[26px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[34px] lg:col-span-8 lg:text-[42px]">
            {activeProfile.identity.statementLead}{' '}
            <span className="font-editorial text-[1.15em] font-normal italic text-ink">
              {activeProfile.identity.statementAccent}
            </span>
            {activeProfile.identity.statementTail.startsWith(',') ? '' : ' '}
            {activeProfile.identity.statementTail}
          </p>

          <div className="flex flex-col items-start justify-between gap-6 lg:col-span-4">
            <p className="text-[15px] leading-[1.65] text-ink-secondary">
              {activeProfile.identity.statementNote}
            </p>
            <Magnetic strength={0.2}>
              <a
                href="#about"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-ink bg-transparent px-6 text-[13.5px] font-medium text-ink transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t.works.aboutApproachCta}
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Selected Work Header */}
        <div
          data-work-reveal
          className="mt-16 flex flex-wrap items-end justify-between gap-4 lg:mt-24"
        >
          <div className="flex items-baseline gap-3">
            <h2
              id="selected-work-heading"
              className="font-display text-[28px] font-medium tracking-[-0.03em] text-ink sm:text-[36px]"
            >
              {t.works.heading}
            </h2>
            <span className="font-mono text-[13px] text-ink-muted tabular-nums">
              ({String(visibleProjects.length).padStart(2, '0')})
            </span>
          </div>

          <TransitionLink
            to="/work"
            transitionLabel={t.nav.allWorkLabel}
            className="inline-flex min-h-[44px] items-center font-mono text-[12.5px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {t.works.viewArchive(projects.length)}
          </TransitionLink>
        </div>

        {/* Desktop Interactive Hairline Index + Cursor-Tracking Floating Visual Plate */}
        <div
          ref={listRef}
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
          className="relative mt-8 hidden lg:block"
        >
          <div className="border-t border-border">
            {visibleProjects.map((project, index) => {
              const isRowActive = hoveredIndex === index;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== index;

              return (
                <article
                  key={project.slug}
                  data-work-reveal
                  className="border-b border-border"
                >
                  <TransitionLink
                    to={`/work/${project.slug}`}
                    transitionLabel={project.title}
                    onMouseEnter={() => handleActivateRow(index)}
                    onFocus={() => handleActivateRow(index)}
                    onBlur={() => setHoveredIndex(null)}
                    className={`group grid grid-cols-12 items-center gap-6 py-9 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                      isDimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <span className="col-span-1 font-mono text-[13px] font-medium text-ink-muted tabular-nums transition-colors group-hover:text-accent">
                      {project.number}
                    </span>

                    <div className="col-span-6">
                      <h3
                        className={`font-display text-[36px] font-medium leading-[1.08] tracking-[-0.03em] text-ink transition-transform duration-300 ease-out xl:text-[44px] ${
                          isRowActive ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      >
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] text-ink-secondary">{project.subtitle}</p>
                    </div>

                    <div className="col-span-3">
                      <p className="text-[13.5px] font-medium text-ink">{project.category}</p>
                      <p className="mt-1 truncate font-mono text-[11.5px] text-ink-muted">
                        {project.stack.slice(0, 3).join(' · ')}
                      </p>
                    </div>

                    <div className="col-span-2 flex flex-col items-end text-right font-mono text-[12px] tabular-nums">
                      <span className="text-ink">{project.year ?? '2026'}</span>
                      <span className="mt-1 text-ink-muted">{project.demoNote}</span>
                    </div>
                  </TransitionLink>
                </article>
              );
            })}
          </div>

          {/* Cursor-following visual reel (Desktop fine-pointer only) */}
          <div
            ref={previewRef}
            aria-hidden="true"
            data-testid="floating-project-preview"
            className={`pointer-events-none fixed left-0 top-0 z-30 w-[396px] overflow-hidden rounded-[4px] border border-border-dark bg-obsidian p-2 shadow-[0_28px_72px_rgba(17,18,20,0.28)] transition-opacity duration-200 ${
              isPreviewVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="relative h-[236px] w-full overflow-hidden rounded-[2px]">
              <div
                className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateY(-${activeReelIndex * 100}%)` }}
              >
                {visibleProjects.map((project) => (
                  <div key={project.slug} className="h-full w-full">
                    <ProjectVisualPreview
                      project={project}
                      size="compact"
                      decorative
                      className="h-full w-full border-0"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10.5px] text-on-dark-muted tabular-nums">
              <span>
                {visibleProjects[activeReelIndex]?.number ?? '01'} /{' '}
                {String(visibleProjects.length).padStart(2, '0')}
              </span>
              <span className="font-medium text-accent-light">{t.works.openCaseStudy}</span>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Editorial Stacked Showcase */}
        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2 lg:hidden">
          {visibleProjects.map((project) => (
            <article key={project.slug} className="flex flex-col">
              <TransitionLink
                to={`/work/${project.slug}`}
                transitionLabel={project.title}
                className="group flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <ProjectVisualPreview
                  project={project}
                  size="compact"
                  decorative
                  className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                />

                <div className="mt-4 flex items-center justify-between gap-3 border-b border-border pb-2.5 font-mono text-[11px] text-ink-muted tabular-nums">
                  <span className="truncate">
                    {project.number} · {project.category}
                  </span>
                  <span className="shrink-0 whitespace-nowrap">{project.demoNote}</span>
                </div>

                <h3 className="mt-3 font-display text-[24px] font-medium leading-[1.15] tracking-[-0.025em] text-ink transition-colors group-hover:text-accent">
                  {project.title}
                </h3>

                <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-ink-secondary">
                  {project.summary}
                </p>

                <p className="mt-3 font-mono text-[11.5px] text-ink-muted">
                  {project.stack.slice(0, 4).join(' · ')}
                </p>
              </TransitionLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

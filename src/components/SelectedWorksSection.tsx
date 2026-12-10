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
  const mobileCarouselRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<((value: number) => void) | null>(null);
  const quickYRef = useRef<((value: number) => void) | null>(null);
  const activeSlideIndexRef = useRef(0);
  const interactionPauseTimerRef = useRef<number | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lastActiveIndex, setLastActiveIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [isAutoSwipePaused, setIsAutoSwipePaused] = useState(false);
  const [isCarouselInteracting, setIsCarouselInteracting] = useState(false);
  const [isCarouselInView, setIsCarouselInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const featured = localizedProjects.filter((project) => project.isFeatured).slice(0, 4);
  const visibleProjects = featured.length > 0 ? featured : localizedProjects.slice(0, 4);

  useEffect(() => {
    activeSlideIndexRef.current = activeSlideIndex;
  }, [activeSlideIndex]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileViewport = window.matchMedia('(max-width: 767px)').matches;
    setIsPointerFine(fine);
    setPrefersReducedMotion(reduced);

    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (!isMobileViewport) {
        gsap.from('[data-work-reveal]', {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }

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

  // Track carousel visibility so mobile auto-swipe runs only when visible on screen
  useEffect(() => {
    const container = mobileCarouselRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsCarouselInView(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Auto-swipe mobile project carousel every 4.5s (pauses on user touch/focus, reduced motion, or manual pause)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    if (visibleProjects.length <= 1) return;
    if (prefersReducedMotion || isAutoSwipePaused || isCarouselInteracting || !isCarouselInView) {
      return;
    }

    const mobileMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 767px)')
        : null;
    if (mobileMedia && !mobileMedia.matches) return;

    const intervalId = window.setInterval(() => {
      if (mobileMedia && !mobileMedia.matches) return;
      const container = mobileCarouselRef.current;
      if (!container) return;
      const slides = container.querySelectorAll<HTMLElement>('[data-work-slide]');
      if (slides.length <= 1) return;

      const nextIndex = (activeSlideIndexRef.current + 1) % slides.length;
      const target = slides[nextIndex];
      if (!target) return;

      activeSlideIndexRef.current = nextIndex;
      setActiveSlideIndex(nextIndex);
      container.scrollTo({
        left: Math.max(0, target.offsetLeft - 20),
        behavior: 'smooth',
      });
    }, 4500);

    return () => window.clearInterval(intervalId);
  }, [
    isAutoSwipePaused,
    isCarouselInView,
    isCarouselInteracting,
    prefersReducedMotion,
    visibleProjects.length,
  ]);

  useEffect(() => {
    return () => {
      if (interactionPauseTimerRef.current !== null) {
        window.clearTimeout(interactionPauseTimerRef.current);
      }
    };
  }, []);

  const pauseAutoTemporarily = () => {
    if (interactionPauseTimerRef.current !== null) {
      window.clearTimeout(interactionPauseTimerRef.current);
      interactionPauseTimerRef.current = null;
    }
    setIsCarouselInteracting(true);
  };

  const scheduleAutoResume = (delayMs = 5500) => {
    if (interactionPauseTimerRef.current !== null) {
      window.clearTimeout(interactionPauseTimerRef.current);
    }
    interactionPauseTimerRef.current = window.setTimeout(() => {
      setIsCarouselInteracting(false);
      interactionPauseTimerRef.current = null;
    }, delayMs);
  };

  const handleMobileCarouselScroll = () => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const firstCard = container.querySelector<HTMLElement>('[data-work-slide]');
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 16;
    if (step <= 0) return;
    const nextIndex = Math.min(
      visibleProjects.length - 1,
      Math.max(0, Math.round(container.scrollLeft / step)),
    );
    activeSlideIndexRef.current = nextIndex;
    setActiveSlideIndex(nextIndex);
  };

  const scrollToMobileSlide = (index: number) => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const slides = container.querySelectorAll<HTMLElement>('[data-work-slide]');
    const target = slides[index];
    if (!target) return;
    pauseAutoTemporarily();
    scheduleAutoResume(6000);
    activeSlideIndexRef.current = index;
    setActiveSlideIndex(index);
    container.scrollTo({
      left: Math.max(0, target.offsetLeft - 20),
      behavior: 'smooth',
    });
  };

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
      className="bg-canvas px-5 py-12 text-ink sm:px-8 sm:py-16 lg:px-12 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        {/* Editorial Intro Statement */}
        <div
          data-work-reveal
          className="grid grid-cols-1 gap-6 border-b border-border pb-10 sm:gap-8 sm:pb-14 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-24"
        >
          <p className="font-display text-[25px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[34px] lg:col-span-8 lg:text-[42px]">
            {activeProfile.identity.statementLead}{' '}
            <span className="font-editorial text-[1.15em] font-normal italic text-ink">
              {activeProfile.identity.statementAccent}
            </span>
            {activeProfile.identity.statementTail.startsWith(',') ? '' : ' '}
            {activeProfile.identity.statementTail}
          </p>

          <div className="flex flex-col items-start justify-between gap-5 lg:col-span-4 lg:gap-6">
            <div className="space-y-3">
              <p className="text-[14.5px] leading-[1.6] text-ink lg:hidden">
                {activeProfile.identity.heroBio}
              </p>
              <p className="text-[14.5px] leading-[1.6] text-ink-secondary lg:text-[15px] lg:leading-[1.65]">
                {activeProfile.identity.statementNote}
              </p>
            </div>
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
          className="mt-10 flex flex-wrap items-end justify-between gap-3 sm:mt-14 lg:mt-24"
        >
          <div className="flex items-baseline gap-2.5 sm:gap-3">
            <h2
              id="selected-work-heading"
              className="font-display text-[26px] font-medium tracking-[-0.03em] text-ink sm:text-[36px]"
            >
              {t.works.heading}
            </h2>
            <span className="font-mono text-[12.5px] text-ink-muted tabular-nums sm:text-[13px]">
              ({String(visibleProjects.length).padStart(2, '0')})
            </span>
          </div>

          <TransitionLink
            to="/work"
            transitionLabel={t.nav.allWorkLabel}
            className="inline-flex min-h-[44px] items-center font-mono text-[12px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:text-[12.5px]"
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

        {/* Mobile Horizontal Peek Carousel (< 768px) + Tablet 2-Column Editorial Grid (768px - 1023px) */}
        <div className="mt-6 md:mt-8 lg:hidden">
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileCarouselScroll}
            onTouchStart={pauseAutoTemporarily}
            onTouchEnd={() => scheduleAutoResume(5500)}
            onTouchCancel={() => scheduleAutoResume(5500)}
            onPointerDown={pauseAutoTemporarily}
            onPointerUp={() => scheduleAutoResume(5500)}
            onFocus={pauseAutoTemporarily}
            onBlur={() => scheduleAutoResume(3000)}
            role="region"
            aria-label={t.works.carouselLabel}
            className="-mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            {visibleProjects.map((project) => (
              <article
                key={project.slug}
                data-work-slide
                className="flex w-[84vw] max-w-[332px] shrink-0 snap-start flex-col md:w-auto md:max-w-none md:shrink"
              >
                <TransitionLink
                  to={`/work/${project.slug}`}
                  transitionLabel={project.title}
                  className="group flex flex-1 flex-col rounded-[6px] border border-border bg-surface p-3.5 transition-transform duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:rounded-none md:border-0 md:bg-transparent md:p-0"
                >
                  <ProjectVisualPreview
                    project={project}
                    size="compact"
                    decorative
                    className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                  />

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-b border-border pb-2 font-mono text-[10.5px] text-ink-muted tabular-nums sm:text-[11px]">
                    <span className="truncate">
                      {project.number} · {project.category}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">{project.demoNote}</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-[22px] font-medium leading-[1.15] tracking-[-0.025em] text-ink transition-colors group-hover:text-accent md:mt-3 md:text-[24px]">
                    {project.title}
                  </h3>

                  <p className="mt-1.5 text-[13.5px] leading-[1.5] text-ink-secondary md:hidden">
                    <span className="font-medium text-ink">{project.subtitle}</span>
                    {project.roleProof ? ` · ${project.roleProof}` : ''}
                  </p>

                  <p className="mt-2 hidden text-[14px] leading-[1.6] text-ink-secondary md:line-clamp-2">
                    {project.summary}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3 font-mono text-[11px] text-ink-muted">
                    <span className="truncate">
                      {project.stack.slice(0, 2).join(' · ')}
                    </span>
                    <span className="shrink-0 font-medium text-accent md:hidden">
                      {t.works.openCaseStudy}
                    </span>
                  </div>
                </TransitionLink>
              </article>
            ))}
          </div>

          {/* Mobile Slide Indicator, Counter, & Auto-Swipe Pause Control */}
          <div className="mt-3 flex items-center justify-between gap-2 md:hidden">
            <div className="flex items-center">
              {visibleProjects.map((project, index) => {
                const isActive = activeSlideIndex === index;
                return (
                  <button
                    key={`slide-dot-${project.slug}`}
                    type="button"
                    aria-label={`${project.number} ${project.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => scrollToMobileSlide(index)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-[3px] rounded-full transition-all duration-300 ${
                        isActive ? 'w-7 bg-ink' : 'w-3.5 bg-border-strong/55'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
              <span>
                {String(activeSlideIndex + 1).padStart(2, '0')} /{' '}
                {String(visibleProjects.length).padStart(2, '0')}
              </span>
              {!prefersReducedMotion ? (
                <button
                  type="button"
                  aria-pressed={isAutoSwipePaused}
                  aria-label={
                    isAutoSwipePaused ? t.works.resumeAutoSwipe : t.works.pauseAutoSwipe
                  }
                  onClick={() => setIsAutoSwipePaused((prev) => !prev)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] px-2 font-mono text-[11px] text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isAutoSwipePaused ? 'bg-border-strong' : 'bg-accent'
                    }`}
                  />
                  <span>{isAutoSwipePaused ? t.works.pausedLabel : t.works.autoSwipeLabel}</span>
                </button>
              ) : (
                <span>· {t.works.swipeHint}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

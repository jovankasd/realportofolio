import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { localizeProfile } from '../i18n/translations';
import type { ProfileData, Project } from '../schemas/content';
import { Magnetic } from './Magnetic';
import { Navbar } from './Navbar';

export interface HeroSectionProps {
  profile: ProfileData;
  projects: Project[];
  hasCertifications: boolean;
  includeNavbar?: boolean;
}

export function HeroSection({
  profile,
  projects,
  hasCertifications,
  includeNavbar = true,
}: HeroSectionProps) {
  const { locale, t } = useLocale();
  const activeProfile = localizeProfile(profile, locale);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isMotionPaused, setIsMotionPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Subtle entrance reveal for editorial metadata & portrait
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPrefersReducedMotion(reduced);
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Scroll-direction & velocity-reactive kinetic name marquee (GPU translate3d, clean pause/reduced-motion)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    if (prefersReducedMotion || isMotionPaused) return;

    let xPercent = 0;
    let direction = -1;
    let velocityBoost = 0;
    let lastScrollY = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1;
        velocityBoost = Math.min(Math.abs(delta) * 0.008, 0.32);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const tick = () => {
      const baseSpeed = 0.028;
      xPercent += (baseSpeed + velocityBoost) * direction;
      velocityBoost *= 0.92;

      if (xPercent <= -50) {
        xPercent += 50;
      } else if (xPercent > 0) {
        xPercent -= 50;
      }

      track.style.transform = `translate3d(${xPercent}%, 0, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, isMotionPaused]);

  const isStaticDisplay = prefersReducedMotion || isMotionPaused;

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={`Introduction for ${profile.identity.fullName}`}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#DCDCD7] pt-20 text-ink md:pt-24"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 72% 62% at 50% 42%, rgba(244, 244, 240, 0.78) 0%, rgba(220, 220, 215, 0.25) 56%, rgba(196, 196, 190, 0.42) 100%)',
      }}
    >
      {includeNavbar ? (
        <Navbar hasCertifications={hasCertifications} brandName={profile.identity.fullName} />
      ) : null}

      {/* Full-Bleed Cutout Portrait Stage (Desktop centered full-height, grounded flush to bottom edge) */}
      <div
        data-hero-reveal
        className="pointer-events-none relative z-10 order-2 mx-auto mt-6 flex w-full items-end justify-center lg:absolute lg:inset-x-0 lg:bottom-0 lg:order-none lg:mt-0 lg:h-[90%]"
      >
        <img
          src={profile.identity.portraitPath}
          alt={`${profile.identity.fullName}, ${profile.identity.roleTag}`}
          width={753}
          height={918}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block h-[50dvh] max-h-[460px] w-auto select-none object-contain object-bottom grayscale contrast-[1.06] sm:h-[56dvh] sm:max-h-[540px] lg:h-full lg:max-h-[780px]"
        />
      </div>

      {/* Editorial Left & Right Floating Anchors in Open Studio Space */}
      <div
        data-testid="hero-editorial-anchors"
        className="pointer-events-none relative z-30 order-1 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-start px-5 pt-4 sm:px-8 lg:order-none lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:pb-44 lg:pt-0"
      >
        {/* Left Anchor: Location & Concise Positioning */}
        <div
          data-hero-reveal
          className="pointer-events-auto max-w-[38ch] lg:max-w-[310px] lg:self-center"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] font-medium text-ink-secondary tabular-nums">
            <span aria-hidden="true" className="inline-block h-px w-5 shrink-0 bg-ink" />
            <span className="whitespace-nowrap">{activeProfile.identity.locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {t.hero.shippedSystems(String(projects.length).padStart(2, '0'))}
            </span>
          </div>

          <p className="mt-4 text-[15.5px] leading-[1.6] text-ink sm:text-[16.5px]">
            {activeProfile.identity.heroBio}
          </p>
        </div>

        {/* Right Anchor: Role Title & Primary Studio Actions */}
        <div
          data-hero-reveal
          className="pointer-events-auto mt-6 flex flex-col items-start lg:mt-0 lg:max-w-[310px] lg:items-end lg:self-center lg:text-right"
        >
          <p className="font-mono text-[11.5px] font-medium text-ink-secondary">
            {t.hero.degreeLine}
          </p>
          <p className="mt-2 font-display text-[26px] font-medium leading-[1.12] tracking-[-0.03em] text-ink sm:text-[30px] xl:text-[34px]">
            {activeProfile.identity.roleTag}
          </p>

          <div className="mt-5 flex flex-col items-start gap-2.5 lg:items-end">
            <Magnetic strength={0.22}>
              <a
                href="#work"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-ink px-7 text-[13.5px] font-medium text-on-dark transition-colors duration-200 hover:bg-accent hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t.hero.selectedWorkCta}
              </a>
            </Magnetic>

            <div className="flex items-center gap-5">
              <a
                href={activeProfile.identity.cvPath}
                download
                className="inline-flex min-h-[44px] items-center text-[13.5px] font-medium text-ink underline decoration-ink/50 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                {t.hero.resumeLink}
              </a>

              <a
                href={activeProfile.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center text-[13.5px] font-medium text-ink-secondary underline decoration-ink/30 underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grounded Obsidian Scrim + Giant Kinetic Display Name */}
      <div
        data-testid="hero-bottom-scrim"
        className="pointer-events-none relative z-20 order-3 -mt-28 w-full pb-5 pt-28 sm:-mt-32 sm:pb-6 sm:pt-32 lg:absolute lg:inset-x-0 lg:bottom-0 lg:order-none lg:mt-0 lg:pb-6 lg:pt-40"
        style={{
          background:
            'linear-gradient(180deg, rgba(20, 21, 23, 0) 0%, rgba(20, 21, 23, 0.14) 24%, rgba(20, 21, 23, 0.45) 46%, rgba(20, 21, 23, 0.82) 68%, rgba(20, 21, 23, 0.96) 100%)',
        }}
      >
        <div className="w-full overflow-hidden">
          {isStaticDisplay ? (
            <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
              <h1 className="font-display text-[clamp(2.75rem,9.2vw,8.75rem)] font-medium leading-[0.94] tracking-[-0.04em] text-on-dark">
                {profile.identity.fullName}
              </h1>
            </div>
          ) : (
            <div
              ref={trackRef}
              data-testid="hero-kinetic-track"
              className="flex w-max items-baseline whitespace-nowrap will-change-transform"
            >
              <div className="flex shrink-0 items-baseline">
                <h1 className="pr-8 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark sm:pr-12">
                  {profile.identity.fullName}
                </h1>
                <span
                  aria-hidden="true"
                  className="pr-8 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 sm:pr-12"
                >
                  ·
                </span>
                <span
                  aria-hidden="true"
                  className="pr-8 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark sm:pr-12"
                >
                  {profile.identity.fullName}
                </span>
                <span
                  aria-hidden="true"
                  className="pr-8 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 sm:pr-12"
                >
                  ·
                </span>
              </div>

              <div aria-hidden="true" className="flex shrink-0 items-baseline">
                <span className="pr-8 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark sm:pr-12">
                  {profile.identity.fullName}
                </span>
                <span className="pr-8 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 sm:pr-12">
                  ·
                </span>
                <span className="pr-8 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark sm:pr-12">
                  {profile.identity.fullName}
                </span>
                <span className="pr-8 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 sm:pr-12">
                  ·
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Accessible Scroll Prompt + Motion Pause Control (R-39) */}
        <div className="mx-auto mt-3 flex w-full max-w-[1380px] items-center justify-between px-5 font-mono text-[11px] text-on-dark-muted sm:px-8 lg:px-12">
          <a
            href="#work"
            className="pointer-events-auto inline-flex min-h-[36px] items-center transition-colors hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
          >
            {t.hero.scrollPrompt}
          </a>

          {!prefersReducedMotion ? (
            <button
              type="button"
              onClick={() => setIsMotionPaused((prev) => !prev)}
              aria-pressed={isMotionPaused}
              className="pointer-events-auto inline-flex min-h-[36px] items-center px-2 font-mono text-[11px] text-on-dark-muted transition-colors hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
            >
              {isMotionPaused ? t.hero.resumeMotion : t.hero.pauseMotion}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

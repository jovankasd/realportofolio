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

  // Scroll-direction & velocity-reactive kinetic name marquee (desktop >= 1024px only; static editorial H1 on mobile)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    if (prefersReducedMotion || isMotionPaused) {
      track.style.transform = '';
      return;
    }

    const desktopMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 1024px)')
        : null;

    let xPercent = 0;
    let direction = -1;
    let velocityBoost = 0;
    let lastScrollY = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      if (desktopMedia && !desktopMedia.matches) return;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1;
        velocityBoost = Math.min(Math.abs(delta) * 0.008, 0.32);
      }
    };

    const tick = () => {
      if (desktopMedia && !desktopMedia.matches) {
        track.style.transform = '';
        rafId = 0;
        return;
      }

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

    const syncViewportMode = () => {
      if (desktopMedia && !desktopMedia.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        xPercent = 0;
        track.style.transform = '';
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    desktopMedia?.addEventListener?.('change', syncViewportMode);
    syncViewportMode();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      desktopMedia?.removeEventListener?.('change', syncViewportMode);
      if (rafId) window.cancelAnimationFrame(rafId);
      track.style.transform = '';
    };
  }, [prefersReducedMotion, isMotionPaused]);

  const isStaticDisplay = prefersReducedMotion || isMotionPaused;

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={`Introduction for ${profile.identity.fullName}`}
      className="relative flex h-[100svh] min-h-[620px] max-h-[900px] flex-col justify-between overflow-hidden bg-[#DCDCD7] pt-[72px] text-ink lg:h-auto lg:min-h-[100dvh] lg:max-h-none lg:pt-24"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 72% 62% at 50% 42%, rgba(244, 244, 240, 0.78) 0%, rgba(220, 220, 215, 0.25) 56%, rgba(196, 196, 190, 0.42) 100%)',
      }}
    >
      {includeNavbar ? (
        <Navbar hasCertifications={hasCertifications} brandName={profile.identity.fullName} />
      ) : null}

      {/* Full-Bleed Cutout Portrait Stage (Centered magazine-cover framing on mobile, grounded flush on desktop) */}
      <div
        data-hero-reveal
        className="pointer-events-none absolute inset-x-0 bottom-[108px] z-10 flex h-[70%] items-end justify-center sm:bottom-[116px] sm:h-[74%] lg:bottom-0 lg:h-[90%]"
      >
        <img
          src={profile.identity.portraitPath}
          alt={`${profile.identity.fullName}, ${profile.identity.roleTag}`}
          width={753}
          height={918}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block h-full max-h-[580px] w-auto max-w-none select-none object-contain object-bottom grayscale contrast-[1.06] sm:max-h-[640px] lg:max-h-[780px]"
        />
      </div>

      {/* Editorial Anchors (Mobile: location top + role/actions bottom in normal flow; Desktop: open left/right wings) */}
      <div
        data-testid="hero-editorial-anchors"
        className="pointer-events-none contents z-30 lg:relative lg:mx-auto lg:flex lg:w-full lg:max-w-[1380px] lg:flex-1 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:pb-44 lg:pt-0"
      >
        {/* Left Anchor: Location & Concise Positioning */}
        <div
          data-hero-reveal
          className="pointer-events-auto relative z-30 order-1 px-5 pt-2 sm:px-8 lg:order-none lg:max-w-[310px] lg:self-center lg:p-0"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] font-medium text-ink-secondary tabular-nums">
            <span aria-hidden="true" className="inline-block h-px w-5 shrink-0 bg-ink" />
            <span className="whitespace-nowrap">{activeProfile.identity.locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {t.hero.shippedSystems(String(projects.length).padStart(2, '0'))}
            </span>
          </div>

          <p className="mt-4 hidden text-[15.5px] leading-[1.6] text-ink lg:block lg:text-[16.5px]">
            {activeProfile.identity.heroBio}
          </p>
        </div>

        {/* Right Anchor: Role Title & Primary Studio Actions */}
        <div
          data-hero-reveal
          className="pointer-events-auto relative z-30 order-3 flex flex-col items-start bg-obsidian px-5 pb-6 pt-2.5 text-on-dark sm:px-8 lg:order-none lg:mt-0 lg:max-w-[310px] lg:items-end lg:self-center lg:bg-transparent lg:p-0 lg:text-right lg:text-ink"
        >
          <p className="font-mono text-[11px] font-medium text-on-dark-muted lg:text-[11.5px] lg:text-ink-secondary">
            {t.hero.degreeLine}
          </p>
          <p className="mt-1 font-display text-[18px] font-medium leading-[1.18] tracking-[-0.02em] text-on-dark/95 sm:text-[20px] lg:mt-2 lg:text-[30px] lg:leading-[1.12] lg:tracking-[-0.03em] lg:text-ink xl:text-[34px]">
            {activeProfile.identity.roleTag}
          </p>

          <div className="mt-4 flex w-full flex-wrap items-center gap-x-4 gap-y-2 lg:mt-5 lg:w-auto lg:flex-col lg:items-end lg:gap-2.5">
            <Magnetic strength={0.22}>
              <a
                href="#work"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-on-dark px-6 text-[13.5px] font-medium text-ink transition-colors duration-200 hover:bg-accent hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark lg:bg-ink lg:px-7 lg:text-on-dark lg:focus-visible:outline-ink"
              >
                {t.hero.selectedWorkCta}
              </a>
            </Magnetic>

            <div className="flex items-center gap-4 lg:gap-5">
              <a
                href={activeProfile.identity.cvPath}
                download
                className="inline-flex min-h-[44px] items-center px-1 text-[13.5px] font-medium text-on-dark underline decoration-on-dark/45 underline-offset-[6px] transition-colors hover:text-accent-light hover:decoration-accent-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-dark lg:px-0 lg:text-ink lg:decoration-ink/50 lg:hover:text-accent lg:hover:decoration-accent lg:focus-visible:outline-ink"
              >
                {t.hero.resumeLink}
              </a>

              <a
                href={activeProfile.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 text-[13.5px] font-medium text-on-dark-muted underline decoration-on-dark/30 underline-offset-[6px] transition-colors hover:text-on-dark hover:decoration-on-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-dark lg:min-w-0 lg:px-0 lg:text-ink-secondary lg:decoration-ink/30 lg:hover:text-ink lg:hover:decoration-ink lg:focus-visible:outline-ink"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grounded Obsidian Scrim + Display Name (Static full H1 on mobile, kinetic marquee on desktop) */}
      <div
        data-testid="hero-bottom-scrim"
        className="pointer-events-none relative z-20 order-2 mt-auto w-full pb-1 pt-24 sm:pt-28 lg:absolute lg:inset-x-0 lg:bottom-0 lg:order-none lg:mt-0 lg:pb-6 lg:pt-40"
        style={{
          background:
            'linear-gradient(180deg, rgba(20, 21, 23, 0) 0%, rgba(20, 21, 23, 0.14) 24%, rgba(20, 21, 23, 0.52) 48%, rgba(20, 21, 23, 0.88) 74%, rgba(20, 21, 23, 1) 100%)',
        }}
      >
        <div className="w-full overflow-hidden">
          {isStaticDisplay ? (
            <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
              <h1 className="font-display text-[clamp(2.35rem,10.2vw,3.4rem)] font-medium leading-[0.95] tracking-[-0.04em] text-on-dark lg:text-[clamp(2.75rem,9.2vw,8.75rem)] lg:leading-[0.94]">
                {profile.identity.fullName}
              </h1>
            </div>
          ) : (
            <div
              ref={trackRef}
              data-testid="hero-kinetic-track"
              className="mx-auto flex w-full max-w-[1380px] items-baseline px-5 sm:px-8 lg:mx-0 lg:w-max lg:max-w-none lg:whitespace-nowrap lg:px-0 lg:will-change-transform"
            >
              <div className="flex shrink-0 items-baseline max-lg:w-full">
                <h1 className="font-display text-[clamp(2.35rem,10.2vw,3.4rem)] font-medium leading-[0.95] tracking-[-0.04em] text-on-dark lg:pr-12 lg:text-[clamp(3.3rem,10.8vw,10.25rem)] lg:leading-[0.92]">
                  {profile.identity.fullName}
                </h1>
                <span
                  aria-hidden="true"
                  className="hidden pr-12 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 lg:inline"
                >
                  ·
                </span>
                <span
                  aria-hidden="true"
                  className="hidden pr-12 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark lg:inline"
                >
                  {profile.identity.fullName}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden pr-12 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55 lg:inline"
                >
                  ·
                </span>
              </div>

              <div aria-hidden="true" className="hidden shrink-0 items-baseline lg:flex">
                <span className="pr-12 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark">
                  {profile.identity.fullName}
                </span>
                <span className="pr-12 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55">
                  ·
                </span>
                <span className="pr-12 font-display text-[clamp(3.3rem,10.8vw,10.25rem)] font-medium leading-[0.92] tracking-[-0.04em] text-on-dark">
                  {profile.identity.fullName}
                </span>
                <span className="pr-12 font-editorial text-[clamp(2.8rem,9vw,8.5rem)] italic leading-[0.92] text-on-dark/55">
                  ·
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Accessible Scroll Prompt + Motion Pause Control (Desktop marquee controls, R-39) */}
        <div className="mx-auto mt-3 hidden w-full max-w-[1380px] items-center justify-between px-5 font-mono text-[11px] text-on-dark-muted sm:px-8 lg:flex lg:px-12">
          <a
            href="#work"
            className="pointer-events-auto inline-flex min-h-[44px] items-center transition-colors hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
          >
            {t.hero.scrollPrompt}
          </a>

          {!prefersReducedMotion ? (
            <button
              type="button"
              onClick={() => setIsMotionPaused((prev) => !prev)}
              aria-pressed={isMotionPaused}
              className="pointer-events-auto inline-flex min-h-[44px] items-center px-2 font-mono text-[11px] text-on-dark-muted transition-colors hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
            >
              {isMotionPaused ? t.hero.resumeMotion : t.hero.pauseMotion}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

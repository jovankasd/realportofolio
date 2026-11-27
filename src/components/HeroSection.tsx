import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ProfileData } from '../schemas/content';
import { HeroCanvas3D } from './HeroCanvas3D';
import { Navbar } from './Navbar';

export interface HeroSectionProps {
  profile: ProfileData;
  projectCount: number;
  hasCertifications: boolean;
  includeNavbar?: boolean;
}

const HERO_WORDMARK = 'PORTFOLIO'.split('');

interface OrbitCardLayoutItem {
  dock: 'top' | 'bottom';
  anchorClass: string;
  rotateClass: string;
}

// Anchors lie directly on Master Ellipse A: ((x - 500)/425)^2 + ((y - 465)/185)^2 = 1.000
const ORBIT_CARD_LAYOUT: readonly OrbitCardLayoutItem[] = [
  {
    dock: 'top',
    anchorClass: 'lg:left-[31.5%] lg:top-[29.8%] lg:-translate-x-1/2',
    rotateClass: 'lg:origin-top lg:-rotate-[6.5deg] motion-safe:lg:group-hover:rotate-0',
  },
  {
    dock: 'top',
    anchorClass: 'lg:left-[74.5%] lg:top-[31.4%] lg:-translate-x-1/2',
    rotateClass: 'lg:origin-top lg:rotate-[8deg] motion-safe:lg:group-hover:rotate-0',
  },
  {
    dock: 'bottom',
    anchorClass: 'lg:left-[34%] lg:top-[63.6%] lg:-translate-x-1/2 lg:-translate-y-full',
    rotateClass: 'lg:origin-bottom lg:rotate-[5.5deg] motion-safe:lg:group-hover:rotate-0',
  },
  {
    dock: 'bottom',
    anchorClass: 'lg:left-[76%] lg:top-[61.1%] lg:-translate-x-1/2 lg:-translate-y-full',
    rotateClass: 'lg:origin-bottom lg:-rotate-[9deg] motion-safe:lg:group-hover:rotate-0',
  },
];

export function HeroSection({
  profile,
  projectCount,
  hasCertifications,
  includeNavbar = true,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const nameParts = profile.identity.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] ?? profile.identity.fullName;
  const restName = nameParts.slice(1).join(' ');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-animate]', {
        y: 14,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="beranda"
      aria-label={`Beranda Portofolio ${profile.identity.fullName}`}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-porcelain-cyclorama pt-20 text-ink md:pt-[84px] lg:h-[100dvh] lg:min-h-[660px] lg:max-h-[1080px] wide:pt-24"
    >
      {includeNavbar ? (
        <Navbar hasCertifications={hasCertifications} brandName={profile.identity.shortBrand} />
      ) : null}

      <HeroCanvas3D className="pointer-events-none absolute inset-0 z-0" />

      <div className="relative z-20 mx-auto mt-1 flex w-full max-w-[1296px] flex-wrap items-center justify-between gap-2 px-5 sm:px-8 lg:px-12">
        <span className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-ink-secondary sm:text-[11px]">
          {profile.identity.roleTag}
        </span>
        <span className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-ink-secondary sm:text-[11px]">
          {profile.identity.locationYearTag}
        </span>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pt-2 sm:px-8 lg:justify-end lg:px-8 lg:pt-0 xl:px-12">
        <div className="relative z-10 select-none text-center lg:pointer-events-auto lg:absolute lg:inset-x-0 lg:top-[2%]">
          <p
            data-testid="hero-outline-wordmark"
            aria-label="PORTFOLIO"
            className="hero-outline-text font-display text-[clamp(2.35rem,13.2vw,11.8rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.02em]"
          >
            {HERO_WORDMARK.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                aria-hidden="true"
                className="hero-outline-letter cursor-default"
              >
                {letter}
              </span>
            ))}
          </p>
        </div>

        {/* Synchronized Orbit Rail (Back Arc + Dashed Companion) behind portrait */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[15] hidden h-full w-full lg:block"
        >
          <ellipse
            cx="500"
            cy="465"
            rx="468"
            ry="210"
            fill="none"
            stroke="#A1A1AA"
            strokeOpacity="0.34"
            strokeWidth="1"
            strokeDasharray="4 6"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 75 465 A 425 185 0 0 1 925 465"
            fill="none"
            stroke="#71717A"
            strokeOpacity="0.52"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 top-[47%] z-20 hidden h-[100px] w-[100px] -translate-y-1/2 flex-col items-center justify-center rounded-full border border-zinc-300 bg-white/95 wide:flex"
        >
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="#A1A1AA"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          </svg>
          <span className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-ink">
            AI ORBIT
          </span>
          <svg viewBox="0 0 24 24" className="my-1 h-3.5 w-3.5 text-ink">
            <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="1.2" />
            <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="font-mono text-[8.5px] font-bold tracking-[0.1em] text-ink-muted">
            THREE.JS
          </span>
        </div>

        <div className="pointer-events-none relative z-20 mx-auto -mt-3 flex items-end justify-center sm:-mt-5 lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2">
          <img
            src={profile.identity.portraitPath}
            alt={`${profile.identity.fullName}, ${profile.identity.roleTag}`}
            width={753}
            height={918}
            loading="eager"
            decoding="async"
            className="block h-auto max-h-[38vh] w-[228px] select-none object-contain object-bottom grayscale contrast-[1.06] sm:max-h-[44vh] sm:w-[290px] lg:max-h-[71vh] lg:w-[390px] xl:w-[416px] wide:max-h-[74vh] wide:w-[495px]"
          />
        </div>

        {/* Synchronized Orbit Rail (Front Arc) across torso */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[25] hidden h-full w-full lg:block"
        >
          <path
            d="M 75 465 A 425 185 0 0 0 925 465"
            fill="none"
            stroke="#09090B"
            strokeOpacity="0.34"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="pointer-events-none relative z-30 mt-4 flex flex-col gap-5 pb-7 lg:static lg:z-auto lg:mt-auto lg:flex-row lg:items-end lg:justify-between lg:pb-10">
          <div
            data-hero-animate
            className="pointer-events-auto mx-auto max-w-[340px] text-center lg:relative lg:z-30 lg:mx-0 lg:max-w-[192px] lg:text-left xl:max-w-[228px] wide:max-w-[260px]"
          >
            <p className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-ink-muted lg:text-[11px]">
              {profile.identity.heroEyebrow}
            </p>
            <h1 className="mt-1 font-display text-[28px] font-bold uppercase leading-[1.06] tracking-[-0.01em] text-ink sm:text-[36px] lg:text-[31px] xl:text-[36px] wide:text-[38px]">
              {firstName}
              {restName ? (
                <>
                  {' '}
                  <span className="lg:block">{restName}</span>
                </>
              ) : null}
            </h1>
            <div className="mx-auto my-3 h-0.5 w-14 bg-ink lg:mx-0" aria-hidden="true" />
            <p className="text-[13px] leading-[1.55] text-ink-secondary lg:text-[12.5px] xl:text-[13.5px]">
              {profile.identity.heroBio}
            </p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-center lg:mt-5 lg:flex-col lg:items-start lg:justify-start">
              <a
                href="#karya"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Lihat Karya Pilihan
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#proses"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink bg-white px-6 text-[13px] font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Bedah Proses AI
              </a>
            </div>
          </div>

          <ul
            aria-label="Empat peran orkestrasi agen AI"
            className="pointer-events-none relative z-40 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4 lg:absolute lg:inset-0 lg:block [perspective:1000px]"
          >
            {profile.orbitCards.map((card, index) => {
              const layout = ORBIT_CARD_LAYOUT[index] ?? ORBIT_CARD_LAYOUT[0];
              const dotPosition = layout.dock === 'top' ? '-top-1.5' : '-bottom-1.5';

              return (
                <li
                  key={card.step}
                  data-hero-animate
                  className={`group pointer-events-auto relative lg:absolute lg:w-[166px] xl:w-[192px] wide:w-[216px] ${layout.anchorClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 z-20 hidden h-3 w-3 -translate-x-1/2 items-center justify-center rounded-full border border-ink bg-white shadow-xs motion-safe:transition-transform motion-safe:duration-300 motion-safe:lg:group-hover:scale-125 lg:flex ${dotPosition}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                  </span>
                  <div
                    className={`h-full cursor-default rounded-xl border border-zinc-300/90 bg-white/98 px-3 py-2.5 shadow-[0_12px_28px_rgba(9,9,11,0.08)] motion-safe:transition-all motion-safe:duration-300 lg:px-3.5 lg:py-3 lg:group-hover:border-ink lg:group-hover:shadow-[0_20px_40px_rgba(9,9,11,0.14)] ${layout.rotateClass}`}
                  >
                    <p className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.06em] text-ink-muted lg:text-[10px]">
                      <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-ink lg:hidden" aria-hidden="true" />
                      <span>{card.title}</span>
                    </p>
                    <p className="mt-1 text-[11.5px] font-semibold leading-[1.35] text-ink lg:text-[12.5px]">
                      {card.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <ul
            data-hero-animate
            aria-label="Ringkasan capaian teknis"
            className="pointer-events-auto grid grid-cols-3 gap-2 lg:relative lg:z-30 lg:flex lg:flex-col lg:items-end lg:gap-2"
          >
            {profile.heroMetrics.map((metric, index) => {
              const displayValue =
                index === 0 ? String(projectCount).padStart(2, '0') : metric.value;
              return (
                <li
                  key={metric.label}
                  className={`min-w-0 break-words rounded-xl border border-line-light bg-white px-2.5 py-2.5 text-center font-mono text-[10.5px] leading-snug lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-right lg:text-xs ${
                    index === 0 ? 'font-bold text-ink' : 'font-medium text-ink-secondary'
                  }`}
                >
                  <span
                    className={`block font-display text-base font-bold text-ink lg:inline lg:font-mono lg:text-xs ${
                      index === 0 ? 'lg:font-bold lg:text-ink' : 'lg:font-medium lg:text-ink-secondary'
                    }`}
                  >
                    {displayValue}
                  </span>{' '}
                  <span className="block text-[9.5px] leading-tight lg:inline lg:text-xs">
                    {metric.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

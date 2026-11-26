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
}

const ORBIT_CARD_LAYOUT = [
  {
    accentClass: 'text-cobalt',
    positionClass: 'lg:absolute lg:left-[14%] xl:left-[19%] lg:top-[22%] lg:w-[252px] lg:-rotate-[5deg]',
  },
  {
    accentClass: 'text-slate-700',
    positionClass: 'lg:absolute lg:right-[11%] xl:right-[18%] lg:top-[23%] lg:w-[240px] lg:rotate-[5deg]',
  },
  {
    accentClass: 'text-emerald-700',
    positionClass: 'lg:absolute lg:left-[19%] xl:left-[24%] lg:top-[56%] lg:w-[246px] lg:-rotate-[3deg]',
  },
  {
    accentClass: 'text-ink',
    positionClass: 'lg:absolute lg:right-[13%] xl:right-[19%] lg:top-[57%] lg:w-[236px] lg:rotate-[4deg]',
  },
] as const;

export function HeroSection({ profile, projectCount, hasCertifications }: HeroSectionProps) {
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
        duration: 0.65,
        stagger: 0.08,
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
      className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-porcelain-cyclorama text-ink"
    >
      <HeroCanvas3D className="pointer-events-none absolute inset-0 z-0" />

      <div className="relative z-30">
        <Navbar hasCertifications={hasCertifications} brandName={profile.identity.shortBrand} />
        <div className="mx-auto mt-4 flex w-full max-w-[1296px] flex-wrap items-center justify-between gap-2 px-5 sm:px-8 lg:px-12">
          <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-ink-secondary">
            {profile.identity.roleTag}
          </span>
          <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-secondary">
            {profile.identity.locationYearTag}
          </span>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pt-4 sm:px-8 lg:px-12 lg:pt-0">
        <div className="pointer-events-none select-none text-center lg:absolute lg:inset-x-0 lg:top-[2%]">
          <p className="hero-outline-text font-serif text-[clamp(3.25rem,13.4vw,12.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.02em]">
            PORTFOLIO
          </p>
        </div>

        <div
          aria-hidden="true"
          className="absolute right-[6%] top-[30%] z-20 hidden h-[120px] w-[120px] flex-col items-center justify-center rounded-full border border-line-light bg-white xl:flex"
        >
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute inset-0 h-full w-full motion-safe:animate-[spin_36s_linear_infinite]"
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#E4E4E7"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          </svg>
          <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-cobalt">
            AI ORBIT
          </span>
          <svg viewBox="0 0 24 24" className="my-1 h-4 w-4 text-ink">
            <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="1.2" />
            <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="font-mono text-[9px] font-bold tracking-[0.1em] text-ink-secondary">
            THREE.JS
          </span>
        </div>

        <div className="pointer-events-none relative z-20 mx-auto -mt-4 flex items-end justify-center sm:-mt-8 lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2">
          <img
            src={profile.identity.portraitPath}
            alt={`${profile.identity.fullName}, ${profile.identity.roleTag}`}
            width={753}
            height={918}
            loading="eager"
            decoding="async"
            className="block h-auto max-h-[76vh] w-[262px] select-none object-contain object-bottom grayscale contrast-[1.06] sm:w-[340px] lg:w-[450px] xl:w-[540px]"
          />
        </div>

        <ul
          aria-label="Empat peran orkestrasi agen AI"
          className="relative z-30 mt-5 grid grid-cols-1 gap-3 [perspective:1000px] sm:grid-cols-2 lg:pointer-events-none lg:static lg:mt-0 lg:block"
        >
          {profile.orbitCards.map((card, index) => {
            const layout = ORBIT_CARD_LAYOUT[index] ?? ORBIT_CARD_LAYOUT[0];
            return (
              <li
                key={card.step}
                data-hero-orbit
                data-hero-animate
                className={`rounded-[14px] border border-line-light bg-white px-4 py-3.5 shadow-[0_16px_32px_rgba(9,9,11,0.09)] motion-safe:transition-transform motion-safe:duration-300 lg:pointer-events-auto lg:hover:-translate-y-1 lg:hover:rotate-0 ${layout.positionClass}`}
              >
                <p className={`font-mono text-[10px] font-bold tracking-[0.06em] ${layout.accentClass}`}>
                  {card.title}
                </p>
                <p className="mt-1 text-[13px] font-semibold leading-[1.35] text-ink">
                  {card.description}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="relative z-30 mt-6 flex flex-col gap-6 pb-8 lg:mt-auto lg:flex-row lg:items-end lg:justify-between lg:pb-12">
          <div data-hero-animate className="max-w-[320px] lg:max-w-[295px]">
            <p className="font-mono text-[11px] font-bold tracking-[0.1em] text-cobalt">
              {profile.identity.heroEyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-[34px] font-bold uppercase leading-[1.06] tracking-[-0.01em] text-ink sm:text-[40px]">
              {firstName}
              {restName ? (
                <>
                  {' '}
                  <span className="block">{restName}</span>
                </>
              ) : null}
            </h1>
            <div className="my-3.5 h-0.5 w-14 bg-cobalt" aria-hidden="true" />
            <p className="text-[13.5px] leading-[1.58] text-ink-secondary">
              {profile.identity.heroBio}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-start">
              <a
                href="#karya"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Lihat Karya Pilihan
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#proses"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink bg-white px-6 text-[13px] font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Bedah Proses AI
              </a>
            </div>
          </div>

          <ul
            data-hero-animate
            aria-label="Ringkasan capaian teknis"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-col lg:items-end lg:gap-2"
          >
            {profile.heroMetrics.map((metric, index) => {
              const displayValue =
                index === 0 ? String(projectCount).padStart(2, '0') : metric.value;
              return (
                <li
                  key={metric.label}
                  className={`rounded-xl border border-line-light bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 ${
                    index === 0 ? 'font-bold text-ink' : 'font-medium text-ink-secondary'
                  }`}
                >
                  {`${displayValue} ${metric.label}`}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

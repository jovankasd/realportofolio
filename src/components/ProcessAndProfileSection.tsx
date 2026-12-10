import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { localizeProfile } from '../i18n/translations';
import type { ProfileData } from '../schemas/content';

export interface ProcessAndProfileSectionProps {
  profile: ProfileData;
  certificationCount: number;
}

export function ProcessAndProfileSection({
  profile,
  certificationCount,
}: ProcessAndProfileSectionProps) {
  const { locale, t } = useLocale();
  const activeProfile = localizeProfile(profile, locale);
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredGroupIndex, setHoveredGroupIndex] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(max-width: 767px)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-about-reveal]');
      if (revealEls.length === 0) return;

      gsap.set(revealEls, { y: 16, opacity: 0 });
      ScrollTrigger.batch(revealEls, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-border bg-canvas px-5 py-14 text-ink sm:px-8 sm:py-20 lg:px-12 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        {/* Band 1: Engineering Approach — 3-Column Hairline Rhythm */}
        <div data-about-reveal className="max-w-2xl">
          <p className="font-mono text-[12px] font-medium text-ink-muted">
            {t.about.approachEyebrow}
          </p>
          <h2
            id="about-heading"
            className="mt-2 font-display text-[26px] font-medium leading-[1.12] tracking-[-0.03em] text-ink sm:text-[38px]"
          >
            {t.about.approachHeading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14 lg:gap-12">
          {activeProfile.principles.map((principle) => (
            <article
              key={principle.index}
              data-about-reveal
              className="border-t border-border pt-5 lg:pt-6"
            >
              <p className="font-mono text-[12px] font-medium text-ink-muted tabular-nums">
                {principle.index}
              </p>
              <h3 className="mt-2.5 font-display text-[19px] font-medium tracking-[-0.02em] text-ink lg:mt-3 lg:text-[20px]">
                {principle.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-ink-secondary lg:mt-3 lg:text-[15px] lg:leading-[1.65]">
                {principle.description}
              </p>
            </article>
          ))}
        </div>

        {/* Band 2: Technical Stack — Clean Swiss Typographic Ledger (Zero Tag-Cloud Boxes) */}
        <div
          data-about-reveal
          className="mt-12 grid grid-cols-1 gap-6 border-t border-border pt-12 sm:mt-16 sm:pt-14 lg:mt-24 lg:grid-cols-12 lg:gap-12 lg:pt-20"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              {t.about.stackEyebrow}
            </p>
            <h3 className="mt-2 font-display text-[24px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[30px]">
              {t.about.stackHeading}
            </h3>
            <p className="mt-2.5 max-w-xs text-[14px] leading-[1.6] text-ink-secondary lg:mt-3 lg:text-[14.5px]">
              {t.about.stackNote}
            </p>
          </div>

          <div
            onMouseLeave={() => setHoveredGroupIndex(null)}
            className="divide-y divide-border border-t border-border lg:col-span-8 lg:border-b"
          >
            {activeProfile.skillGroups.map((group, index) => {
              const isDimmed = hoveredGroupIndex !== null && hoveredGroupIndex !== index;
              return (
                <div
                  key={group.category}
                  onMouseEnter={() => setHoveredGroupIndex(index)}
                  className={`grid grid-cols-1 gap-2 py-4 transition-opacity duration-200 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:py-6 lg:py-7 ${
                    isDimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-baseline gap-3 sm:col-span-5">
                    <span className="font-mono text-[11.5px] text-ink-muted tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h4 className="font-display text-[16.5px] font-medium tracking-[-0.015em] text-ink lg:text-[17px]">
                      {group.category}
                    </h4>
                  </div>

                  <p className="text-[14.5px] leading-[1.65] text-ink-secondary sm:col-span-7 lg:text-[15px] lg:leading-[1.7]">
                    {group.items.join(', ')}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Band 3: Education — Matching 4/8 Swiss Architectural Alignment */}
        <div
          data-about-reveal
          className="mt-12 grid grid-cols-1 gap-6 border-t border-border pt-12 sm:mt-16 sm:pt-14 lg:mt-20 lg:grid-cols-12 lg:gap-12 lg:pt-20"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              {t.about.educationEyebrow}
            </p>
            <h3 className="mt-2 font-display text-[24px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[30px]">
              {t.about.educationHeading}
            </h3>
            {certificationCount > 0 ? (
              <div className="mt-4 lg:mt-5">
                <a
                  href="#certifications"
                  className="inline-flex min-h-[44px] items-center font-mono text-[12.5px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  {t.about.viewCertifications(certificationCount)}
                </a>
              </div>
            ) : null}
          </div>

          <div className="divide-y divide-border border-y border-border lg:col-span-8">
            {activeProfile.education.map((edu) => (
              <article key={edu.institution} className="py-5 sm:py-6 lg:py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h4 className="font-display text-[17.5px] font-medium tracking-[-0.015em] text-ink lg:text-[18px]">
                    {edu.institution}
                  </h4>
                  <span className="font-mono text-[12px] text-ink-muted tabular-nums">
                    {edu.period}
                  </span>
                </div>
                <p className="mt-1 text-[14px] font-medium text-ink-secondary lg:mt-1.5 lg:text-[14.5px]">
                  {edu.degree} · {edu.highlight}
                </p>
                <p className="mt-1.5 max-w-[64ch] text-[14px] leading-[1.6] text-ink-secondary lg:mt-2 lg:text-[14.5px] lg:leading-[1.65]">
                  {edu.details}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

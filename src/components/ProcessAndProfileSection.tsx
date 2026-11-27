import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { ProfileData } from '../schemas/content';

export interface ProcessAndProfileSectionProps {
  profile: ProfileData;
  certificationCount: number;
}

const ALL_SKILLS_TAB = 'Semua';

export function ProcessAndProfileSection({
  profile,
  certificationCount,
}: ProcessAndProfileSectionProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeSkillCategory, setActiveSkillCategory] = useState(ALL_SKILLS_TAB);
  const stepButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const profileSectionRef = useRef<HTMLElement>(null);
  const quoteAsideRef = useRef<HTMLElement>(null);

  const steps = profile.aiProcessSteps;
  const activeStep = steps[activeStepIndex] ?? steps[0];
  const totalStepsFormatted = String(steps.length).padStart(2, '0');

  const inspectorNodes = [
    {
      index: '01',
      label: 'INPUT',
      content: activeStep.input,
      emphasized: false,
    },
    {
      index: '02',
      label: 'GUARDRAIL & BATAS',
      content: activeStep.guardrail,
      emphasized: true,
    },
    {
      index: '03',
      label: 'OUTPUT NYATA',
      content: activeStep.output,
      emphasized: false,
    },
  ] as const;

  const skillCategories = [ALL_SKILLS_TAB, ...profile.skillGroups.map((group) => group.category)];
  const visibleSkillGroups =
    activeSkillCategory === ALL_SKILLS_TAB
      ? profile.skillGroups
      : profile.skillGroups.filter((group) => group.category === activeSkillCategory);
  const visibleSkillCount = visibleSkillGroups.reduce((sum, group) => sum + group.items.length, 0);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!quoteAsideRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(quoteAsideRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: quoteAsideRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, profileSectionRef);

    return () => ctx.revert();
  }, []);

  const handleStepKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % steps.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + steps.length) % steps.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = steps.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setActiveStepIndex(nextIndex);
    stepButtonRefs.current[nextIndex]?.focus();
  };

  return (
    <>
      <section
        id="proses"
        aria-labelledby="process-profile-heading"
        className="scroll-mt-0 bg-porcelain-cyclorama px-5 pb-16 pt-24 text-ink sm:px-8 lg:px-12 lg:pb-24 lg:pt-28"
      >
        <div className="mx-auto w-full max-w-[1296px]">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
              PROSES ORKESTRASI AI · GUARDRAILS
            </p>
            <h2
              id="process-profile-heading"
              className="mt-2 font-display text-[32px] font-bold leading-[1.08] tracking-[-0.01em] text-ink sm:text-[40px]"
            >
              Dari Ide ke Sistem Teruji
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Pilih tiap tahap untuk menelusuri peran agen, alur input, batas keamanan, dan hasil nyatanya.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
            <div
              className="grid grid-cols-2 gap-2.5 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:gap-3"
              role="group"
              aria-label="Tahapan orkestrasi agen AI"
            >
              {steps.map((step, index) => {
                const isActive = index === activeStepIndex;
                return (
                  <button
                    key={step.step}
                    ref={(el) => {
                      stepButtonRefs.current[index] = el;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveStepIndex(index)}
                    onKeyDown={(event) => handleStepKeyDown(event, index)}
                    className={`flex min-h-[44px] w-full items-start gap-3 rounded-xl border p-3.5 text-left motion-safe:transition-all motion-safe:duration-200 lg:gap-4 lg:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      isActive
                        ? 'border-ink bg-white text-ink shadow-[0_12px_28px_rgba(9,9,11,0.08)]'
                        : 'border-line-light bg-white/70 text-ink hover:border-zinc-500 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold transition-colors lg:h-8 lg:w-8 lg:text-xs ${
                        isActive
                          ? 'bg-ink text-white'
                          : 'border border-line-light bg-porcelain text-ink-secondary'
                      }`}
                    >
                      {step.step}
                    </span>
                    <span className="block min-w-0 flex-1">
                      <span className="block font-mono text-[10px] font-bold tracking-[0.06em] text-ink">
                        {step.role}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[10px] font-semibold tracking-[0.04em] text-ink-muted lg:whitespace-normal">
                        {step.title}
                      </span>
                      <span className="mt-1.5 hidden text-[12.5px] leading-[1.52] text-ink-secondary lg:block">
                        {step.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              data-testid="process-stage-inspector"
              className="flex flex-col justify-between rounded-2xl border border-line-dark bg-[#111115] p-5 text-white sm:p-7 lg:col-span-7"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold tracking-[0.1em] text-zinc-400">
                      TAHAP {activeStep.step} / {totalStepsFormatted}
                    </p>
                    <h3 className="mt-1.5 font-display text-[24px] font-bold leading-tight text-white sm:text-[28px]">
                      {activeStep.role}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-zinc-300">
                      {activeStep.title}
                    </p>
                  </div>

                  <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-zinc-200">
                    AKTIF · {activeStep.step}
                  </span>
                </div>

                <div aria-hidden="true" className="mt-4 grid grid-cols-4 gap-2">
                  {steps.map((step, index) => (
                    <span
                      key={step.step}
                      className={`h-1 rounded-full transition-colors duration-300 ${
                        index === activeStepIndex
                          ? 'bg-white'
                          : index < activeStepIndex
                            ? 'bg-zinc-400'
                            : 'bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>

                <div
                  key={activeStep.step}
                  className="animate-editorial-enter relative mt-6 space-y-3 pl-5 before:absolute before:bottom-6 before:left-2 before:top-6 before:w-px before:bg-zinc-700 sm:pl-6"
                >
                  {inspectorNodes.map((node) => (
                    <div
                      key={node.index}
                      className={`relative rounded-xl border p-4 ${
                        node.emphasized
                          ? 'border-zinc-500/80 bg-[#1C1C23]'
                          : 'border-zinc-800 bg-[#17171D]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border sm:-left-6 ${
                          node.emphasized
                            ? 'border-white bg-white'
                            : 'border-zinc-500 bg-[#111115]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            node.emphasized ? 'bg-ink' : 'bg-zinc-300'
                          }`}
                        />
                      </span>
                      <p
                        className={`font-mono text-[10.5px] font-bold tracking-[0.08em] ${
                          node.emphasized ? 'text-zinc-200' : 'text-zinc-400'
                        }`}
                      >
                        {node.index} · {node.label}
                      </p>
                      <p className="mt-1.5 text-[13.5px] leading-[1.6] text-zinc-100">
                        {node.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line-dark pt-4">
                <button
                  type="button"
                  disabled={activeStepIndex === 0}
                  onClick={() => setActiveStepIndex((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-zinc-500 px-4 text-xs font-semibold text-zinc-100 transition-colors hover:border-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:text-zinc-500 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tahap Sebelumnya</span>
                </button>

                <p
                  aria-live="polite"
                  className="order-first w-full text-center font-mono text-[11px] font-semibold text-zinc-400 sm:order-none sm:w-auto"
                >
                  Tahap {activeStep.step} dari {totalStepsFormatted}
                </p>

                <button
                  type="button"
                  disabled={activeStepIndex === steps.length - 1}
                  onClick={() => setActiveStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Tahap Berikutnya</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={profileSectionRef}
        id="profil"
        aria-labelledby="profile-background-heading"
        className="scroll-mt-0 border-t border-line-light bg-white px-5 pb-20 pt-24 text-ink sm:px-8 lg:px-12 lg:pb-24 lg:pt-28"
      >
        <div className="mx-auto w-full max-w-[1296px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                  LATAR BELAKANG &amp; KEAHLIAN
                </p>
                <h2
                  id="profile-background-heading"
                  className="mt-2 font-display text-[32px] font-bold leading-[1.08] tracking-[-0.01em] text-ink sm:text-[38px]"
                >
                  Pendidikan &amp; Fondasi Teknis
                </h2>

                <div className="mt-6 divide-y divide-line-light border-y border-line-light">
                  {profile.education.map((edu) => (
                    <div key={edu.institution} className="py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-ink">{edu.institution}</h3>
                        <span className="font-mono text-[11px] font-semibold text-ink-muted">
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11.5px] font-semibold text-ink">
                        {edu.degree} · {edu.highlight}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-secondary">
                        {edu.details}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-ink-muted">
                    KEAHLIAN &amp; EKOSISTEM TEKNIS
                  </p>
                  <div className="flex items-center gap-3">
                    <span
                      aria-live="polite"
                      className="font-mono text-[11px] font-semibold text-ink-muted"
                    >
                      {visibleSkillCount} Keahlian · {activeSkillCategory}
                    </span>
                    {certificationCount > 0 ? (
                      <a
                        href="#sertifikasi"
                        className="font-mono text-[11px] font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        {certificationCount} Sertifikasi Aktif
                      </a>
                    ) : null}
                  </div>
                </div>

                <div
                  role="group"
                  aria-label="Filter kategori keahlian"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {skillCategories.map((category) => {
                    const isSelected = activeSkillCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setActiveSkillCategory(category)}
                        className={`inline-flex min-h-[44px] items-center rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                          isSelected
                            ? 'border-ink bg-ink text-white'
                            : 'border-zinc-500/75 bg-white text-ink hover:bg-surface-muted'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {visibleSkillGroups.map((group) => (
                  <div key={group.category}>
                    <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-ink">
                      {group.category.toUpperCase()}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-md border border-line-light bg-porcelain px-2.5 py-1 font-mono text-[11.5px] text-ink"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <aside
              ref={quoteAsideRef}
              aria-label="Prinsip kerja"
              className="flex flex-col justify-between rounded-2xl border border-line-dark bg-carbon-stage p-7 text-white sm:p-9 lg:col-span-5"
            >
              <div>
                <span
                  aria-hidden="true"
                  className="block font-display text-[56px] leading-none text-zinc-500"
                >
                  &ldquo;
                </span>
                <blockquote className="mt-2 font-display text-[24px] leading-[1.34] text-white sm:text-[26px]">
                  {profile.principleQuote.text}
                </blockquote>
              </div>

              <div className="mt-8 border-t border-line-dark pt-5">
                <p className="text-sm font-bold text-white">{profile.principleQuote.author}</p>
                <p className="mt-1 font-mono text-[11px] text-zinc-400">
                  {profile.principleQuote.caption}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

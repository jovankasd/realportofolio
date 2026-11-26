import { useState } from 'react';
import type { ProfileData } from '../schemas/content';

export interface ProcessAndProfileSectionProps {
  profile: ProfileData;
  certificationCount: number;
}

export function ProcessAndProfileSection({
  profile,
  certificationCount,
}: ProcessAndProfileSectionProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  return (
    <section
      id="proses"
      aria-labelledby="process-profile-heading"
      className="bg-porcelain px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div
            id="profil"
            className="flex flex-col justify-between rounded-2xl border border-line-light bg-white p-6 lg:col-span-4"
          >
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.1em] text-cobalt">
                LATAR BELAKANG &amp; KEAHLIAN
              </p>
              <h2 className="mt-2 font-serif text-[30px] font-bold leading-[1.1] text-ink">
                Pendidikan &amp; Fondasi Teknis
              </h2>

              <div className="mt-5 space-y-3.5">
                {profile.education.map((edu) => (
                  <div
                    key={edu.institution}
                    className="rounded-xl border border-line-light bg-surface-muted/70 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink">{edu.institution}</h3>
                      <span className="font-mono text-[11px] font-semibold text-ink-secondary">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-cobalt">
                      {edu.degree} · {edu.highlight}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {edu.details}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-ink-secondary">
                  FOKUS STACK UTAMA
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {profile.skillTags.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-md border border-line-light bg-surface-muted px-2.5 py-1 font-mono text-[11px] font-medium text-ink"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-line-light bg-surface-muted/60 p-3.5">
                <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-ink">
                  {profile.autoCertNote.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {certificationCount > 0
                    ? `${certificationCount} sertifikasi aktif tampil di bagian Sertifikasi & Kredensial.`
                    : profile.autoCertNote.description}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-emerald-800">
                  {profile.demoReadiness.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                  {profile.demoReadiness.description}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-line-light bg-white p-6 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.1em] text-cobalt">
                PROSES ORKESTRASI AI
              </p>
              <h2
                id="process-profile-heading"
                className="mt-2 font-serif text-[30px] font-bold leading-[1.1] text-ink"
              >
                Dari Ide ke Sistem Teruji
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                Pilih tiap tahap untuk memeriksa peran agen, kontrak data, dan batas pengujian.
              </p>

              <div className="mt-5 space-y-3" role="group" aria-label="Tahapan orkestrasi agen AI">
                {profile.aiProcessSteps.map((step, index) => {
                  const isActive = index === activeStepIndex;
                  return (
                    <button
                      key={step.step}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveStepIndex(index)}
                      className={`flex min-h-[44px] w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                        isActive
                          ? 'border-cobalt bg-cobalt-wash/60 text-ink'
                          : 'border-line-light bg-surface-muted/40 text-ink hover:bg-surface-muted'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          isActive
                            ? 'bg-cobalt text-white'
                            : 'border border-line-light bg-white text-ink-secondary'
                        }`}
                      >
                        {step.step}
                      </span>
                      <span className="block flex-1">
                        <span className="block font-mono text-[10.5px] font-bold tracking-[0.06em] text-cobalt">
                          {step.role} · {step.title}
                        </span>
                        <span className="mt-1 block text-[13px] leading-[1.55] text-ink-secondary">
                          {step.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-line-light pt-4 sm:grid-cols-2">
              {profile.skillGroups.map((group) => (
                <div key={group.category}>
                  <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-ink">
                    {group.category.toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {group.items.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside
            aria-label="Prinsip kerja"
            className="flex flex-col justify-between rounded-2xl border border-line-dark bg-carbon p-7 text-white lg:col-span-3"
          >
            <div>
              <span
                aria-hidden="true"
                className="block font-serif text-[56px] leading-none text-cobalt-light"
              >
                &ldquo;
              </span>
              <blockquote className="mt-2 font-serif text-[26px] leading-[1.32] text-white">
                {profile.principleQuote.text}
              </blockquote>
            </div>

            <div className="mt-8 border-t border-line-dark pt-5">
              <p className="text-sm font-bold text-white">{profile.principleQuote.author}</p>
              <p className="mt-1 font-mono text-[11px] text-zinc-300">
                {profile.principleQuote.caption}
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {profile.codeProofs.map((proof) => (
            <div
              key={proof.filePath}
              className="rounded-2xl border border-line-dark bg-[#121216] p-5 text-zinc-100"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-dark pb-3">
                <p className="font-mono text-[11px] font-bold tracking-[0.04em] text-cobalt-light">
                  {proof.label}
                </p>
                <span className="font-mono text-[10.5px] text-zinc-400">{proof.filePath}</span>
              </div>
              <pre className="mt-3.5 overflow-x-auto font-mono text-xs leading-[1.65] text-zinc-100">
                <code>{proof.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

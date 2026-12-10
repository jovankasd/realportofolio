import { useState } from 'react';
import type { Project } from '../schemas/content';

export interface ProjectVisualPreviewProps {
  project: Project;
  previewSrc?: string | null;
  size?: 'compact' | 'expanded';
  decorative?: boolean;
  className?: string;
}

function SpkBansosPlate({ compact }: { compact: boolean }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#14161A] text-[#F3F3F1] ${
        compact ? 'p-2.5' : 'p-3 sm:p-5'
      }`}
    >
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#2A2D35] font-mono tracking-[0.05em] text-[#A1A5AE] ${
          compact ? 'pb-1.5 text-[8.5px]' : 'pb-1.5 text-[8.5px] sm:pb-2 sm:text-[10px]'
        }`}
      >
        <span className="truncate">SAW ENGINE · DECIMAL(0.0001)</span>
        <span className="shrink-0 text-[#7C93FF]">WEIGHT SUM 1.0000</span>
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-12 items-center ${
          compact ? 'gap-2 py-1.5' : 'gap-2 py-1.5 sm:gap-4 sm:py-2.5'
        }`}
      >
        <div className={compact ? 'col-span-7 space-y-1' : 'col-span-7 space-y-1 sm:space-y-1.5'}>
          {[
            { id: 'KPM-014', score: '0.8942', status: 'ELIGIBLE', active: true },
            { id: 'KPM-007', score: '0.8316', status: 'ELIGIBLE', active: false },
            { id: 'KPM-021', score: 'FILTERED', status: 'TMS', active: false },
          ].map((row) => (
            <div
              key={row.id}
              className={`flex items-center justify-between rounded-[3px] border font-mono ${
                compact ? 'px-1.5 py-1 text-[8.5px]' : 'px-1.5 py-1 text-[8.5px] sm:px-2.5 sm:py-1.5 sm:text-[10px]'
              } ${
                row.active
                  ? 'border-[#7C93FF]/60 bg-[#1D2233]'
                  : 'border-[#272A32] bg-[#1A1C22]'
              }`}
            >
              <span className="font-medium text-[#F3F3F1]">{row.id}</span>
              <span className="tabular-nums text-[#C8CCD4]">{row.score}</span>
              <span
                className={
                  row.status === 'TMS'
                    ? 'text-[#A1A5AE]'
                    : row.active
                      ? 'font-semibold text-[#7C93FF]'
                      : 'text-[#D4D6DC]'
                }
              >
                {row.status}
              </span>
            </div>
          ))}
        </div>

        <div
          className={`col-span-5 flex h-full flex-col justify-between rounded-[3px] border border-[#2A2D35] bg-[#1A1C22] ${
            compact ? 'p-2' : 'p-2 sm:p-2.5'
          }`}
        >
          <div>
            <p
              className={`font-mono font-medium tracking-[0.05em] text-[#7C93FF] ${
                compact ? 'text-[8px]' : 'text-[8px] sm:text-[9.5px]'
              }`}
            >
              GEMINI XAI LAYER
            </p>
            <p
              className={`text-[#D8DBE2] ${
                compact
                  ? 'mt-1 text-[8.5px] leading-[1.32]'
                  : 'mt-1 text-[9px] leading-[1.35] sm:mt-1.5 sm:text-[11px] sm:leading-[1.4]'
              }`}
            >
              Anonymized criteria payload explained in plain Indonesian.
            </p>
          </div>
          <div
            className={`border-t border-[#2A2D35] font-mono text-[#A1A5AE] ${
              compact ? 'mt-1 pt-1 text-[7.5px]' : 'mt-1.5 pt-1 text-[7.5px] sm:mt-2 sm:pt-1.5 sm:text-[9px]'
            }`}
          >
            PII STRIPPED · FALLBACK ON
          </div>
        </div>
      </div>

      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-t border-[#2A2D35] font-mono text-[#A1A5AE] ${
          compact ? 'pt-1.5 text-[8px]' : 'pt-1.5 text-[8px] sm:pt-2 sm:text-[9.5px]'
        }`}
      >
        <span className="truncate">DJANGO 5.2 LTS · REACT 18</span>
        <span className="shrink-0">REPORTLAB PDF EXPORT</span>
      </div>
    </div>
  );
}

function DealerProPlate({ compact }: { compact: boolean }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#ECECE8] text-[#111214] ${
        compact ? 'p-2.5' : 'p-3 sm:p-5'
      }`}
    >
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#CFCFC9] font-mono tracking-[0.05em] text-[#565961] ${
          compact ? 'pb-1.5 text-[8.5px]' : 'pb-1.5 text-[8.5px] sm:pb-2 sm:text-[10px]'
        }`}
      >
        <span className="truncate">DEALER PRO · SHOWROOM 2.5D</span>
        <span className="shrink-0 text-[#111214]">LARAVEL 11 MONOLITH</span>
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-12 items-stretch ${
          compact ? 'gap-2 py-1.5' : 'gap-2 py-1.5 sm:gap-3.5 sm:py-2.5'
        }`}
      >
        <div
          className={`col-span-7 flex flex-col justify-between rounded-[3px] border border-[#2C2F36] bg-[#15171B] text-[#F3F3F1] ${
            compact ? 'p-2' : 'p-2 sm:p-3'
          }`}
        >
          <div className="flex items-center justify-between font-mono text-[7.5px] text-[#A1A5AE]">
            <span>STAGE 2.5D</span>
            <span>SWIPER + GSAP</span>
          </div>
          <svg
            viewBox="0 0 220 68"
            aria-hidden="true"
            className="my-1 h-auto w-full text-[#F3F3F1]"
          >
            <ellipse cx="110" cy="56" rx="88" ry="6" fill="none" stroke="#393D47" strokeWidth="1" />
            <path
              d="M28 45 L46 45 L68 25 C84 18 128 18 150 26 L178 36 L194 42 L194 49 L176 49 M66 49 L146 49"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="56" cy="49" r="9" fill="#15171B" stroke="#7C93FF" strokeWidth="1.5" />
            <circle cx="161" cy="49" r="9" fill="#15171B" stroke="#7C93FF" strokeWidth="1.5" />
          </svg>
          <p className="truncate font-mono text-[7.5px] text-[#C8CCD4]">OEM CATALOG · 4 STAFF ROLES</p>
        </div>

        <div className={compact ? 'col-span-5 flex flex-col justify-between gap-1.5' : 'col-span-5 flex flex-col justify-between gap-1.5 sm:gap-2'}>
          <div
            className={`flex flex-1 flex-col justify-center rounded-[3px] border border-[#CFCFC9] bg-white ${
              compact ? 'px-2 py-1' : 'px-2 py-1.5 sm:p-2.5'
            }`}
          >
            <p className="font-mono text-[7.5px] font-medium text-[#565961]">PUBLIC TICKET</p>
            <p className="mt-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#111214]">
              TD-0412
            </p>
            <p className="mt-0.5 text-[8px] leading-tight text-[#3F4147]">No-login test drive</p>
          </div>
          <div
            className={`flex flex-1 flex-col justify-center rounded-[3px] border border-[#CFCFC9] bg-white ${
              compact ? 'px-2 py-1' : 'px-2 py-1.5 sm:p-2.5'
            }`}
          >
            <p className="font-mono text-[7.5px] font-medium text-[#2B46E5]">ATOMIC LOCK</p>
            <p className="mt-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#111214]">
              SRV-0189
            </p>
            <p className="mt-0.5 text-[8px] leading-tight text-[#3F4147]">lockForUpdate stock</p>
          </div>
        </div>
      </div>

      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-t border-[#CFCFC9] font-mono text-[#565961] ${
          compact ? 'pt-1.5 text-[8px]' : 'pt-1.5 text-[8px] sm:pt-2 sm:text-[9.5px]'
        }`}
      >
        <span>ADR-001 TO ADR-008</span>
        <span>PEST TESTED</span>
      </div>
    </div>
  );
}

function AsistenRtPlate({ compact }: { compact: boolean }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#1B1D21] text-[#F3F3F1] ${
        compact ? 'p-2.5' : 'p-3 sm:p-5'
      }`}
    >
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#2F333B] font-mono tracking-[0.05em] text-[#A1A5AE] ${
          compact ? 'pb-1.5 text-[8.5px]' : 'pb-1.5 text-[8.5px] sm:pb-2 sm:text-[10px]'
        }`}
      >
        <span className="truncate">ASISTEN RT 003 · OFFLINE PWA</span>
        <span className="shrink-0 text-[#F3F3F1]">ZERO SERVER FEE</span>
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-12 items-stretch ${
          compact ? 'gap-2 py-1.5' : 'gap-2 py-1.5 sm:gap-4 sm:py-2.5'
        }`}
      >
        <div
          className={`col-span-5 flex flex-col justify-between rounded-[4px] border border-[#343841] bg-[#111214] ${
            compact ? 'p-2' : 'p-2 sm:p-2.5'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-1 font-mono text-[7.5px] text-[#A1A5AE]">
              <span className="truncate">PWA MOBILE</span>
              <span className="shrink-0">#d=</span>
            </div>
            <div className="mt-1.5 rounded-[2px] border border-[#2C2F36] bg-[#1B1D21] p-1.5">
              <p className="font-mono text-[7.5px] font-medium text-[#7C93FF]">SURAT PENGANTAR</p>
              <div className="mt-1 space-y-1">
                <div className="h-1 w-4/5 rounded-xs bg-[#3A3E48]" />
                <div className="h-1 w-3/5 rounded-xs bg-[#2C2F36]" />
              </div>
            </div>
          </div>
          <div className="mt-1.5 rounded-[2px] bg-[#F3F3F1] px-1.5 py-0.5 text-center font-mono text-[7.5px] font-semibold text-[#111214]">
            EXPORT A4 PDF
          </div>
        </div>

        <div
          className={`col-span-7 flex flex-col justify-between rounded-[3px] border border-[#2F333B] bg-[#22252B] ${
            compact ? 'p-2' : 'p-2 sm:p-2.5'
          }`}
        >
          <div className="flex items-center justify-between gap-1 font-mono text-[7.5px] text-[#A1A5AE]">
            <span className="truncate">ENVELOPE LEDGER</span>
            <span className="shrink-0">LOCAL SYNC</span>
          </div>
          <div className="my-1 space-y-1">
            {[
              { name: 'Security Fund', share: 'w-[78%]' },
              { name: 'Sanitation', share: 'w-[62%]' },
              { name: 'General Cash', share: 'w-[48%]' },
            ].map((env) => (
              <div key={env.name} className="space-y-0.5">
                <div className="flex justify-between text-[8px] leading-tight text-[#E4E6EC]">
                  <span>{env.name}</span>
                  <span className="font-mono text-[7.5px] text-[#A1A5AE]">SYNCED</span>
                </div>
                <div className="h-1 w-full bg-[#323640]">
                  <div className={`h-full bg-[#7C93FF] ${env.share}`} />
                </div>
              </div>
            ))}
          </div>
          <p className="truncate font-mono text-[7.5px] text-[#A1A5AE]">1-CLICK WHATSAPP SUMMARY</p>
        </div>
      </div>

      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-t border-[#2F333B] font-mono text-[#A1A5AE] ${
          compact ? 'pt-1.5 text-[8px]' : 'pt-1.5 text-[8px] sm:pt-2 sm:text-[9.5px]'
        }`}
      >
        <span className="truncate">REACT 19 · VITE-PLUGIN-PWA</span>
        <span className="shrink-0">JSPDF CLIENT EXPORT</span>
      </div>
    </div>
  );
}

function SentimenIndobertPlate({ compact }: { compact: boolean }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#F7F7F5] text-[#111214] ${
        compact ? 'p-2.5' : 'p-3 sm:p-5'
      }`}
    >
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#D4D4CE] font-mono tracking-[0.05em] text-[#565961] ${
          compact ? 'pb-1.5 text-[8.5px]' : 'pb-1.5 text-[8.5px] sm:pb-2 sm:text-[10px]'
        }`}
      >
        <span className="truncate">INDOBERT CLASSIFIER</span>
        <span className="shrink-0 text-[#2B46E5]">LAZY-LOAD PYTORCH</span>
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-12 items-center ${
          compact ? 'gap-2 py-1.5' : 'gap-2 py-1.5 sm:gap-3 sm:py-2.5'
        }`}
      >
        <div className="col-span-6 space-y-1.5">
          <div className="rounded-[3px] border border-[#D4D4CE] bg-white p-2">
            <p className="font-mono text-[7.5px] text-[#565961]">INPUT PIPELINE</p>
            <p className="mt-0.5 text-[8.5px] leading-[1.32] text-[#111214]">
              Indonesian review normalization + profanity fallback filter.
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {['FLASK', 'ROBERTA-ID', 'WORDCLOUD'].map((tag) => (
              <span
                key={tag}
                className="rounded-[2px] border border-[#D4D4CE] bg-[#ECECE8] px-1.5 py-0.5 font-mono text-[7px] text-[#3F4147]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="col-span-6 space-y-1.5 rounded-[3px] border border-[#D4D4CE] bg-white p-2">
          <p className="font-mono text-[7.5px] font-medium text-[#565961]">3-CLASS DISTRIBUTION</p>
          {[
            { label: 'Positive', width: 'w-[74%]', bar: 'bg-[#111214]' },
            { label: 'Neutral', width: 'w-[18%]', bar: 'bg-[#76787E]' },
            { label: 'Negative', width: 'w-[12%]', bar: 'bg-[#2B46E5]' },
          ].map((item) => (
            <div key={item.label} className="space-y-0.5">
              <div className="flex justify-between font-mono text-[7.5px] text-[#3F4147]">
                <span>{item.label}</span>
              </div>
              <div className="h-1.5 w-full bg-[#ECECE8]">
                <div className={`h-full ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-t border-[#D4D4CE] font-mono text-[#565961] ${
          compact ? 'pt-1.5 text-[8px]' : 'pt-1.5 text-[8px] sm:pt-2 sm:text-[9.5px]'
        }`}
      >
        <span className="truncate">HUGGINGFACE TRANSFORMERS</span>
        <span className="shrink-0">CHART.JS VISUALS</span>
      </div>
    </div>
  );
}

function GenericProjectPlate({ project }: { project: Project }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#141517] p-5 text-[#F3F3F1]">
      <div className="flex items-center justify-between border-b border-[#2D3037] pb-2 font-mono text-[10px] text-[#A1A5AE]">
        <span>{project.number} · SYSTEM OVERVIEW</span>
        <span>{project.demoNote.toUpperCase()}</span>
      </div>
      <div className="py-3">
        <p className="text-xl font-medium tracking-[-0.02em] text-[#F3F3F1]">{project.title}</p>
        <p className="mt-1 font-mono text-[10.5px] text-[#A1A5AE]">{project.subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-[#2D3037] pt-2.5">
        {project.stack.slice(0, 4).map((tech) => (
          <span
            key={tech}
            className="rounded-[2px] border border-[#2D3037] bg-[#1C1E22] px-2 py-0.5 font-mono text-[9px] text-[#D8DBE2]"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProjectVisualPreview({
  project,
  previewSrc = null,
  size = 'compact',
  decorative = true,
  className = '',
}: ProjectVisualPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [portraitSrc, setPortraitSrc] = useState<string | null>(null);
  const resolvedSrc = previewSrc || project.thumbnailPath || null;
  const hasRealImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;
  const isPortraitImage = hasRealImage && portraitSrc === resolvedSrc;

  const renderSchematic = () => {
    const isCompact = size === 'compact';
    switch (project.slug) {
      case 'spk-bansos-jurangmangu-barat':
        return <SpkBansosPlate compact={isCompact} />;
      case 'projek-auto-company':
        return <DealerProPlate compact={isCompact} />;
      case 'asisten-rt-003':
        return <AsistenRtPlate compact={isCompact} />;
      case 'sentiment-analysis-web':
        return <SentimenIndobertPlate compact={isCompact} />;
      default:
        return <GenericProjectPlate project={project} />;
    }
  };

  if (size === 'expanded' && !hasRealImage) {
    return (
      <div
        data-testid="project-visual-preview"
        aria-hidden={decorative ? 'true' : undefined}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : `Interface preview for ${project.title}`}
        className={`flex w-full items-center justify-center rounded-[4px] border border-border bg-surface-subtle px-4 py-8 sm:px-10 sm:py-12 lg:py-16 ${className}`.trim()}
      >
        <div
          data-testid="project-schematic-preview"
          className="aspect-[16/10] w-full max-w-[700px] select-none overflow-hidden rounded-[4px] border border-border-dark bg-obsidian shadow-[0_24px_60px_rgba(17,18,20,0.16)]"
        >
          {renderSchematic()}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="project-visual-preview"
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : `Interface preview for ${project.title}`}
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-border bg-obsidian ${className}`.trim()}
    >
      {hasRealImage && resolvedSrc ? (
        <div
          className={
            isPortraitImage
              ? 'flex h-full w-full items-center justify-center bg-[#14161A] p-3 sm:p-5'
              : 'h-full w-full'
          }
        >
          <img
            src={resolvedSrc}
            alt={decorative ? '' : `Screenshot of ${project.title}`}
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              const img = event.currentTarget;
              if (img.naturalHeight > img.naturalWidth) {
                setPortraitSrc(resolvedSrc);
              } else if (portraitSrc === resolvedSrc) {
                setPortraitSrc(null);
              }
            }}
            onError={() => setFailedSrc(resolvedSrc)}
            className={
              isPortraitImage
                ? 'h-full w-auto max-w-full rounded-[4px] object-contain shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
                : 'h-full w-full object-cover object-top'
            }
          />
        </div>
      ) : (
        <div data-testid="project-schematic-preview" className="h-full w-full select-none">
          {renderSchematic()}
        </div>
      )}
    </div>
  );
}

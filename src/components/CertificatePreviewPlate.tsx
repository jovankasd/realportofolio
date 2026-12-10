import { useState } from 'react';
import type { DisplayCertification } from '../data/dummyCertifications';

export interface CertificatePreviewPlateProps {
  certificate: DisplayCertification;
  recipientName: string;
  size?: 'compact' | 'expanded';
  sampleBadgeText: string;
  decorative?: boolean;
  className?: string;
}

export function CertificatePreviewPlate({
  certificate,
  recipientName,
  size = 'compact',
  sampleBadgeText,
  decorative = false,
  className = '',
}: CertificatePreviewPlateProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = !certificate.isSample && certificate.imagePath ? certificate.imagePath : null;
  const hasRealImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;
  const isCompact = size === 'compact';
  const isDark = certificate.plateTheme === 'dark';

  if (hasRealImage && resolvedSrc) {
    return (
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-border bg-surface-subtle ${className}`.trim()}
      >
        <img
          src={resolvedSrc}
          alt={`Certificate image for ${certificate.title}`}
          width={800}
          height={500}
          loading={isCompact ? 'lazy' : 'eager'}
          onError={() => setFailedSrc(resolvedSrc)}
          className={isCompact ? 'h-full w-full object-cover' : 'h-full w-full object-contain'}
        />
      </div>
    );
  }

  return (
    <div
      data-testid="certificate-preview-plate"
      aria-hidden={decorative ? 'true' : undefined}
      className={`relative aspect-[16/10] w-full select-none overflow-hidden rounded-[4px] border ${
        isDark
          ? 'border-border-dark bg-[#14161A] text-[#F3F3F1]'
          : 'border-border bg-[#F7F7F5] text-[#111214]'
      } ${className}`.trim()}
    >
      <div
        className={`flex h-full w-full flex-col justify-between ${
          isCompact ? 'p-3' : 'p-3.5 sm:p-8'
        }`}
      >
        {/* Top Metadata Hairline */}
        <div
          className={`flex shrink-0 items-center justify-between gap-2 border-b font-mono tracking-[0.06em] ${
            isDark ? 'border-[#2A2D35] text-[#A1A5AE]' : 'border-[#D4D4CE] text-[#565961]'
          } ${isCompact ? 'pb-1.5 text-[8px]' : 'pb-1.5 text-[8.5px] sm:pb-2.5 sm:text-[11px]'}`}
        >
          <span className="truncate">
            CERT {certificate.number} · {certificate.categoryLabel.toUpperCase()}
          </span>
          <span
            className={`shrink-0 rounded-[2px] px-1.5 py-0.5 font-medium ${
              isDark
                ? 'bg-[#1D2233] text-[#7C93FF]'
                : 'bg-[#ECECE8] text-[#2B46E5]'
            }`}
          >
            {certificate.isSample ? sampleBadgeText : certificate.issuedAt}
          </span>
        </div>

        {/* Center Editorial Certificate Frame */}
        <div
          className={`min-h-0 flex-1 flex flex-col justify-center ${
            isCompact ? 'py-2' : 'py-2.5 sm:py-5'
          }`}
        >
          <p
            className={`font-mono uppercase tracking-[0.1em] ${
              isDark ? 'text-[#A1A5AE]' : 'text-[#565961]'
            } ${isCompact ? 'text-[7.5px]' : 'text-[8px] sm:text-[10px]'}`}
          >
            Certificate of Completion
          </p>
          <p
            className={`mt-1 font-display font-medium tracking-[-0.025em] ${
              isCompact
                ? 'line-clamp-2 text-[14px] leading-[1.18]'
                : 'line-clamp-2 text-[16px] leading-[1.16] sm:line-clamp-none sm:text-[28px] sm:leading-[1.12]'
            }`}
          >
            {certificate.title}
          </p>
          <div className={`flex items-center gap-2 ${isCompact ? 'mt-2' : 'mt-2 sm:mt-4'}`}>
            <span
              aria-hidden="true"
              className={`h-px shrink-0 ${isDark ? 'bg-[#7C93FF]' : 'bg-[#2B46E5]'} ${
                isCompact ? 'w-4' : 'w-5 sm:w-8'
              }`}
            />
            <p
              className={`truncate font-editorial italic ${
                isDark ? 'text-[#E4E6EC]' : 'text-[#2C2F36]'
              } ${isCompact ? 'text-[12.5px]' : 'text-[14px] sm:text-[21px]'}`}
            >
              {recipientName}
            </p>
          </div>
        </div>

        {/* Bottom Credential Hairline */}
        <div
          className={`flex shrink-0 items-center justify-between gap-2 border-t font-mono tabular-nums ${
            isDark ? 'border-[#2A2D35] text-[#A1A5AE]' : 'border-[#D4D4CE] text-[#565961]'
          } ${isCompact ? 'pt-1.5 text-[7.5px]' : 'pt-1.5 text-[8px] sm:pt-2.5 sm:text-[11px]'}`}
        >
          <span className="truncate">{certificate.issuer}</span>
          <span className="shrink-0">
            {certificate.credentialId ?? certificate.issuedAt}
          </span>
        </div>
      </div>
    </div>
  );
}

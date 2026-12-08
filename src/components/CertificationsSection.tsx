import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import type { Certification } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

export interface CertificationsSectionProps {
  certifications: Certification[];
}

export function CertificationsSection({ certifications }: CertificationsSectionProps) {
  const { t } = useLocale();
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selectedCert) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCert(null);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  if (certifications.length === 0) {
    return null;
  }

  const closeModal = () => {
    setSelectedCert(null);
    triggerRef.current?.focus();
  };

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="border-t border-border bg-canvas px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        <p className="font-mono text-[12px] font-medium text-ink-muted">
          {t.certifications.eyebrow}
        </p>
        <h2
          id="certifications-heading"
          className="mt-2 font-display text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-ink sm:text-[38px]"
        >
          {t.certifications.heading}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert) => (
            <article
              key={cert.id}
              className="flex flex-col justify-between rounded-[4px] border border-border bg-surface p-5"
            >
              <div>
                <div className="overflow-hidden rounded-[3px] border border-border bg-surface-subtle">
                  <img
                    src={cert.imagePath}
                    alt={`Certificate preview for ${cert.title}`}
                    width={800}
                    height={500}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <p className="mt-4 font-mono text-[11.5px] text-ink-muted tabular-nums">
                  {cert.issuer} · {cert.issuedAt}
                </p>
                <h3 className="mt-1.5 text-[18px] font-medium leading-snug text-ink">
                  {cert.title}
                </h3>
                {cert.credentialId ? (
                  <p className="mt-1 font-mono text-[12px] text-ink-secondary">
                    ID: {cert.credentialId}
                  </p>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelectedCert(cert);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-4 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {t.certifications.inspectButton}
                </button>
                {cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) ? (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-ink underline decoration-border-strong underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  >
                    {t.certifications.verifyLink}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedCert ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[4px] border border-border bg-surface p-6 text-ink shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-xs text-ink-muted">
                  {selectedCert.issuer} · {selectedCert.issuedAt}
                </p>
                <h3 id="cert-modal-title" className="mt-1 text-xl font-medium text-ink">
                  {selectedCert.title}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label={t.certifications.closeAria}
                onClick={closeModal}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-border-strong px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t.certifications.closeButton}
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-[3px] border border-border bg-surface-subtle">
              <img
                src={selectedCert.imagePath}
                alt={`Full certificate image for ${selectedCert.title}`}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>

            {selectedCert.credentialId || selectedCert.verifyUrl ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                {selectedCert.credentialId ? (
                  <p className="font-mono text-xs text-ink-secondary">
                    Credential ID: {selectedCert.credentialId}
                  </p>
                ) : (
                  <span />
                )}
                {selectedCert.verifyUrl && isSafeHttpsUrl(selectedCert.verifyUrl) ? (
                  <a
                    href={selectedCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-xs font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {t.certifications.openVerificationPage}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

import { ExternalLink, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Certification } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

export interface CertificationsSectionProps {
  certifications: Certification[];
}

export function CertificationsSection({ certifications }: CertificationsSectionProps) {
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
      id="sertifikasi"
      aria-labelledby="certifications-heading"
      className="scroll-mt-0 border-t border-line-light bg-surface-muted/70 px-5 pb-20 pt-24 text-ink sm:px-8 lg:px-12 lg:pb-24 lg:pt-28"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
          SERTIFIKASI &amp; KREDENSIAL
        </p>
        <h2
          id="certifications-heading"
          className="mt-2 font-display text-[34px] font-bold leading-[1.1] text-ink sm:text-[42px]"
        >
          Bukti Kompetensi Terverifikasi
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert) => (
            <article
              key={cert.id}
              className="flex flex-col justify-between rounded-2xl border border-line-light bg-white p-5"
            >
              <div>
                <div className="overflow-hidden rounded-xl border border-line-light bg-surface-muted">
                  <img
                    src={cert.imagePath}
                    alt={`Pratinjau sertifikat ${cert.title}`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <p className="mt-4 font-mono text-[11px] font-bold tracking-[0.06em] text-ink-secondary">
                  {cert.issuer} · {cert.issuedAt}
                </p>
                <h3 className="mt-1.5 text-lg font-bold leading-snug text-ink">{cert.title}</h3>
                {cert.credentialId ? (
                  <p className="mt-1 font-mono text-xs text-ink-secondary">
                    ID: {cert.credentialId}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelectedCert(cert);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Lihat Bukti Sertifikat
                </button>
                {cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) ? (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span>Verifikasi Kredensial</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedCert ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line-light bg-white p-6 text-ink shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold text-ink-muted">
                  {selectedCert.issuer} · {selectedCert.issuedAt}
                </p>
                <h3 id="cert-modal-title" className="mt-1 text-xl font-bold text-ink">
                  {selectedCert.title}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Tutup pratinjau sertifikat"
                onClick={closeModal}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line-light text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-line-light bg-surface-muted">
              <img
                src={selectedCert.imagePath}
                alt={`Bukti sertifikat ${selectedCert.title}`}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>

            {selectedCert.credentialId || selectedCert.verifyUrl ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {selectedCert.credentialId ? (
                  <p className="font-mono text-xs text-ink-secondary">
                    ID Kredensial: {selectedCert.credentialId}
                  </p>
                ) : (
                  <span />
                )}
                {selectedCert.verifyUrl && isSafeHttpsUrl(selectedCert.verifyUrl) ? (
                  <a
                    href={selectedCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span>Buka Halaman Verifikasi</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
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

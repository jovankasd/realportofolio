import { useEffect, useRef, useState } from 'react';
import { CertificatePreviewPlate } from '../components/CertificatePreviewPlate';
import { FooterSection } from '../components/FooterSection';
import { Navbar } from '../components/Navbar';
import { TransitionLink } from '../components/TransitionLink';
import {
  type CertificateCategory,
  type DisplayCertification,
  resolveDisplayCertifications,
} from '../data/dummyCertifications';
import { useLocale } from '../i18n/LocaleProvider';
import { certificationsData, profileData } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

type CategoryFilter = 'all' | CertificateCategory;

export function CertificationsPage() {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [selectedCert, setSelectedCert] = useState<DisplayCertification | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const { items: allCerts, isSampleMode } = resolveDisplayCertifications(certificationsData, locale);

  const filteredCerts = allCerts.filter((cert) =>
    filter === 'all' ? true : cert.category === filter,
  );

  const engineeringCount = allCerts.filter((c) => c.category === 'engineering').length;
  const aiCount = allCerts.filter((c) => c.category === 'ai').length;
  const cloudCount = allCerts.filter((c) => c.category === 'cloud').length;

  const filterButtons: Array<{ key: CategoryFilter; label: string }> = [
    { key: 'all', label: t.certifications.filterAll(allCerts.length) },
    { key: 'engineering', label: t.certifications.filterEngineering(engineeringCount) },
    { key: 'ai', label: t.certifications.filterAi(aiCount) },
    { key: 'cloud', label: t.certifications.filterCloud(cloudCount) },
  ];

  useEffect(() => {
    if (!selectedCert) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCert(null);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCert]);

  const closeModal = () => {
    setSelectedCert(null);
    triggerRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar hasCertifications brandName={profileData.identity.fullName} />

      <main id="main-content" className="animate-page-enter pt-6 md:pt-8">
        <div className="mx-auto w-full max-w-[1380px] px-5 pb-12 sm:px-8 lg:px-12">
          <TransitionLink
            to="/#certifications"
            transitionLabel={t.nav.home}
            className="inline-flex min-h-[44px] items-center font-mono text-[12.5px] font-medium text-ink-secondary underline decoration-border underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {t.certifications.backToCertifications}
          </TransitionLink>

          <div className="mt-8 border-b border-border pb-10">
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              Archive · {t.certifications.eyebrow}
              {isSampleMode ? ` · ${t.certifications.sampleBadge}` : ''}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.4rem,5.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
              {t.certifications.heading}
            </h1>
            <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.65] text-ink-secondary">
              {t.certifications.pageSubtitle}
            </p>

            {isSampleMode ? (
              <p
                role="note"
                data-testid="sample-certifications-notice"
                className="mt-3 font-mono text-[12px] text-ink-muted"
              >
                {t.certifications.sampleNotice}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div
                role="group"
                aria-label={t.certifications.filterAria}
                className="flex flex-wrap gap-2"
              >
                {filterButtons.map((btn) => {
                  const active = filter === btn.key;
                  return (
                    <button
                      key={btn.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(btn.key)}
                      className={`inline-flex min-h-[44px] items-center rounded-[4px] border px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                        active
                          ? 'border-ink bg-ink text-on-dark'
                          : 'border-border-strong bg-transparent text-ink hover:border-ink hover:bg-surface'
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
              <p
                aria-live="polite"
                className="font-mono text-[12px] text-ink-muted tabular-nums"
              >
                {t.certifications.showingCount(filteredCerts.length, allCerts.length)}
              </p>
            </div>
          </div>

          <div className="py-12">
            {filteredCerts.length === 0 ? (
              <div className="rounded-[4px] border border-border bg-surface p-10 text-center">
                <p className="text-[15px] font-medium text-ink">
                  {t.certifications.emptyFilterState}
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-xs font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {t.certifications.showAllButton}
                </button>
              </div>
            ) : (
              <div key={filter} className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
                {filteredCerts.map((cert, index) => {
                  const isFeaturedLead = filteredCerts.length % 2 === 1 && index === 0;

                  if (isFeaturedLead) {
                    return (
                      <article
                        key={cert.id}
                        data-testid="featured-cert-card"
                        className="grid grid-cols-1 gap-6 rounded-[4px] border border-border bg-surface p-5 sm:p-6 lg:col-span-2 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-8"
                      >
                        <div className="lg:col-span-6">
                          <button
                            type="button"
                            aria-label={`${t.certifications.inspectButton}: ${cert.title}`}
                            onClick={(event) => {
                              triggerRef.current = event.currentTarget;
                              setSelectedCert(cert);
                            }}
                            className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                          >
                            <CertificatePreviewPlate
                              certificate={cert}
                              recipientName={profileData.identity.fullName}
                              size="expanded"
                              decorative
                              sampleBadgeText={t.certifications.sampleBadge}
                              className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                            />
                          </button>
                        </div>

                        <div className="flex h-full flex-col justify-between lg:col-span-6">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-[11.5px] text-ink-muted tabular-nums">
                              <span>
                                {cert.number} · {cert.categoryLabel}
                              </span>
                              <span className="text-ink">
                                {cert.issuedAt}
                                {cert.isSample ? ` · ${t.certifications.sampleBadge}` : ''}
                              </span>
                            </div>

                            <h2 className="mt-5 font-display text-[26px] font-medium leading-[1.1] tracking-[-0.025em] text-ink lg:text-[32px]">
                              {cert.title}
                            </h2>
                            <p className="mt-3 text-[14.5px] leading-[1.68] text-ink-secondary lg:text-[15.5px]">
                              {cert.summary}
                            </p>

                            <p className="mt-4 font-mono text-[11.5px] leading-[1.65] text-ink-muted tabular-nums lg:text-[12px]">
                              {cert.issuer}
                              {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                            </p>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5">
                            <button
                              type="button"
                              onClick={(event) => {
                                triggerRef.current = event.currentTarget;
                                setSelectedCert(cert);
                              }}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              {t.certifications.inspectButton}
                            </button>

                            {!cert.isSample && cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) ? (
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
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={cert.id}
                      className="flex flex-col justify-between rounded-[4px] border border-border bg-surface p-5 sm:p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-ink-muted tabular-nums">
                          <span>
                            {cert.number} · {cert.categoryLabel}
                          </span>
                          <span className="text-ink">
                            {cert.issuedAt}
                            {cert.isSample ? ` · ${t.certifications.sampleBadge}` : ''}
                          </span>
                        </div>

                        <div className="mt-4">
                          <button
                            type="button"
                            aria-label={`${t.certifications.inspectButton}: ${cert.title}`}
                            onClick={(event) => {
                              triggerRef.current = event.currentTarget;
                              setSelectedCert(cert);
                            }}
                            className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                          >
                            <CertificatePreviewPlate
                              certificate={cert}
                              recipientName={profileData.identity.fullName}
                              size="expanded"
                              decorative
                              sampleBadgeText={t.certifications.sampleBadge}
                              className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                            />
                          </button>
                        </div>

                        <h2 className="mt-5 font-display text-[24px] font-medium leading-[1.12] tracking-[-0.025em] text-ink sm:text-[26px]">
                          {cert.title}
                        </h2>
                        <p className="mt-2 text-[14.5px] leading-[1.65] text-ink-secondary">
                          {cert.summary}
                        </p>

                        <p className="mt-4 font-mono text-[11.5px] leading-[1.65] text-ink-muted tabular-nums">
                          {cert.issuer}
                          {cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5">
                        <button
                          type="button"
                          onClick={(event) => {
                            triggerRef.current = event.currentTarget;
                            setSelectedCert(cert);
                          }}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          {t.certifications.inspectButton}
                        </button>

                        {!cert.isSample && cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) ? (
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
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {selectedCert ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/80 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-page-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[6px] border border-border bg-surface p-5 text-ink shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-xs text-ink-muted tabular-nums">
                  {selectedCert.issuer} · {selectedCert.issuedAt}
                </p>
                <h2
                  id="cert-page-modal-title"
                  className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl"
                >
                  {selectedCert.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                aria-label={t.certifications.closeAria}
                onClick={closeModal}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] border border-border-strong px-3.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t.certifications.closeButton}
              </button>
            </div>

            <div className="mt-4">
              {!selectedCert.isSample && selectedCert.imagePath ? (
                <div className="overflow-hidden rounded-[4px] border border-border bg-surface-subtle">
                  <img
                    src={selectedCert.imagePath}
                    alt={`Full certificate image for ${selectedCert.title}`}
                    className="max-h-[65vh] w-full object-contain"
                  />
                </div>
              ) : (
                <CertificatePreviewPlate
                  certificate={selectedCert}
                  recipientName={profileData.identity.fullName}
                  size="expanded"
                  sampleBadgeText={t.certifications.sampleBadge}
                />
              )}
            </div>

            <p className="mt-4 text-[14.5px] leading-[1.65] text-ink-secondary">
              {selectedCert.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                {selectedCert.credentialId ? (
                  <p className="font-mono text-xs text-ink-secondary tabular-nums">
                    Credential ID: {selectedCert.credentialId}
                  </p>
                ) : null}
                {selectedCert.isSample ? (
                  <p className="mt-1 text-xs text-ink-muted">
                    {t.certifications.sampleModalNote}
                  </p>
                ) : null}
              </div>

              {!selectedCert.isSample &&
              selectedCert.verifyUrl &&
              isSafeHttpsUrl(selectedCert.verifyUrl) ? (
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
          </div>
        </div>
      ) : null}

      <FooterSection profile={profileData} />
    </div>
  );
}

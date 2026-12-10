import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { useInRouterContext } from 'react-router-dom';
import {
  type DisplayCertification,
  resolveDisplayCertifications,
} from '../data/dummyCertifications';
import { useLocale } from '../i18n/LocaleProvider';
import { type Certification, profileData } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';
import { CertificatePreviewPlate } from './CertificatePreviewPlate';
import { TransitionLink } from './TransitionLink';

export interface CertificationsSectionProps {
  certifications: Certification[];
  showSamplesWhenEmpty?: boolean;
}

export function CertificationsSection({
  certifications,
  showSamplesWhenEmpty = false,
}: CertificationsSectionProps) {
  const { locale, t } = useLocale();
  const inRouter = useInRouterContext();

  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const mobileCarouselRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<((value: number) => void) | null>(null);
  const quickYRef = useRef<((value: number) => void) | null>(null);
  const activeSlideIndexRef = useRef(0);
  const interactionPauseTimerRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lastActiveIndex, setLastActiveIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [isAutoSwipePaused, setIsAutoSwipePaused] = useState(false);
  const [isCarouselInteracting, setIsCarouselInteracting] = useState(false);
  const [isCarouselInView, setIsCarouselInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [selectedCert, setSelectedCert] = useState<DisplayCertification | null>(null);

  const shouldRender = certifications.length > 0 || showSamplesWhenEmpty;
  const { items: displayCerts, isSampleMode } = resolveDisplayCertifications(
    certifications,
    locale,
  );
  const visibleCerts = shouldRender ? displayCerts.slice(0, 4) : [];

  useEffect(() => {
    activeSlideIndexRef.current = activeSlideIndex;
  }, [activeSlideIndex]);

  useEffect(() => {
    if (!shouldRender) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileViewport = window.matchMedia('(max-width: 767px)').matches;
    setIsPointerFine(fine);
    setPrefersReducedMotion(reduced);

    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (!isMobileViewport) {
        gsap.from('[data-cert-reveal]', {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }

      if (fine && previewRef.current) {
        quickXRef.current = gsap.quickTo(previewRef.current, 'x', {
          duration: 0.48,
          ease: 'power3.out',
        });
        quickYRef.current = gsap.quickTo(previewRef.current, 'y', {
          duration: 0.48,
          ease: 'power3.out',
        });
      }
    }, sectionRef);

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      ctx.revert();
    };
  }, [shouldRender, visibleCerts.length]);

  useEffect(() => {
    if (!shouldRender) return;
    const container = mobileCarouselRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsCarouselInView(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [shouldRender]);

  // Auto-swipe mobile certifications carousel every 4.5s (matches SelectedWorksSection)
  useEffect(() => {
    if (!shouldRender) return;
    if (typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    if (visibleCerts.length <= 1) return;
    if (
      prefersReducedMotion ||
      isAutoSwipePaused ||
      isCarouselInteracting ||
      !isCarouselInView ||
      selectedCert !== null
    ) {
      return;
    }

    const mobileMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 767px)')
        : null;
    if (mobileMedia && !mobileMedia.matches) return;

    const intervalId = window.setInterval(() => {
      if (mobileMedia && !mobileMedia.matches) return;
      const container = mobileCarouselRef.current;
      if (!container) return;
      const slides = container.querySelectorAll<HTMLElement>('[data-cert-slide]');
      if (slides.length <= 1) return;

      const nextIndex = (activeSlideIndexRef.current + 1) % slides.length;
      const target = slides[nextIndex];
      if (!target) return;

      activeSlideIndexRef.current = nextIndex;
      setActiveSlideIndex(nextIndex);
      container.scrollTo({
        left: Math.max(0, target.offsetLeft - 20),
        behavior: 'smooth',
      });
    }, 4500);

    return () => window.clearInterval(intervalId);
  }, [
    isAutoSwipePaused,
    isCarouselInView,
    isCarouselInteracting,
    prefersReducedMotion,
    selectedCert,
    shouldRender,
    visibleCerts.length,
  ]);

  useEffect(() => {
    return () => {
      if (interactionPauseTimerRef.current !== null) {
        window.clearTimeout(interactionPauseTimerRef.current);
      }
    };
  }, []);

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

  if (!shouldRender) {
    return null;
  }

  const pauseAutoTemporarily = () => {
    if (interactionPauseTimerRef.current !== null) {
      window.clearTimeout(interactionPauseTimerRef.current);
      interactionPauseTimerRef.current = null;
    }
    setIsCarouselInteracting(true);
  };

  const scheduleAutoResume = (delayMs = 5500) => {
    if (interactionPauseTimerRef.current !== null) {
      window.clearTimeout(interactionPauseTimerRef.current);
    }
    interactionPauseTimerRef.current = window.setTimeout(() => {
      setIsCarouselInteracting(false);
      interactionPauseTimerRef.current = null;
    }, delayMs);
  };

  const handleMobileCarouselScroll = () => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const firstCard = container.querySelector<HTMLElement>('[data-cert-slide]');
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 16;
    if (step <= 0) return;
    const nextIndex = Math.min(
      visibleCerts.length - 1,
      Math.max(0, Math.round(container.scrollLeft / step)),
    );
    activeSlideIndexRef.current = nextIndex;
    setActiveSlideIndex(nextIndex);
  };

  const scrollToMobileSlide = (index: number) => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const slides = container.querySelectorAll<HTMLElement>('[data-cert-slide]');
    const target = slides[index];
    if (!target) return;
    pauseAutoTemporarily();
    scheduleAutoResume(6000);
    activeSlideIndexRef.current = index;
    setActiveSlideIndex(index);
    container.scrollTo({
      left: Math.max(0, target.offsetLeft - 20),
      behavior: 'smooth',
    });
  };

  const handleListMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isPointerFine || !previewRef.current) return;
    const width = 396;
    const height = 278;
    const preferRightX = event.clientX + 28;
    const rawX =
      preferRightX + width <= window.innerWidth - 24
        ? preferRightX
        : event.clientX - width - 28;
    const targetX = Math.min(Math.max(rawX, 24), window.innerWidth - width - 24);
    const targetY = Math.min(
      Math.max(event.clientY - height / 2, 88),
      window.innerHeight - height - 24,
    );
    if (quickXRef.current && quickYRef.current) {
      quickXRef.current(targetX);
      quickYRef.current(targetY);
    } else {
      previewRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    }
  };

  const handleActivateRow = (index: number) => {
    setHoveredIndex(index);
    setLastActiveIndex(index);
  };

  const closeModal = () => {
    setSelectedCert(null);
    triggerRef.current?.focus();
  };

  const isPreviewVisible = hoveredIndex !== null && isPointerFine;
  const activeReelIndex = hoveredIndex ?? lastActiveIndex;

  const archiveLinkClass =
    'inline-flex min-h-[44px] items-center font-mono text-[12px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:text-[12.5px]';

  return (
    <section
      ref={sectionRef}
      id="certifications"
      aria-labelledby="certifications-heading"
      className="border-t border-border bg-canvas px-5 py-14 text-ink sm:px-8 sm:py-20 lg:px-12 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        {/* Header — 1:1 mirror of Selected work header */}
        <div
          data-cert-reveal
          className="flex flex-wrap items-end justify-between gap-3"
        >
          <div>
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              {t.certifications.eyebrow}
              {isSampleMode ? ` · ${t.certifications.sampleBadge}` : ''}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2.5 sm:gap-3">
              <h2
                id="certifications-heading"
                className="font-display text-[26px] font-medium tracking-[-0.03em] text-ink sm:text-[36px]"
              >
                {t.certifications.heading}
              </h2>
              <span className="font-mono text-[12.5px] text-ink-muted tabular-nums sm:text-[13px]">
                ({String(visibleCerts.length).padStart(2, '0')})
              </span>
            </div>
          </div>

          {inRouter ? (
            <TransitionLink
              to="/certifications"
              transitionLabel={t.certifications.allCertificationsLabel}
              className={archiveLinkClass}
            >
              {t.certifications.viewArchive(displayCerts.length)}
            </TransitionLink>
          ) : (
            <a href="/certifications" className={archiveLinkClass}>
              {t.certifications.viewArchive(displayCerts.length)}
            </a>
          )}
        </div>

        {/* Desktop Interactive Hairline Index + Cursor-Tracking Floating Preview Plate */}
        <div
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
          className="relative mt-8 hidden lg:block"
        >
          <div className="border-t border-border">
            {visibleCerts.map((cert, index) => {
              const isRowActive = hoveredIndex === index;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== index;

              return (
                <article
                  key={cert.id}
                  data-cert-reveal
                  className="border-b border-border"
                >
                  <button
                    type="button"
                    onMouseEnter={() => handleActivateRow(index)}
                    onFocus={() => handleActivateRow(index)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setSelectedCert(cert);
                    }}
                    className={`group grid w-full grid-cols-12 items-center gap-6 py-8 text-left transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                      isDimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <span className="col-span-1 font-mono text-[13px] font-medium text-ink-muted tabular-nums transition-colors group-hover:text-accent">
                      {cert.number}
                    </span>

                    <div className="col-span-6">
                      <h3
                        className={`font-display text-[32px] font-medium leading-[1.1] tracking-[-0.03em] text-ink transition-transform duration-300 ease-out xl:text-[38px] ${
                          isRowActive ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      >
                        {cert.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] text-ink-secondary">{cert.issuer}</p>
                    </div>

                    <div className="col-span-3">
                      <p className="text-[13.5px] font-medium text-ink">{cert.categoryLabel}</p>
                      <p className="mt-1 truncate font-mono text-[11.5px] text-ink-muted tabular-nums">
                        {cert.credentialId ?? cert.issuedAt}
                      </p>
                    </div>

                    <div className="col-span-2 flex flex-col items-end text-right font-mono text-[12px] tabular-nums">
                      <span className="text-ink">{cert.issuedAt}</span>
                      <span className="mt-1 text-ink-muted group-hover:text-accent">
                        {cert.isSample ? t.certifications.sampleBadge : t.certifications.inspectButton}
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          {/* Cursor-following floating certificate preview reel (Desktop fine-pointer only) */}
          <div
            ref={previewRef}
            aria-hidden="true"
            data-testid="floating-cert-preview"
            className={`pointer-events-none fixed left-0 top-0 z-30 w-[396px] overflow-hidden rounded-[4px] border border-border-dark bg-obsidian p-2 shadow-[0_28px_72px_rgba(17,18,20,0.28)] transition-opacity duration-200 ${
              isPreviewVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="relative h-[236px] w-full overflow-hidden rounded-[2px]">
              <div
                className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateY(-${activeReelIndex * 100}%)` }}
              >
                {visibleCerts.map((cert) => (
                  <div key={cert.id} className="h-full w-full">
                    <CertificatePreviewPlate
                      certificate={cert}
                      recipientName={profileData.identity.fullName}
                      size="compact"
                      decorative
                      sampleBadgeText={t.certifications.sampleBadge}
                      className="h-full w-full border-0"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10.5px] text-on-dark-muted tabular-nums">
              <span>
                {visibleCerts[activeReelIndex]?.number ?? '01'} /{' '}
                {String(visibleCerts.length).padStart(2, '0')}
              </span>
              <span className="font-medium text-accent-light">
                {t.certifications.inspectButton} -&gt;
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Horizontal Peek Auto-Swipe Carousel (< 768px) + Tablet 2-Column Editorial Grid */}
        <div className="mt-6 md:mt-8 lg:hidden">
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileCarouselScroll}
            onTouchStart={pauseAutoTemporarily}
            onTouchEnd={() => scheduleAutoResume(5500)}
            onTouchCancel={() => scheduleAutoResume(5500)}
            onPointerDown={pauseAutoTemporarily}
            onPointerUp={() => scheduleAutoResume(5500)}
            onFocus={pauseAutoTemporarily}
            onBlur={() => scheduleAutoResume(3000)}
            role="region"
            aria-label={t.certifications.carouselLabel}
            className="-mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            {visibleCerts.map((cert) => (
              <article
                key={cert.id}
                data-cert-slide
                className="flex w-[84vw] max-w-[332px] shrink-0 snap-start flex-col md:w-auto md:max-w-none md:shrink"
              >
                <div className="group flex flex-1 flex-col rounded-[6px] border border-border bg-surface p-3.5 md:rounded-none md:border-0 md:bg-transparent md:p-0">
                  <button
                    type="button"
                    aria-label={`${t.certifications.inspectButton}: ${cert.title}`}
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setSelectedCert(cert);
                    }}
                    className="block w-full text-left transition-transform duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  >
                    <CertificatePreviewPlate
                      certificate={cert}
                      recipientName={profileData.identity.fullName}
                      size="compact"
                      decorative
                      sampleBadgeText={t.certifications.sampleBadge}
                      className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                    />
                  </button>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-b border-border pb-2 font-mono text-[10.5px] text-ink-muted tabular-nums sm:text-[11px]">
                    <span className="truncate">
                      {cert.number} · {cert.categoryLabel}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">
                      {cert.issuedAt}
                      {cert.isSample ? ` · ${t.certifications.sampleBadge}` : ''}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-[21px] font-medium leading-[1.16] tracking-[-0.025em] text-ink md:mt-3 md:text-[23px]">
                    {cert.title}
                  </h3>

                  <p className="mt-1.5 text-[13.5px] leading-[1.5] text-ink-secondary">
                    <span className="font-medium text-ink">{cert.issuer}</span>
                    {cert.credentialId ? ` · ${cert.credentialId}` : ''}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3 font-mono text-[11px] text-ink-muted">
                    <button
                      type="button"
                      onClick={(event) => {
                        triggerRef.current = event.currentTarget;
                        setSelectedCert(cert);
                      }}
                      className="inline-flex min-h-[44px] items-center font-mono text-[11.5px] font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      {t.certifications.inspectButton} -&gt;
                    </button>

                    {!cert.isSample && cert.verifyUrl && isSafeHttpsUrl(cert.verifyUrl) ? (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center text-[11.5px] font-medium text-ink underline decoration-border-strong underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                      >
                        {t.certifications.verifyLink}
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile Slide Indicator, Counter, & Auto-Swipe Pause Control */}
          {visibleCerts.length > 1 ? (
            <div className="mt-3 flex items-center justify-between gap-2 md:hidden">
              <div className="flex items-center">
                {visibleCerts.map((cert, index) => {
                  const isActive = activeSlideIndex === index;
                  return (
                    <button
                      key={`cert-slide-dot-${cert.id}`}
                      type="button"
                      aria-label={`${cert.number} ${cert.title}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => scrollToMobileSlide(index)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <span
                        aria-hidden="true"
                        className={`block h-[3px] rounded-full transition-all duration-300 ${
                          isActive ? 'w-7 bg-ink' : 'w-3.5 bg-border-strong/55'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
                <span>
                  {String(activeSlideIndex + 1).padStart(2, '0')} /{' '}
                  {String(visibleCerts.length).padStart(2, '0')}
                </span>
                {!prefersReducedMotion ? (
                  <button
                    type="button"
                    aria-pressed={isAutoSwipePaused}
                    aria-label={
                      isAutoSwipePaused
                        ? t.certifications.resumeAutoSwipe
                        : t.certifications.pauseAutoSwipe
                    }
                    onClick={() => setIsAutoSwipePaused((prev) => !prev)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] px-2 font-mono text-[11px] text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        isAutoSwipePaused ? 'bg-border-strong' : 'bg-accent'
                      }`}
                    />
                    <span>
                      {isAutoSwipePaused ? t.works.pausedLabel : t.works.autoSwipeLabel}
                    </span>
                  </button>
                ) : (
                  <span>· {t.works.swipeHint}</span>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Accessible Full-Screen Inspection Modal */}
      {selectedCert ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/80 p-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[6px] border border-border bg-surface p-5 text-ink shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-xs text-ink-muted tabular-nums">
                  {selectedCert.issuer} · {selectedCert.issuedAt}
                </p>
                <h3
                  id="cert-modal-title"
                  className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl"
                >
                  {selectedCert.title}
                </h3>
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
    </section>
  );
}

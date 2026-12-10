import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocale } from '../i18n/LocaleProvider';
import { profileData } from '../schemas/content';
import { Magnetic } from './Magnetic';
import { TransitionLink } from './TransitionLink';

export interface NavbarProps {
  hasCertifications: boolean;
  brandName?: string;
}

interface NavItem {
  label: string;
  hash: string;
}

export function Navbar({ hasCertifications, brandName = 'Jovanka Surya Dilla' }: NavbarProps) {
  const location = useLocation();
  const { locale, setLocale, t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [showFloatingOrb, setShowFloatingOrb] = useState(false);
  const [activeHash, setActiveHash] = useState('#top');

  const orbButtonRef = useRef<HTMLButtonElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const drawerCurveRef = useRef<SVGPathElement>(null);
  const drawerBackdropRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';
  const isWorkRoute =
    location.pathname.startsWith('/work') || location.pathname.startsWith('/proyek');
  const isCertificationsRoute =
    location.pathname === '/certifications' || location.pathname === '/sertifikat';

  const navItems: NavItem[] = hasCertifications
    ? [
        { label: t.nav.work, hash: '#work' },
        { label: t.nav.about, hash: '#about' },
        { label: t.nav.certifications, hash: '#certifications' },
        { label: t.nav.contact, hash: '#contact' },
      ]
    : [
        { label: t.nav.work, hash: '#work' },
        { label: t.nav.about, hash: '#about' },
        { label: t.nav.contact, hash: '#contact' },
      ];

  // Show floating magnetic orb once user scrolls past Hero top bar
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      setShowFloatingOrb(window.scrollY > 110);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track visible section on Home for active dot indicator
  useEffect(() => {
    if (!isHome) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const sectionIds = ['top', 'work', 'about', 'certifications', 'contact'];
    const observed = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (observed.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        setActiveHash(`#${visible.target.id}`);
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    for (const el of observed) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isHome]);

  // Animate Curved Obsidian Side Drawer open + Escape key handling
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    orbButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        if (showFloatingOrb) {
          orbButtonRef.current?.focus();
        } else {
          mobileTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ctx: gsap.Context | null = null;
    if (!reduced && drawerPanelRef.current) {
      ctx = gsap.context(() => {
        if (drawerBackdropRef.current) {
          gsap.fromTo(
            drawerBackdropRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.35, ease: 'power2.out' },
          );
        }

        gsap.fromTo(
          drawerPanelRef.current,
          { xPercent: 100 },
          { xPercent: 0, duration: 0.65, ease: 'power4.out' },
        );

        if (drawerCurveRef.current) {
          gsap.fromTo(
            drawerCurveRef.current,
            { attr: { d: 'M100 0 L100 800 Q-40 400 100 0 Z' } },
            {
              attr: { d: 'M100 0 L100 800 Q100 400 100 0 Z' },
              duration: 0.72,
              ease: 'power4.out',
            },
          );
        }

        gsap.fromTo(
          '[data-drawer-link]',
          { x: 36, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.055,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }, drawerPanelRef);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      ctx?.revert();
    };
  }, [isOpen, showFloatingOrb]);

  const closeDrawer = () => {
    setIsOpen(false);
    if (showFloatingOrb) {
      orbButtonRef.current?.focus();
    } else {
      mobileTriggerRef.current?.focus();
    }
  };

  const renderTopLink = (item: NavItem) => {
    const isRouteMatch =
      (item.hash === '#work' && isWorkRoute) ||
      (item.hash === '#certifications' && isCertificationsRoute);
    const isActive = isHome ? activeHash === item.hash : isRouteMatch;
    const linkClass = `group relative inline-flex min-h-[44px] items-center px-1.5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
      isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink'
    }`;

    const inner = (
      <>
        <span>{item.label}</span>
        <span
          aria-hidden="true"
          className={`absolute bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent transition-transform duration-200 ${
            isActive ? 'scale-100' : 'scale-0 group-hover:scale-100'
          }`}
        />
      </>
    );

    const handleClick = () => {
      if (isHome) setActiveHash(item.hash);
    };

    const useLocalAnchor = isHome || item.hash === '#contact';

    return (
      <Magnetic key={item.hash} strength={0.22}>
        {useLocalAnchor ? (
          <a href={item.hash} onClick={handleClick} className={linkClass}>
            {inner}
          </a>
        ) : (
          <TransitionLink
            to={`/${item.hash}`}
            transitionLabel={t.nav.home}
            aria-current={isRouteMatch ? 'page' : undefined}
            onClick={handleClick}
            className={linkClass}
          >
            {inner}
          </TransitionLink>
        )}
      </Magnetic>
    );
  };

  const renderDrawerLink = (item: NavItem & { isHomeRoute?: boolean }) => {
    const isRouteMatch =
      !item.isHomeRoute &&
      ((item.hash === '#work' && isWorkRoute) ||
        (item.hash === '#certifications' && isCertificationsRoute));
    const isActive = item.isHomeRoute
      ? isHome && activeHash === '#top'
      : isHome
        ? activeHash === item.hash
        : isRouteMatch;

    const linkClass =
      'group relative flex min-h-[58px] items-center gap-4 py-2 font-display text-[36px] font-medium leading-[1.12] tracking-[-0.03em] text-on-dark transition-all duration-200 hover:translate-x-2 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-dark sm:text-[44px]';

    const inner = (
      <>
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full transition-all duration-200 ${
            isActive
              ? 'scale-100 bg-accent-light'
              : 'scale-0 bg-on-dark group-hover:scale-100 group-hover:bg-accent-light'
          }`}
        />
        <span>{item.label}</span>
      </>
    );

    const handleClick = () => {
      if (isHome && !item.isHomeRoute) setActiveHash(item.hash);
      setIsOpen(false);
    };

    if (item.isHomeRoute) {
      return isHome ? (
        <a key="home" href="#top" data-drawer-link onClick={handleClick} className={linkClass}>
          {inner}
        </a>
      ) : (
        <TransitionLink
          key="home"
          to="/"
          transitionLabel={t.nav.home}
          data-drawer-link
          onClick={handleClick}
          className={linkClass}
        >
          {inner}
        </TransitionLink>
      );
    }

    const useLocalAnchor = isHome || item.hash === '#contact';

    return useLocalAnchor ? (
      <a key={item.hash} href={item.hash} data-drawer-link onClick={handleClick} className={linkClass}>
        {inner}
      </a>
    ) : (
      <TransitionLink
        key={item.hash}
        to={`/${item.hash}`}
        transitionLabel={item.label}
        aria-current={isRouteMatch ? 'page' : undefined}
        data-drawer-link
        onClick={handleClick}
        className={linkClass}
      >
        {inner}
      </TransitionLink>
    );
  };

  const renderLocaleSwitch = (tone: 'light' | 'dark') => {
    const activeCls =
      tone === 'dark' ? 'font-medium text-on-dark' : 'font-medium text-ink';
    const inactiveCls =
      tone === 'dark'
        ? 'text-on-dark-muted hover:text-on-dark'
        : 'text-ink-muted hover:text-ink';
    const focusCls =
      tone === 'dark'
        ? 'focus-visible:outline-on-dark'
        : 'focus-visible:outline-ink';
    const sepCls = tone === 'dark' ? 'text-border-dark' : 'text-border-strong/70';

    return (
      <div
        role="group"
        aria-label={t.nav.languageGroupLabel}
        className="inline-flex items-center gap-0.5 font-mono text-[12px]"
      >
        <button
          type="button"
          lang="en"
          aria-pressed={locale === 'en'}
          aria-label="English"
          onClick={() => setLocale('en')}
          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[3px] px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-[36px] md:min-w-[32px] ${focusCls} ${
            locale === 'en' ? activeCls : inactiveCls
          }`}
        >
          EN
        </button>
        <span aria-hidden="true" className={`select-none ${sepCls}`}>
          /
        </span>
        <button
          type="button"
          lang="id"
          aria-pressed={locale === 'id'}
          aria-label="Bahasa Indonesia"
          onClick={() => setLocale('id')}
          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[3px] px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-[36px] md:min-w-[32px] ${focusCls} ${
            locale === 'id' ? activeCls : inactiveCls
          }`}
        >
          ID
        </button>
      </div>
    );
  };

  const orbVisible = showFloatingOrb || isOpen;

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      {/* Non-sticky Studio Hero Header (sits transparently over full-bleed Hero on home and scrolls away naturally) */}
      <header
        className={`z-40 w-full ${
          isHome ? 'absolute inset-x-0 top-0 bg-transparent' : 'relative bg-canvas'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-[72px] w-full max-w-[1380px] items-center justify-between px-5 sm:px-8 md:h-24 lg:px-12"
        >
          <Magnetic strength={0.14}>
            <TransitionLink
              to="/"
              transitionLabel={t.nav.home}
              className="group inline-flex min-h-[44px] items-center gap-2 text-[14.5px] font-medium tracking-[-0.02em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <span
                aria-hidden="true"
                className="inline-block font-mono text-[13px] text-ink-muted transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-safe:group-hover:rotate-[360deg] group-hover:text-accent"
              >
                &copy;
              </span>
              <span className="relative inline-flex h-[1.35em] overflow-hidden">
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-safe:group-hover:-translate-y-full">
                  Code by Jovanka
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-full block whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-safe:group-hover:-translate-y-full"
                >
                  {brandName}
                </span>
              </span>
            </TransitionLink>
          </Magnetic>

          <div className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => renderTopLink(item))}
            <span aria-hidden="true" className="h-3.5 w-px bg-border-strong/50" />
            {renderLocaleSwitch('light')}
            <Magnetic strength={0.18}>
              <a
                href={profileData.identity.cvPath}
                download
                className="inline-flex min-h-[40px] items-center rounded-[4px] border border-border-strong px-3.5 font-mono text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {t.nav.resumePdf}
              </a>
            </Magnetic>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {renderLocaleSwitch('light')}
            <button
              ref={mobileTriggerRef}
              type="button"
              aria-expanded={isOpen}
              aria-controls="studio-nav-drawer"
              aria-label={isOpen ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 text-[14px] font-medium text-ink transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{t.nav.menu}</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Floating Navigation: Thumb-zone Bottom Pill on mobile, Floating Magnetic Menu Orb on desktop */}
      <div
        data-testid="floating-menu-orb-wrap"
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[60] -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-auto md:left-auto md:right-8 md:top-7 md:translate-x-0 ${
          orbVisible
            ? 'scale-100 opacity-100'
            : 'pointer-events-none scale-0 opacity-0'
        }`}
      >
        <div className="flex items-center gap-1 rounded-full border border-border-dark bg-obsidian/95 p-1.5 shadow-[0_14px_36px_rgba(17,18,20,0.32)] md:block md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {!isOpen ? (
            <div className="flex items-center gap-0.5 pl-1 md:hidden">
              {navItems.slice(0, 2).map((item) => {
                const isActive = isHome && activeHash === item.hash;
                const pillLinkClass = `inline-flex min-h-[44px] items-center rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark ${
                  isActive
                    ? 'bg-obsidian-surface text-on-dark'
                    : 'text-on-dark-muted hover:text-on-dark'
                }`;
                const useLocalAnchor = isHome || item.hash === '#contact';
                return useLocalAnchor ? (
                  <a
                    key={`pill-${item.hash}`}
                    href={item.hash}
                    tabIndex={orbVisible ? 0 : -1}
                    onClick={() => {
                      if (isHome) setActiveHash(item.hash);
                    }}
                    className={pillLinkClass}
                  >
                    {item.label}
                  </a>
                ) : (
                  <TransitionLink
                    key={`pill-${item.hash}`}
                    to={`/${item.hash}`}
                    transitionLabel={item.label}
                    tabIndex={orbVisible ? 0 : -1}
                    className={pillLinkClass}
                  >
                    {item.label}
                  </TransitionLink>
                );
              })}
            </div>
          ) : null}

          <Magnetic strength={0.3}>
            <button
              ref={orbButtonRef}
              type="button"
              tabIndex={orbVisible ? 0 : -1}
              aria-expanded={isOpen}
              aria-controls="studio-nav-drawer"
              aria-label={isOpen ? t.nav.closeFloatingMenu : t.nav.openFloatingMenu}
              onClick={() => setIsOpen((prev) => !prev)}
              className={`group relative flex h-[44px] items-center justify-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-[64px] md:w-[64px] md:gap-0 md:border md:px-0 md:shadow-[0_14px_36px_rgba(17,18,20,0.24)] ${
                isOpen
                  ? 'bg-accent text-white md:border-accent'
                  : 'bg-obsidian-surface text-on-dark hover:bg-accent hover:text-white md:border-border-dark md:bg-obsidian md:hover:border-accent'
              }`}
            >
              <span className="relative flex h-4 w-4 flex-col items-center justify-center md:w-5">
                <span
                  aria-hidden="true"
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] md:w-5 ${
                    isOpen ? 'translate-y-[0.75px] rotate-45' : '-translate-y-[3px] md:-translate-y-[3.5px]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] md:w-5 ${
                    isOpen ? '-translate-y-[0.75px] -rotate-45' : 'translate-y-[3px] md:translate-y-[3.5px]'
                  }`}
                />
              </span>
              <span className="md:hidden">
                {isOpen ? t.certifications.closeButton : t.nav.menu}
              </span>
            </button>
          </Magnetic>
        </div>
      </div>

      {/* Curved Obsidian Side Drawer */}
      {isOpen ? (
        <div className="fixed inset-0 z-[55] flex justify-end">
          <div
            ref={drawerBackdropRef}
            aria-hidden="true"
            onClick={closeDrawer}
            className="fixed inset-0 bg-obsidian/45"
          />

          <div
            ref={drawerPanelRef}
            id="studio-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Studio navigation"
            className="relative z-10 flex h-full w-full flex-col justify-between bg-obsidian px-6 pb-24 pt-7 text-on-dark sm:w-[460px] sm:px-14 md:pb-12 md:pt-12"
          >
            {/* Dynamic Curved SVG Left Edge (morphs curved -> straight on slide-in) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 800"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -left-[99px] top-0 hidden h-full w-[100px] fill-obsidian sm:block"
            >
              <path ref={drawerCurveRef} d="M100 0 L100 800 Q100 400 100 0 Z" />
            </svg>

            <div>
              <div className="flex items-center justify-between border-b border-border-dark pb-5 md:pr-20">
                <span className="font-mono text-[11px] tracking-[0.08em] text-on-dark-muted">
                  {t.nav.navigationEyebrow}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDrawer}
                  className="sr-only focus:not-sr-only focus:rounded-[4px] focus:border focus:border-on-dark focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:text-on-dark"
                >
                  {t.nav.closeMenu}
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-1">
                {renderDrawerLink({ label: t.nav.home, hash: '#top', isHomeRoute: true })}
                {navItems.map((item) => renderDrawerLink(item))}
              </div>
            </div>

            <div className="space-y-5 border-t border-border-dark pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.08em] text-on-dark-muted">
                  {locale === 'id' ? 'BAHASA' : 'LANGUAGE'}
                </span>
                {renderLocaleSwitch('dark')}
              </div>

              <a
                href={profileData.identity.cvPath}
                download
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-on-dark px-6 text-[13.5px] font-medium text-ink transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
              >
                {t.nav.downloadResume}
              </a>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-on-dark-muted">
                <a
                  href={`mailto:${profileData.contact.email}`}
                  className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-on-dark hover:underline"
                >
                  {profileData.contact.email}
                </a>
                <a
                  href={profileData.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end underline-offset-4 hover:text-on-dark hover:underline"
                >
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

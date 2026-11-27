import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface NavbarProps {
  hasCertifications: boolean;
  brandName?: string;
}

interface NavItem {
  label: string;
  hash: string;
}

const BASE_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Beranda', hash: '#beranda' },
  { label: 'Karya Pilihan', hash: '#karya' },
  { label: 'Proses AI', hash: '#proses' },
  { label: 'Profil', hash: '#profil' },
];

export function Navbar({ hasCertifications, brandName = 'JOVANKA S.D.' }: NavbarProps) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#beranda');
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const isHome = location.pathname === '/';

  const navItems: NavItem[] = hasCertifications
    ? [...BASE_NAV_ITEMS, { label: 'Sertifikasi', hash: '#sertifikasi' }]
    : [...BASE_NAV_ITEMS];

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isHome) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const sectionIds = ['beranda', 'karya', 'proses', 'profil', 'sertifikasi', 'kontak'];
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
        const nextHash = `#${visible.target.id}`;
        setActiveHash(nextHash);
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.15, 0.4, 0.7] },
    );

    for (const el of observed) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isHome]);

  const closeMenu = () => setIsOpen(false);

  const renderHashAnchor = (hash: string, label: string, className: string, onClick?: () => void) =>
    isHome ? (
      <a key={hash} href={hash} onClick={onClick} className={className}>
        {label}
      </a>
    ) : (
      <Link key={hash} to={`/${hash}`} onClick={onClick} className={className}>
        {label}
      </Link>
    );

  const renderNavLink = (item: NavItem, mobile = false) => {
    const isActive = isHome && activeHash === item.hash;
    const baseClass = mobile
      ? `flex min-h-[44px] items-center rounded-xl px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          isActive ? 'bg-surface-muted font-semibold text-ink' : 'font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink'
        }`
      : `inline-flex min-h-[40px] items-center rounded-full px-3 lg:px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          isActive
            ? 'bg-ink font-semibold text-white'
            : 'font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink'
        }`;

    return renderHashAnchor(item.hash, item.label, baseClass, () => {
      if (isHome) setActiveHash(item.hash);
      if (mobile) closeMenu();
    });
  };

  const contactClass =
    'inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/20 bg-ink px-5 text-[13px] font-semibold text-white shadow-[0_8px_24px_rgba(9,9,11,0.16)] transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-[1296px] px-4 pt-3.5 sm:px-8 md:pt-5 lg:px-12">
      <nav aria-label="Navigasi utama" className="flex items-center justify-between gap-2 lg:gap-4">
        <Link
          to="/"
          className="pointer-events-auto inline-flex min-h-[44px] items-center rounded-full border border-zinc-300/90 bg-white/92 px-4 text-xs font-bold tracking-[0.08em] text-ink shadow-[0_8px_24px_rgba(9,9,11,0.08)] backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-sm"
        >
          {brandName}
        </Link>

        <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-zinc-300/90 bg-white/92 p-1 shadow-[0_8px_24px_rgba(9,9,11,0.08)] backdrop-blur-md md:flex">
          {navItems.map((item) => renderNavLink(item))}
        </div>

        <div className="pointer-events-auto hidden md:block">
          {renderHashAnchor('#kontak', 'Hubungi', contactClass)}
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={() => setIsOpen((prev) => !prev)}
          className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-zinc-300/90 bg-white/95 px-4 text-xs font-semibold text-ink shadow-[0_8px_24px_rgba(9,9,11,0.08)] backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
        >
          <span>Menu</span>
          {isOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </nav>

      {isOpen && (
        <div
          id="mobile-nav-menu"
          className="pointer-events-auto mt-2.5 rounded-2xl border border-line-light bg-white/96 p-3 shadow-xl backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => renderNavLink(item, true))}
            {renderHashAnchor(
              '#kontak',
              'Hubungi',
              'mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
              closeMenu,
            )}
          </div>
        </div>
      )}
    </header>
  );
}

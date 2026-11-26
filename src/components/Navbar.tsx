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

  const closeMenu = () => setIsOpen(false);

  const renderNavLink = (item: NavItem, index: number, mobile = false) => {
    const baseClass = mobile
      ? 'flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt'
      : `inline-flex min-h-[44px] items-center rounded-full px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
          index === 0
            ? 'font-semibold text-ink'
            : 'font-medium text-ink-secondary hover:text-ink'
        }`;

    if (isHome) {
      return (
        <a
          key={item.hash}
          href={item.hash}
          onClick={mobile ? closeMenu : undefined}
          className={baseClass}
        >
          {item.label}
        </a>
      );
    }

    return (
      <Link
        key={item.hash}
        to={`/${item.hash}`}
        onClick={mobile ? closeMenu : undefined}
        className={baseClass}
      >
        {item.label}
      </Link>
    );
  };

  const contactClass =
    'inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt';

  return (
    <header className="relative z-30 mx-auto w-full max-w-[1296px] px-5 pt-5 sm:px-8 md:pt-7 lg:px-12">
      <nav aria-label="Navigasi utama" className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center text-sm font-bold tracking-[0.08em] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
        >
          {brandName}
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-line-light bg-white/95 px-2.5 py-1 backdrop-blur-sm md:flex">
          {navItems.map((item, index) => renderNavLink(item, index))}
        </div>

        <div className="hidden md:block">
          {isHome ? (
            <a href="#kontak" className={contactClass}>
              Hubungi
            </a>
          ) : (
            <Link to="/#kontak" className={contactClass}>
              Hubungi
            </Link>
          )}
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-line-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:hidden"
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
          className="mt-3 rounded-2xl border border-line-light bg-white p-3 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item, index) => renderNavLink(item, index, true))}
            {isHome ? (
              <a
                href="#kontak"
                onClick={closeMenu}
                className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Hubungi
              </a>
            ) : (
              <Link
                to="/#kontak"
                onClick={closeMenu}
                className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Hubungi
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

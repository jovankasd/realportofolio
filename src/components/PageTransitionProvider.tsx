import gsap from 'gsap';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const INTRO_GREETINGS = ['Hello', 'Halo', 'Bonjour', 'こんにちは', 'Jovanka S.D.'] as const;
const INTRO_SEEN_STORAGE_KEY = 'jovanka_portfolio_intro_seen_v1';

function hasSeenIntroThisSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeenThisSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

interface PageTransitionContextValue {
  navigateWithTransition: (to: string, label?: string) => void;
  isTransitioning: boolean;
  hasProvider: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithTransition: () => {},
  isTransitioning: false,
  hasProvider: false,
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

function shouldAnimateTransitions(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false;
  }
  return true;
}

function inferRouteLabel(to: string): string {
  if (to === '/' || to.startsWith('/#')) return 'Home';
  if (to === '/work' || to === '/proyek') return 'All Work';
  if (to.startsWith('/work/') || to.startsWith('/proyek/')) return 'Case Study';
  if (to === '/certifications' || to === '/sertifikat') return 'Certifications';
  return 'Jovanka S.D.';
}

export interface PageTransitionProviderProps {
  children: ReactNode;
}

export function PageTransitionProvider({ children }: PageTransitionProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isKelolaRoute = location.pathname.startsWith('/kelola');
  const [introActive, setIntroActive] = useState<boolean>(
    () => !isKelolaRoute && shouldAnimateTransitions() && !hasSeenIntroThisSession(),
  );
  const [greetingIndex, setGreetingIndex] = useState(0);

  const [routeLabel, setRouteLabel] = useState<string>('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const introCurtainRef = useRef<HTMLDivElement>(null);
  const introCurvePathRef = useRef<SVGPathElement>(null);
  const introTextRef = useRef<HTMLDivElement>(null);

  const routeCurtainRef = useRef<HTMLDivElement>(null);
  const routeTopCurveRef = useRef<SVGPathElement>(null);
  const routeBottomCurveRef = useRef<SVGPathElement>(null);
  const routeTextRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  // Initial Curved Obsidian Preloader Curtain (once per full page load on public routes)
  useEffect(() => {
    if (!introActive) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const isMobileViewport =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 767px)').matches;

    let cancelled = false;
    const timeouts: number[] = [];
    const delays = isMobileViewport ? [140, 95, 90, 90, 150] : [210, 145, 135, 135, 220];
    const liftDuration = isMobileViewport ? 0.56 : 0.78;
    let elapsed = 0;

    INTRO_GREETINGS.forEach((_, idx) => {
      if (idx === 0) return;
      elapsed += delays[idx - 1] ?? 120;
      const tid = window.setTimeout(() => {
        if (!cancelled) setGreetingIndex(idx);
      }, elapsed);
      timeouts.push(tid);
    });

    const liftStartMs = elapsed + (delays[INTRO_GREETINGS.length - 1] ?? 180);

    let ctx: gsap.Context | null = null;
    const liftTid = window.setTimeout(() => {
      if (cancelled || !introCurtainRef.current) return;

      document.body.style.overflow = prevOverflow;
      markIntroSeenThisSession();

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            if (!cancelled) {
              setIntroActive(false);
            }
          },
        });

        if (introTextRef.current) {
          tl.to(
            introTextRef.current,
            {
              y: -26,
              opacity: 0,
              duration: isMobileViewport ? 0.24 : 0.34,
              ease: 'power2.in',
            },
            0,
          );
        }

        tl.to(
          introCurtainRef.current,
          {
            yPercent: -105,
            duration: liftDuration,
            ease: 'power4.inOut',
          },
          0.08,
        );

        if (introCurvePathRef.current) {
          tl.to(
            introCurvePathRef.current,
            {
              attr: { d: 'M0 0 L1440 0 L1440 0 Q720 0 0 0 Z' },
              duration: liftDuration,
              ease: 'power4.inOut',
            },
            0.08,
          );
        }
      }, introCurtainRef);
    }, liftStartMs);
    timeouts.push(liftTid);

    return () => {
      cancelled = true;
      for (const tid of timeouts) window.clearTimeout(tid);
      document.body.style.overflow = prevOverflow;
      ctx?.revert();
    };
  }, [introActive]);

  const navigateWithTransition = useCallback(
    (to: string, label?: string) => {
      const targetUrl = to || '/';
      const currentFull = `${location.pathname}${location.hash}`;

      if (targetUrl === currentFull) return;

      // In-page hash navigation on home uses smooth scroll without curtain
      if (targetUrl.startsWith('#') || (location.pathname === '/' && targetUrl.startsWith('/#'))) {
        const hashId = targetUrl.replace(/^\/?#/, '');
        const el = document.getElementById(hashId);
        if (el) {
          el.scrollIntoView({ behavior: shouldAnimateTransitions() ? 'smooth' : 'auto' });
          window.history.replaceState(null, '', `/#${hashId}`);
          return;
        }
      }

      if (!shouldAnimateTransitions() || targetUrl.startsWith('/kelola') || busyRef.current) {
        navigate(targetUrl);
        return;
      }

      const curtain = routeCurtainRef.current;
      if (!curtain) {
        navigate(targetUrl);
        return;
      }

      busyRef.current = true;
      setIsTransitioning(true);
      setRouteLabel(label ?? inferRouteLabel(targetUrl));

      const topCurve = routeTopCurveRef.current;
      const bottomCurve = routeBottomCurveRef.current;
      const textNode = routeTextRef.current;

      gsap.killTweensOf([curtain, topCurve, bottomCurve, textNode].filter(Boolean));

      gsap.set(curtain, {
        display: 'flex',
        yPercent: 108,
      });

      if (topCurve) {
        gsap.set(topCurve, { attr: { d: 'M0 120 Q720 0 1440 120 L1440 120 L0 120 Z' } });
      }
      if (bottomCurve) {
        gsap.set(bottomCurve, { attr: { d: 'M0 0 L1440 0 L1440 0 Q720 120 0 0 Z' } });
      }
      if (textNode) {
        gsap.set(textNode, { opacity: 0, y: 16 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtain, { display: 'none' });
          busyRef.current = false;
          setIsTransitioning(false);
        },
      });

      // Sweep curtain upward from bottom to cover screen
      tl.to(curtain, {
        yPercent: 0,
        duration: 0.42,
        ease: 'power4.inOut',
      });

      if (topCurve) {
        tl.to(
          topCurve,
          {
            attr: { d: 'M0 120 Q720 120 1440 120 L1440 120 L0 120 Z' },
            duration: 0.42,
            ease: 'power4.inOut',
          },
          0,
        );
      }

      if (textNode) {
        tl.to(
          textNode,
          {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: 'power3.out',
          },
          0.16,
        );
      }

      // Swap route invisibly while screen is covered
      tl.add(() => {
        navigate(targetUrl);
      });

      // Short visual breath then lift curtain upward with bottom curve flattening
      if (textNode) {
        tl.to(
          textNode,
          {
            opacity: 0,
            y: -18,
            duration: 0.22,
            ease: 'power2.in',
          },
          '+=0.14',
        );
      }

      tl.to(
        curtain,
        {
          yPercent: -108,
          duration: 0.48,
          ease: 'power4.inOut',
        },
        '-=0.12',
      );

      if (bottomCurve) {
        tl.to(
          bottomCurve,
          {
            attr: { d: 'M0 0 L1440 0 L1440 0 Q720 0 0 0 Z' },
            duration: 0.48,
            ease: 'power4.inOut',
          },
          '<',
        );
      }
    },
    [location.hash, location.pathname, navigate],
  );

  const contextValue = useMemo(
    () => ({ navigateWithTransition, isTransitioning, hasProvider: true }),
    [navigateWithTransition, isTransitioning],
  );

  return (
    <PageTransitionContext.Provider value={contextValue}>
      {children}

      {/* Initial Studio Intro Preloader Curtain */}
      {introActive ? (
        <div
          ref={introCurtainRef}
          data-testid="studio-preloader"
          aria-hidden="true"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-obsidian text-on-dark select-none"
        >
          <div ref={introTextRef} className="flex items-center gap-3.5 px-6">
            <span className="h-2.5 w-2.5 rounded-full bg-accent-light" />
            <p className="font-display text-[clamp(2rem,4.8vw,3.75rem)] font-medium tracking-[-0.03em] text-on-dark">
              {INTRO_GREETINGS[greetingIndex]}
            </p>
          </div>

          <span className="absolute bottom-8 right-8 font-mono text-[11px] tracking-[0.06em] text-on-dark-muted">
            Portfolio · 2026
          </span>

          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-[119px] left-0 h-[120px] w-full fill-obsidian"
          >
            <path
              ref={introCurvePathRef}
              d="M0 0 L1440 0 L1440 0 Q720 120 0 0 Z"
            />
          </svg>
        </div>
      ) : null}

      {/* Route Transition Curtain (Hidden at rest) */}
      <div
        ref={routeCurtainRef}
        data-testid="route-transition-curtain"
        aria-hidden="true"
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[75] flex-col items-center justify-center bg-obsidian text-on-dark select-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -top-[119px] left-0 h-[120px] w-full fill-obsidian"
        >
          <path
            ref={routeTopCurveRef}
            d="M0 120 Q720 0 1440 120 L1440 120 L0 120 Z"
          />
        </svg>

        <div ref={routeTextRef} className="flex items-center gap-3.5 px-6 text-center">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent-light" />
          <p className="font-display text-[clamp(1.75rem,4vw,3.25rem)] font-medium tracking-[-0.03em] text-on-dark">
            {routeLabel}
          </p>
        </div>

        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-[119px] left-0 h-[120px] w-full fill-obsidian"
        >
          <path
            ref={routeBottomCurveRef}
            d="M0 0 L1440 0 L1440 0 Q720 120 0 0 Z"
          />
        </svg>
      </div>
    </PageTransitionContext.Provider>
  );
}

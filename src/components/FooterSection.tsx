import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProfileData } from '../schemas/content';

export interface FooterSectionProps {
  profile: ProfileData;
}

type CopyState = 'idle' | 'copied' | 'error';

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Clipboard API is blocked by browser permissions.
    }
  }

  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

export function FooterSection({ profile }: FooterSectionProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const copied = await copyTextWithFallback(profile.contact.email);
    if (!mountedRef.current) return;
    setCopyState(copied ? 'copied' : 'error');

    timerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setCopyState('idle');
      timerRef.current = null;
    }, 2500);
  };

  return (
    <footer
      id="kontak"
      aria-label="Kontak dan unduh CV"
      className="scroll-mt-0 bg-carbon-stage px-5 pb-10 pt-20 text-white sm:px-8 lg:px-12 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <div className="grid grid-cols-1 gap-8 border-b border-line-dark pb-10 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[32px] font-bold uppercase leading-[1.04] tracking-[-0.02em] text-white sm:text-[46px] lg:text-[52px]">
              Mari Berdiskusi &amp; Demo
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">
              Siap mempresentasikan keempat proyek secara langsung dan mendiskusikan kolaborasi
              rekayasa web berbasis AI.
            </p>
            <div className="mt-5 lg:mt-6">
              <a
                href={profile.identity.cvPath}
                download
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh CV Baru (PDF)</span>
              </a>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-4 lg:space-y-2.5">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-zinc-400">
              KONTAK PUBLIK AMAN PRIVASI
            </p>
            <ul className="space-y-1.5 text-sm text-zinc-200 lg:space-y-2">
              <li>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="inline-flex min-h-[44px] items-center gap-2.5 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                    <span className="break-all sm:break-normal">{profile.contact.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      copyState === 'copied'
                        ? 'border-white bg-white text-ink'
                        : 'border-zinc-500 bg-zinc-900/80 text-zinc-100 hover:border-white hover:bg-zinc-800'
                    }`}
                  >
                    {copyState === 'copied' ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copyState === 'copied'
                        ? 'Email tersalin'
                        : copyState === 'error'
                          ? 'Salin manual'
                          : 'Salin Email'}
                    </span>
                  </button>
                  <span role="status" aria-live="polite" className="sr-only">
                    {copyState === 'copied'
                      ? 'Email tersalin ke papan klip.'
                      : copyState === 'error'
                        ? 'Gagal menyalin otomatis. Salin email secara manual dari tautan di samping.'
                        : ''}
                  </span>
                </div>
              </li>
              <li>
                <a
                  href={profile.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2.5 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                  <span>{profile.contact.githubHandle}</span>
                </a>
              </li>
              <li className="pt-1 font-mono text-xs text-zinc-300">
                {profile.contact.phoneDisplay} ({profile.contact.phoneNote})
              </li>
              <li className="text-xs text-zinc-400">{profile.contact.location}</li>
            </ul>
          </div>

          <div className="flex flex-col lg:col-span-3 lg:items-end">
            <p className="font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-white/90 sm:text-[72px]">
              {profile.identity.monogram}
            </p>
            <p className="mt-2 font-mono text-[11px] text-zinc-400 lg:text-right">
              Arsitektur Statis · Auto-Rebuild CV PDF
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-2 font-mono text-[11px] text-zinc-400 sm:mt-6 sm:flex-row sm:items-center">
          <p>&copy; 2026 {profile.identity.fullName} · Portofolio 3D &amp; Orkestrasi AI</p>
          <p>{profile.contact.location}</p>
        </div>
      </div>
    </footer>
  );
}

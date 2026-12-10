import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import type { ProfileData } from '../schemas/content';
import { Magnetic } from './Magnetic';

export interface FooterSectionProps {
  profile: ProfileData;
}

type CopyState = 'idle' | 'copied' | 'error';

function formatLocalTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return 'UTC+7';
  }
}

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
  const { t } = useLocale();
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [localTime, setLocalTime] = useState<string>(() =>
    formatLocalTime(profile.contact.timezone),
  );
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const clockInterval = window.setInterval(() => {
      setLocalTime(formatLocalTime(profile.contact.timezone));
    }, 30_000);

    return () => {
      mountedRef.current = false;
      window.clearInterval(clockInterval);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [profile.contact.timezone]);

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
      id="contact"
      aria-label="Contact and resume"
      className="flex flex-col bg-obsidian px-5 pb-28 pt-14 text-on-dark sm:px-8 sm:pt-20 md:pb-12 lg:min-h-[100dvh] lg:px-12 lg:pb-12 lg:pt-28"
    >
      <div className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between gap-10 lg:gap-14">
        {/* Top Editorial Callout */}
        <div className="flex flex-col justify-between gap-8 border-b border-border-dark pb-10 pt-2 lg:my-auto lg:flex-row lg:items-end lg:gap-10 lg:pb-16 lg:pt-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border-dark bg-obsidian-surface sm:h-14 sm:w-14">
                <img
                  src={profile.identity.portraitPath}
                  alt=""
                  aria-hidden="true"
                  width={56}
                  height={56}
                  loading="lazy"
                  className="h-full w-full object-cover object-top grayscale contrast-[1.08]"
                />
              </div>
              <p className="font-mono text-[11.5px] text-on-dark-muted sm:text-[12px]">
                {t.footer.availability}
              </p>
            </div>

            <h2 className="mt-5 font-display text-[clamp(2.2rem,8vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.04em] text-on-dark lg:mt-6">
              {t.footer.headline}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
            <Magnetic strength={0.2}>
              <a
                href={`mailto:${profile.contact.email}`}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-on-dark px-7 text-[14px] font-medium text-ink transition-colors duration-200 hover:bg-accent hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
              >
                {t.footer.emailCta}
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={handleCopyEmail}
              className={`inline-flex min-h-[52px] items-center justify-center rounded-full border px-6 text-[13.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark ${
                copyState === 'copied'
                  ? 'border-accent-light bg-accent text-white'
                  : 'border-border-dark bg-obsidian-surface text-on-dark hover:border-on-dark'
              }`}
            >
              {copyState === 'copied'
                ? t.footer.emailCopied
                : copyState === 'error'
                  ? t.footer.copyFailed
                  : t.footer.copyEmail}
            </button>

            <span role="status" aria-live="polite" className="sr-only">
              {copyState === 'copied'
                ? t.footer.emailCopiedStatus
                : copyState === 'error'
                  ? t.footer.copyFailedStatus
                  : ''}
            </span>
          </div>
        </div>

        {/* Bottom Utility Metadata & Copyright Block */}
        <div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] text-on-dark-muted">{t.footer.directContact}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-[14.5px] text-on-dark lg:mt-2.5 lg:gap-y-2">
              <a
                href={`mailto:${profile.contact.email}`}
                className="inline-flex min-h-[44px] items-center break-all underline-offset-4 hover:text-accent-light hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark sm:break-normal"
              >
                {profile.contact.email}
              </a>
              <a
                href={profile.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-accent-light hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
              >
                {profile.contact.githubHandle}
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] text-on-dark-muted">{t.footer.resumeLabel}</p>
            <div className="mt-2 lg:mt-2.5">
              <a
                href={profile.identity.cvPath}
                download
                className="inline-flex min-h-[44px] items-center text-[14.5px] text-on-dark underline decoration-border-dark underline-offset-[6px] transition-colors hover:text-accent-light hover:decoration-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-dark"
              >
                {t.footer.downloadCv}
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="font-mono text-[11px] text-on-dark-muted">{t.footer.localTime}</p>
            <p className="mt-2 inline-flex min-h-[44px] items-center font-mono text-[13.5px] text-on-dark tabular-nums lg:mt-2.5">
              {localTime} WIB · {profile.contact.location}
            </p>
          </div>
        </div>

          <div className="mt-8 flex flex-col justify-between gap-2 border-t border-border-dark pt-5 font-mono text-[11.5px] text-on-dark-muted sm:flex-row sm:items-center lg:mt-10 lg:pt-6">
            <p>&copy; 2026 {profile.identity.fullName}</p>
            <p>{profile.identity.roleTag}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

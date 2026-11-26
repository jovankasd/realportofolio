import { Download, Mail } from 'lucide-react';
import type { ProfileData } from '../schemas/content';

export interface FooterSectionProps {
  profile: ProfileData;
}

export function FooterSection({ profile }: FooterSectionProps) {
  return (
    <footer
      id="kontak"
      aria-label="Kontak dan unduh CV"
      className="bg-carbon-stage px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1296px]">
        <div className="grid grid-cols-1 gap-10 border-b border-line-dark pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-[40px] font-bold uppercase leading-[1.02] tracking-[-0.02em] text-white sm:text-[52px]">
              Mari Berdiskusi &amp; Demo
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">
              Siap mempresentasikan keempat proyek secara langsung dan mendiskusikan kolaborasi
              rekayasa web berbasis AI.
            </p>
            <div className="mt-6">
              <a
                href={profile.identity.cvPath}
                download
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 text-xs font-bold text-ink transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh CV Baru (PDF)</span>
              </a>
            </div>
          </div>

          <div className="space-y-2.5 lg:col-span-4">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-cobalt-light">
              KONTAK PUBLIK AMAN PRIVASI
            </p>
            <ul className="space-y-2 text-sm text-zinc-200">
              <li>
                <a
                  href={`mailto:${profile.contact.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
                >
                  <Mail className="h-4 w-4 shrink-0 text-cobalt-light" aria-hidden="true" />
                  <span>{profile.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt-light"
                >
                  {profile.contact.githubHandle}
                </a>
              </li>
              <li className="pt-1 font-mono text-xs text-zinc-300">
                {profile.contact.phoneDisplay} ({profile.contact.phoneNote})
              </li>
              <li className="text-xs text-zinc-300">{profile.contact.location}</li>
            </ul>
          </div>

          <div className="flex flex-col lg:col-span-3 lg:items-end">
            <p className="font-serif text-[72px] font-bold leading-none tracking-[-0.04em] text-white/90">
              {profile.identity.monogram}
            </p>
            <p className="mt-2 font-mono text-[11px] text-zinc-400">
              Arsitektur Statis Efisien · Auto-Rebuild CV PDF
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 font-mono text-[11px] text-zinc-400 sm:flex-row sm:items-center">
          <p>&copy; 2026 {profile.identity.fullName} · Portofolio 3D &amp; Orkestrasi AI</p>
          <p>{profile.contact.location}</p>
        </div>
      </div>
    </footer>
  );
}

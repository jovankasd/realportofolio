import { useState } from 'react';
import { ArchitectureFlowSvg } from '../components/ArchitectureFlowSvg';
import { FooterSection } from '../components/FooterSection';
import { Navbar } from '../components/Navbar';
import { ProjectVisualPreview } from '../components/ProjectVisualPreview';
import { TransitionLink } from '../components/TransitionLink';
import { useLocale } from '../i18n/LocaleProvider';
import { localizeProject } from '../i18n/translations';
import { type Project, profileData, projectsData } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

type VisibilityFilter = 'all' | 'public' | 'private';

export interface ProjectsArchivePageProps {
  projects?: Project[];
}

export function ProjectsArchivePage({ projects = projectsData }: ProjectsArchivePageProps) {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<VisibilityFilter>('all');

  const localizedProjects = projects.map((project) => localizeProject(project, locale));
  const filteredProjects = localizedProjects.filter((project) => {
    if (filter === 'public') return !project.isPrivate;
    if (filter === 'private') return project.isPrivate;
    return true;
  });

  const publicCount = projects.filter((project) => !project.isPrivate).length;
  const filterButtons: Array<{ key: VisibilityFilter; label: string }> = [
    { key: 'all', label: t.archive.filterAll(projects.length) },
    { key: 'public', label: t.archive.filterPublic(publicCount) },
    { key: 'private', label: t.archive.filterPrivate(projects.length - publicCount) },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar hasCertifications brandName={profileData.identity.fullName} />

      <main id="main-content" className="animate-page-enter pt-6 md:pt-8">
        <div className="mx-auto w-full max-w-[1380px] px-5 pb-12 sm:px-8 lg:px-12">
          <TransitionLink
            to="/#work"
            transitionLabel={t.nav.home}
            className="inline-flex min-h-[44px] items-center font-mono text-[12.5px] font-medium text-ink-secondary underline decoration-border underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {t.archive.backToHome}
          </TransitionLink>

          <div className="mt-8 border-b border-border pb-10">
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              Archive · github.com/jovankasd
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.4rem,5.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
              {t.archive.heading}
            </h1>
            <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.65] text-ink-secondary">
              {t.archive.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div
                role="group"
                aria-label={t.archive.filterAria}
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
                {t.archive.showingCount(filteredProjects.length, projects.length)}
              </p>
            </div>
          </div>

          <div className="py-12">
            {filteredProjects.length === 0 ? (
              <div className="rounded-[4px] border border-border bg-surface p-10 text-center">
                <p className="text-[15px] font-medium text-ink">{t.archive.emptyState}</p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-xs font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {t.archive.showAllButton}
                </button>
              </div>
            ) : (
              <div key={filter} className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
                {filteredProjects.map((project, index) => {
                  const isFeaturedLead = filteredProjects.length % 2 === 1 && index === 0;

                  if (isFeaturedLead) {
                    return (
                      <article
                        key={project.slug}
                        data-testid="featured-project-card"
                        className="grid grid-cols-1 gap-6 rounded-[4px] border border-border bg-surface p-5 sm:p-6 lg:col-span-2 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-8"
                      >
                        <div className="space-y-4 lg:col-span-6">
                          <ProjectVisualPreview project={project} size="compact" decorative />
                          <ArchitectureFlowSvg
                            nodes={project.architectureNodes}
                            variant="compact"
                            theme="light"
                          />
                        </div>

                        <div className="flex h-full flex-col justify-between lg:col-span-6">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-[11.5px] text-ink-muted tabular-nums">
                              <span>
                                {project.number} · {project.category}
                              </span>
                              <span className="text-ink">{project.demoNote}</span>
                            </div>

                            <h2 className="mt-5 font-display text-[26px] font-medium leading-[1.1] tracking-[-0.025em] text-ink lg:text-[32px]">
                              {project.title}
                            </h2>
                            <p className="mt-3 text-[14.5px] leading-[1.68] text-ink-secondary lg:text-[15.5px]">
                              {project.summary}
                            </p>

                            <p
                              aria-label={`Technologies used in ${project.title}`}
                              className="mt-4 font-mono text-[11.5px] leading-[1.65] text-ink-muted lg:text-[12px]"
                            >
                              {project.stack.join(' · ')}
                            </p>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5">
                            <TransitionLink
                              to={`/work/${project.slug}`}
                              transitionLabel={project.title}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              {t.archive.readCaseStudy}
                            </TransitionLink>
                            {!project.isPrivate &&
                            project.repoUrl &&
                            isSafeHttpsUrl(project.repoUrl) ? (
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-ink underline decoration-border-strong underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                              >
                                {t.archive.githubRepo}
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={project.slug}
                      className="flex flex-col justify-between rounded-[4px] border border-border bg-surface p-5 sm:p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-ink-muted tabular-nums">
                          <span>
                            {project.number} · {project.category}
                          </span>
                          <span className="text-ink">{project.demoNote}</span>
                        </div>

                        <div className="mt-4">
                          <ProjectVisualPreview project={project} size="compact" decorative />
                        </div>

                        <h2 className="mt-5 font-display text-[24px] font-medium leading-[1.12] tracking-[-0.025em] text-ink sm:text-[26px]">
                          {project.title}
                        </h2>
                        <p className="mt-2 text-[14.5px] leading-[1.65] text-ink-secondary">
                          {project.summary}
                        </p>

                        <div className="mt-5">
                          <ArchitectureFlowSvg
                            nodes={project.architectureNodes}
                            variant="compact"
                            theme="light"
                          />
                        </div>

                        <p
                          aria-label={`Technologies used in ${project.title}`}
                          className="mt-4 font-mono text-[11.5px] leading-[1.65] text-ink-muted"
                        >
                          {project.stack.join(' · ')}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5">
                        <TransitionLink
                          to={`/work/${project.slug}`}
                          transitionLabel={project.title}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-[13px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          {t.archive.readCaseStudy}
                        </TransitionLink>
                        {!project.isPrivate &&
                        project.repoUrl &&
                        isSafeHttpsUrl(project.repoUrl) ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-ink underline decoration-border-strong underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                          >
                            {t.archive.githubRepo}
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

      <FooterSection profile={profileData} />
    </div>
  );
}

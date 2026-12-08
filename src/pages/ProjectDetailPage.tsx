import { useParams } from 'react-router-dom';
import { ArchitectureFlowSvg } from '../components/ArchitectureFlowSvg';
import { FooterSection } from '../components/FooterSection';
import { Magnetic } from '../components/Magnetic';
import { Navbar } from '../components/Navbar';
import { ProjectVisualPreview } from '../components/ProjectVisualPreview';
import { TransitionLink } from '../components/TransitionLink';
import { certificationsData, profileData, projectsData } from '../schemas/content';
import { isSafeHttpsUrl } from '../services/githubCms';

const PROJECT_KEY_SPECS: Record<string, readonly { label: string; value: string }[]> = {
  'spk-bansos-jurangmangu-barat': [
    { label: 'Scoring precision', value: 'Decimal(0.0001) · Weights locked at 1.0000' },
    { label: 'Privacy boundary', value: 'Anonymized Gemini XAI payload + rule fallback' },
    { label: 'Official output', value: 'ReportLab PDF minutes & individual sheets' },
  ],
  'projek-auto-company': [
    { label: 'Concurrency guard', value: 'Atomic workshop parts lock via lockForUpdate' },
    { label: 'Public workflow', value: 'Login-free TD- & SRV- ticket tracking' },
    { label: 'Architecture docs', value: 'ADR-001 through ADR-008 + Pest test suite' },
  ],
  'asisten-rt-003': [
    { label: 'Runtime model', value: 'Offline-first PWA · zero recurring server fee' },
    { label: 'Resident intake', value: 'Self-fill WhatsApp hash payload (#wa= / #d=)' },
    { label: 'Document export', value: 'On-device official A4 PDF via jsPDF' },
  ],
  'sentiment-analysis-web': [
    { label: 'Model strategy', value: 'Lazy-loaded HuggingFace IndoBERT on PyTorch' },
    { label: 'Safety layer', value: 'Indonesian text cleaning + profanity fallback' },
    { label: 'Analytics view', value: '3-class Chart.js distribution + Wordcloud' },
  ],
};

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const projectIndex = projectsData.findIndex((item) => item.slug === slug);
  const project = projectIndex >= 0 ? projectsData[projectIndex] : null;

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-canvas text-ink">
        <div>
          <Navbar
            hasCertifications={certificationsData.length > 0}
            brandName={profileData.identity.fullName}
          />
          <main
            id="main-content"
            className="mx-auto max-w-2xl px-5 pb-24 pt-14 text-left sm:px-8"
          >
            <p className="font-mono text-xs text-ink-muted">404 · Route not found</p>
            <h1 className="mt-3 font-display text-[38px] font-medium leading-[1.08] tracking-[-0.03em] text-ink sm:text-[48px]">
              Project not found
            </h1>
            <p className="mt-4 text-[15px] leading-[1.65] text-ink-secondary">
              No case study matches the slug{' '}
              <code className="rounded-[3px] border border-border bg-surface px-2 py-0.5 font-mono text-xs text-ink">
                {slug ?? '(empty)'}
              </code>{' '}
              in the active project archive.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <TransitionLink
                to="/"
                transitionLabel="Home"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-ink px-6 text-[13.5px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Back to home
              </TransitionLink>
              <TransitionLink
                to="/work"
                transitionLabel="All Work"
                className="inline-flex min-h-[46px] items-center text-[13.5px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                View all projects
              </TransitionLink>
            </div>
          </main>
        </div>
        <FooterSection profile={profileData} />
      </div>
    );
  }

  const prevProject = projectsData[(projectIndex - 1 + projectsData.length) % projectsData.length];
  const nextProject = projectsData[(projectIndex + 1) % projectsData.length];
  const safeRepoUrl =
    !project.isPrivate && project.repoUrl && isSafeHttpsUrl(project.repoUrl)
      ? project.repoUrl
      : null;

  const keySpecs = PROJECT_KEY_SPECS[project.slug] ?? [
    { label: 'Role', value: project.roleHighlight },
    { label: 'Scope', value: project.subtitle },
    { label: 'Access', value: project.demoNote },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        hasCertifications={certificationsData.length > 0}
        brandName={profileData.identity.fullName}
      />

      <main id="main-content" className="animate-page-enter pt-4 md:pt-8">
        <div className="mx-auto w-full max-w-[1380px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-28">
          {/* Top Breadcrumb */}
          <div className="flex items-center justify-between gap-4">
            <TransitionLink
              to="/#work"
              transitionLabel="Home"
              className="inline-flex min-h-[44px] items-center font-mono text-[12px] font-medium text-ink-secondary underline decoration-border underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              &lt;- Back to selected work
            </TransitionLink>

            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              Case {project.number} / {String(projectsData.length).padStart(2, '0')}
            </span>
          </div>

          {/* Monumental Studio Case Study Header */}
          <header className="mt-10 lg:mt-16">
            <p className="font-mono text-[12px] font-medium text-ink-muted">
              {project.category}
            </p>

            <h1 className="mt-3 font-display text-[clamp(3rem,8.4vw,7rem)] font-medium leading-[0.94] tracking-[-0.04em] text-ink">
              {project.title}
            </h1>

            {/* 4-Column Swiss Metadata Strip + Primary Action */}
            <div className="mt-10 flex flex-col justify-between gap-8 border-t border-border pt-7 lg:mt-14 lg:flex-row lg:items-end">
              <dl className="grid flex-1 grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
                <div>
                  <dt className="font-mono text-[11px] text-ink-muted">Role</dt>
                  <dd className="mt-1.5 text-[14.5px] font-medium text-ink">
                    {project.roleHighlight}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-muted">Scope</dt>
                  <dd className="mt-1.5 text-[14.5px] font-medium text-ink">{project.subtitle}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-muted">Year</dt>
                  <dd className="mt-1.5 font-mono text-[14.5px] text-ink tabular-nums">
                    {project.year ?? '2026'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-muted">Access</dt>
                  <dd className="mt-1.5 text-[14.5px] font-medium text-ink">{project.demoNote}</dd>
                </div>
              </dl>

              <div className="shrink-0">
                {project.isPrivate ? (
                  <Magnetic strength={0.18}>
                    <a
                      href="#contact"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-ink px-7 text-[13.5px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      Request local demo
                    </a>
                  </Magnetic>
                ) : safeRepoUrl ? (
                  <Magnetic strength={0.18}>
                    <a
                      href={safeRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-ink px-7 text-[13.5px] font-medium text-on-dark transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      Open GitHub repository
                    </a>
                  </Magnetic>
                ) : null}
              </div>
            </div>
          </header>

          {/* Optional Full-Bleed Real Screenshot (renders automatically when uploaded via /kelola) */}
          {project.thumbnailPath ? (
            <section aria-label={`Screenshot of ${project.title}`} className="mt-12 lg:mt-16">
              <ProjectVisualPreview
                project={project}
                size="expanded"
                decorative={false}
                className="max-h-[640px]"
              />
            </section>
          ) : null}

          {/* Integrated Obsidian System Blueprint Stage (Zero Empty Wireframe Mat, Zero White Slide Box) */}
          <section
            aria-labelledby="architecture-heading"
            data-testid="system-blueprint-stage"
            className="mt-12 rounded-[4px] bg-obsidian px-6 py-10 text-on-dark sm:px-10 sm:py-12 lg:mt-16 lg:px-14 lg:py-16"
          >
            <div className="grid grid-cols-1 gap-8 border-b border-border-dark pb-10 lg:grid-cols-12 lg:items-end lg:gap-12">
              <div className="lg:col-span-8">
                <p className="font-mono text-[11.5px] text-accent-light">
                  System blueprint · {project.number}
                </p>
                <p className="mt-4 font-display text-[22px] font-medium leading-[1.3] tracking-[-0.02em] text-on-dark sm:text-[28px] lg:text-[32px]">
                  {project.summary}
                </p>
              </div>

              <div className="lg:col-span-4 lg:text-right">
                {project.roleProof ? (
                  <>
                    <p className="font-mono text-[11px] text-on-dark-muted">Core proof</p>
                    <p className="mt-1.5 font-mono text-[13px] text-on-dark">
                      {project.roleProof}
                    </p>
                  </>
                ) : null}
              </div>
            </div>

            {/* Data-Driven Architecture Pipeline Integrated Directly on Obsidian */}
            <div className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="architecture-heading"
                  className="font-mono text-[11.5px] font-medium text-on-dark-muted"
                >
                  System architecture flow
                </h2>
                <span className="font-mono text-[11.5px] text-on-dark-muted tabular-nums">
                  {project.architectureNodes.length} data stages
                </span>
              </div>

              <div className="mt-5">
                <ArchitectureFlowSvg
                  nodes={project.architectureNodes}
                  variant="full"
                  theme="dark"
                />
              </div>
            </div>

            {/* 3 Architectural Engineering Specs */}
            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-border-dark pt-8 md:grid-cols-3 lg:gap-10">
              {keySpecs.map((spec, idx) => (
                <div key={spec.label}>
                  <dt className="font-mono text-[11px] text-on-dark-muted tabular-nums">
                    {String(idx + 1).padStart(2, '0')} · {spec.label}
                  </dt>
                  <dd className="mt-2 text-[14.5px] leading-[1.55] text-on-dark">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Editorial 4 / 8 Case Study Narrative Bands (Zero 2x2 Cramped Cards, Zero Tag-Cloud Soup) */}
          <section aria-label="Case study narrative" className="mt-16 lg:mt-24">
            {/* Band 01: Field Problem */}
            <article className="grid grid-cols-1 gap-6 border-t border-border py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
              <div className="lg:col-span-4">
                <p className="font-mono text-[12px] text-ink-muted tabular-nums">01 / Context</p>
                <h2 className="mt-2 font-display text-[26px] font-medium tracking-[-0.025em] text-ink sm:text-[30px]">
                  Field problem
                </h2>
              </div>
              <div className="lg:col-span-8">
                <p className="max-w-[60ch] text-[17px] leading-[1.7] text-ink sm:text-[19px]">
                  {project.problem}
                </p>
              </div>
            </article>

            {/* Band 02: Architecture & Solution */}
            <article className="grid grid-cols-1 gap-6 border-t border-border py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
              <div className="lg:col-span-4">
                <p className="font-mono text-[12px] text-ink-muted tabular-nums">
                  02 / Engineering
                </p>
                <h2 className="mt-2 font-display text-[26px] font-medium tracking-[-0.025em] text-ink sm:text-[30px]">
                  Architecture &amp; solution
                </h2>
              </div>
              <div className="space-y-6 lg:col-span-8">
                <p className="max-w-[62ch] text-[16.5px] leading-[1.75] text-ink-secondary sm:text-[17.5px]">
                  {project.solution}
                </p>
                <div className="border-t border-border pt-6">
                  <p className="font-mono text-[11.5px] text-ink-muted">Engineering ownership</p>
                  <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.7] text-ink-secondary">
                    {project.roleAndStack}
                  </p>
                </div>
              </div>
            </article>

            {/* Band 03: Verified Stack & Access */}
            <article className="grid grid-cols-1 gap-6 border-y border-border py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
              <div className="lg:col-span-4">
                <p className="font-mono text-[12px] text-ink-muted tabular-nums">03 / Delivery</p>
                <h2 className="mt-2 font-display text-[26px] font-medium tracking-[-0.025em] text-ink sm:text-[30px]">
                  Verified stack &amp; access
                </h2>
              </div>
              <div className="divide-y divide-border lg:col-span-8">
                <div className="pb-6">
                  <p className="font-mono text-[11.5px] text-ink-muted">Technology stack</p>
                  <p className="mt-2.5 text-[16px] leading-[1.75] text-ink">
                    {project.stack.join(', ')}
                  </p>
                </div>

                <div className="pt-6">
                  <p className="font-mono text-[11.5px] text-ink-muted">Repository &amp; demo</p>
                  <p className="mt-2.5 max-w-[62ch] text-[15.5px] leading-[1.7] text-ink-secondary">
                    {project.accessAndDemo}
                  </p>

                  <div className="mt-5">
                    {project.isPrivate ? (
                      <span className="inline-flex items-center font-mono text-[12.5px] font-medium text-ink">
                        Private Repository · Local Demo Available
                      </span>
                    ) : safeRepoUrl ? (
                      <a
                        href={safeRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center text-[14.5px] font-medium text-ink underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                      >
                        View source code on GitHub
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          </section>

          {/* Monumental "Next Case" Studio Teaser */}
          <nav aria-label="Project navigation" className="mt-20 lg:mt-28">
            <TransitionLink
              to={`/work/${nextProject.slug}`}
              transitionLabel={nextProject.title}
              className="group grid grid-cols-1 items-center gap-8 border-b border-border pb-12 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent lg:grid-cols-12 lg:gap-12 lg:pb-16"
            >
              <div className="lg:col-span-8">
                <p className="font-mono text-[12px] text-ink-muted tabular-nums">
                  Next case · {nextProject.number} / {String(projectsData.length).padStart(2, '0')}
                </p>
                <p className="mt-3 font-display text-[clamp(2.4rem,6.8vw,5.75rem)] font-medium leading-[0.98] tracking-[-0.04em] text-ink transition-all duration-300 group-hover:translate-x-2 group-hover:text-accent">
                  {nextProject.title}
                </p>
                <p className="mt-3 text-[15px] text-ink-secondary">
                  {nextProject.category} · {nextProject.subtitle}
                </p>
              </div>

              <div className="lg:col-span-4">
                <ProjectVisualPreview
                  project={nextProject}
                  size="compact"
                  decorative
                  className="transition-transform duration-300 ease-out group-hover:-translate-y-1"
                />
              </div>
            </TransitionLink>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[12.5px] text-ink-secondary">
              <TransitionLink
                to={`/work/${prevProject.slug}`}
                transitionLabel={prevProject.title}
                className="inline-flex min-h-[44px] items-center underline decoration-border underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                &lt;- Previous: {prevProject.title}
              </TransitionLink>

              <TransitionLink
                to="/work"
                transitionLabel="All Work"
                className="inline-flex min-h-[44px] items-center underline decoration-border underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                All projects ({projectsData.length})
              </TransitionLink>
            </div>
          </nav>
        </div>
      </main>

      <FooterSection profile={profileData} />
    </div>
  );
}

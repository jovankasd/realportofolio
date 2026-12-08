# Realportofolio: Jovanka Surya Dilla

Static personal portfolio and zero-database GitHub CMS for Jovanka Surya Dilla (Software & AI Engineer), built with React 19, Vite 6, TypeScript, Tailwind CSS v4, GSAP, Lenis, and Zod using a Cool Studio Light editorial design system.

## Key Features

- **Full-Bleed Editorial Hero & Studio Navigation (`#top`)**: Cutout portrait stage with scroll-reactive kinetic display typography (plus an accessible pause control and full `prefers-reduced-motion` support), non-sticky hero header, floating magnetic menu orb, curved obsidian side drawer, and curved intro/route transition curtains.
- **Selected Work & Case Studies (`#work`, `/work`, `/work/:slug`)**: Four verified real-world projects featuring a desktop cursor-tracking preview reel, automatic portrait/landscape screenshot adaptation, bespoke architectural UI schematics when no screenshot is uploaded, visibility filtering on `/work`, and obsidian system blueprint diagrams (`ArchitectureFlowSvg`) on each case study page.
- **Approach, Stack & Education (`#about`)**: Clean Swiss typographic bands covering engineering principles, production tech stack, and academic background without tag-cloud clutter.
- **Auto-Hiding Certifications (`#certifications`)**: Stays hidden when `certifications.json` is empty and activates automatically with an accessible inspection modal once credentials are published.
- **Full-Viewport Obsidian Contact & Automated CV PDF (`#contact`)**: Direct `mailto:` CTA, interactive `Copy email` control, live `Asia/Jakarta` WIB clock, and a deterministic `prebuild` script (`scripts/generate-cv.mjs`) that compiles a 1-page A4 English CV PDF (`public/CV_Jovanka_Surya_Dilla_IT.pdf`).
- **Private Content Portal (`/kelola`)**: Unlinked `noindex, nofollow` studio workspace connected to the GitHub Contents API (PAT stored exclusively in `sessionStorage`), featuring Zod schema validation, direct PNG/JPG/WebP screenshot & certificate uploads with magic-byte checks, live previews, and conflict-safe commits.

## Quick Start

```bash
git clone https://github.com/jovankasd/realportofolio.git
cd realportofolio
npm install
npm run dev
```

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npx tsc --noEmit` | Run strict TypeScript typechecking without emit |
| `npm test` | Run the full Vitest unit and integration suite |
| `npm run generate:cv` | Regenerate `public/CV_Jovanka_Surya_Dilla_IT.pdf` |
| `npm run build` | Generate the A4 CV PDF (`prebuild`), run `tsc -b`, and build `dist/` |
| `npm run preview` | Preview the production build locally |

## Architecture

```text
src/
  schemas/        # Zod validation contracts & privacy/anti-slop guardrails
  data/           # Curated static JSON (profile.json, projects.json, certifications.json)
  services/       # GitHub Contents API client & raster upload validation (/kelola)
  components/     # Public editorial sections, smooth scroll, transitions, & visual previews
  pages/          # Public routes (HomePage, ProjectsArchivePage, ProjectDetailPage) & KelolaPage
scripts/
  generate-cv.mjs # Deterministic 1-page A4 CV PDF generator using pdf-lib
docs/
  decisions/      # Architecture Decision Records (ADR-001 to ADR-003)
DESIGN.md         # Cool Studio Light design tokens, typography, contrast, & motion spec
vercel.json       # Vercel SPA rewrites, strict CSP headers, and /kelola noindex headers
```

See [DESIGN.md](DESIGN.md) for the design system specification and [CHANGELOG.md](CHANGELOG.md) for release history.

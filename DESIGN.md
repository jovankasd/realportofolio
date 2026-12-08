# DESIGN.md — Jovanka Surya Dilla Portfolio (v4 Cool Studio Editorial)

## 1. Identity & Positioning
- **Owner:** Jovanka Surya Dilla
- **Title:** Software & AI Engineer
- **Location:** Tangerang Selatan, Indonesia (UTC+7 / WIB)
- **Language:** English (public portfolio & generated CV PDF)
- **Voice:** Plain, factual, confident, human. Evidence over claims. Zero AI buzzwords, zero em dashes, zero self-quotes, zero fabricated metrics.
- **Anti-Clone Principle:** Draws structural craft discipline from European editorial creative-developer portfolios (generous whitespace, Swiss grid alignment, cursor-reactive project index, magnetic micro-interactions, inertia smooth scroll) while establishing Jovanka's own distinct identity (Cool Architectural Stone canvas, Cobalt focus accent, asymmetric editorial hero frame, bespoke domain-faithful system preview plates).

## 2. Design Read & Liveliness Dials
> Reading this as: Personal software & AI engineering portfolio for recruiters, clients, and social-media visitors, in a Cool Studio Light Editorial style, dial ENERGY 3 / RHYTHM 3 / MOTION 2.

- **ENERGY 3 (Bold):** Oversized Swiss display typography (`clamp(3rem, 7.4vw, 7.25rem)`), stark architectural contrast between `#F1F1EF` canvas and `#141517` obsidian footer, cursor-following visual plate on the project index.
- **RHYTHM 3 (Varied):** Every section uses a distinct composition:
  1. Full-bleed Cool Studio Matte Stone (`#DCDCD7`) cutout portrait stage with open left/right editorial anchors and a grounded obsidian lower scrim hosting the scroll-reactive giant kinetic `Jovanka Surya Dilla` display marquee (with accessible pause/resume toggle).
  2. Wide typographic statement + offset intro paragraph + magnetic CTA.
  3. Full-width hairline Selected Work index with floating preview (desktop) / editorial stacked plates (mobile).
  4. 3-column hairline engineering approach + two matching 4/8 Swiss hairline bands for Technical Stack and Education (zero tag-cloud boxes).
  5. Auto-hidden Certifications grid (renders only when populated).
  6. Deep obsidian studio footer with oversized call-to-action, magnetic contact controls, and live WIB clock.
- **MOTION 2 (Purposeful):**
  - Curved Obsidian Intro Preloader (`Hello -> Halo -> Bonjour -> こんにちは -> Jovanka S.D.`) lifting upward with a curved bottom SVG morph on initial load (~1.2s, skipped on `/kelola` and under `prefers-reduced-motion: reduce`).
  - Curved Obsidian Route Transition Curtain when navigating between `/`, `/work`, and `/work/:slug` displaying the destination page/project label.
  - Non-sticky Hero top header (hover-swapping `© Code by Jovanka` -> `Jovanka Surya Dilla`) paired with a Floating Magnetic Menu Orb that pops in on scroll (`> 110px`) and opens a Curved Obsidian Side Drawer (`460px` desktop, full-screen mobile) with staggered link reveals.
  - Lenis inertia smooth scroll synced with GSAP ScrollTrigger, magnetic button pull on key CTAs, and smooth `quickTo` floating project preview. Zero endless decorative loops; full `prefers-reduced-motion: reduce` compliance.

## 3. Identity Motif
- **Architectural Hairline Index:** `1px` crisp dividers (`#D4D4CE`), tabular monospace indices (`01`–`04`), sharp `2px–4px` architectural corners on surfaces/frames, and a single Cobalt focus signal (`#2B46E5`) reserved for primary interactive hover/active moments.

## 4. Color System (WCAG AA Verified)
| Token | Hex | Role | Contrast Check |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#F1F1EF` | Primary Cool Studio Stone page background | Base |
| `--color-surface` | `#FFFFFF` | Elevated cards, archive panels, inputs | Base |
| `--color-surface-subtle` | `#E5E5E0` | Portrait studio mat, subtle hover surfaces | Base |
| `--color-border` | `#D4D4CE` | Structural hairline dividers | Non-text divider |
| `--color-border-strong` | `#76787E` | Interactive control borders on light canvas | >= 3.8:1 vs `#F1F1EF` |
| `--color-ink` | `#111214` | Primary headlines and body text | 16.5:1 vs `#F1F1EF` |
| `--color-ink-secondary` | `#3F4147` | Secondary descriptions and subcopy | 9.0:1 vs `#F1F1EF` |
| `--color-ink-muted` | `#565961` | Captions, metadata, tabular indices | 6.2:1 vs `#F1F1EF` |
| `--color-obsidian` | `#141517` | Footer, mobile drawer, dark visual frames | Base dark |
| `--color-obsidian-surface` | `#1C1E22` | Elevated surface on dark | Base dark |
| `--color-border-dark` | `#2D3037` | Structural hairlines on obsidian | Non-text divider |
| `--color-on-dark` | `#F3F3F1` | Primary text on obsidian | 16.5:1 vs `#141517` |
| `--color-on-dark-muted` | `#A1A5AE` | Secondary text/meta on obsidian | 7.3:1 vs `#141517` |
| `--color-accent` | `#2B46E5` | Single deliberate focus accent (primary CTA hover, active marker) | 6.1:1 with `#FFFFFF`, 5.5:1 vs `#F1F1EF` |
| `--color-accent-light` | `#7C93FF` | Focus accent on dark surfaces | 6.3:1 vs `#141517` |

## 5. Typography
- **Primary Sans (`--font-sans`):** `Switzer` (Fontshare, weights `400, 500, 600, 700`) — Swiss neo-grotesque chosen for architectural clarity, tight display tracking (`-0.035em`), and crisp small-size legibility.
- **Editorial Serif Accent (`--font-editorial`):** `Instrument Serif` (italic/regular) — used sparingly on 1–2 accent words inside large editorial statements for tactile magazine contrast.
- **Technical Mono (`--font-mono`):** `IBM Plex Mono` (`400, 500`) — strictly for tabular indices (`01`–`04`), stack metadata, and live WIB time with `font-variant-numeric: tabular-nums`.

## 6. Radius, Elevation & Craft Rules
- **No pill overload:** Primary structural cards & frames use crisp `rounded-[4px]` or `rounded-lg`; interactive buttons use disciplined pill or `rounded-full` ONLY on primary magnetic studio CTAs (explicit contrast against square architectural surfaces).
- **No glassmorphism wallpaper:** Zero `backdrop-blur` across cards/sections; solid crisp surfaces with 1px hairline borders define hierarchy.
- **No shadow float:** Surfaces sit flat on the grid; only the desktop cursor-following project preview plate carries a calibrated dark shadow to mark its floating plane.
- **Accessibility:** Semantic landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, `cursor: pointer` on all enabled controls in base CSS, visible `:focus-visible` ring (`>= 3:1`), `44px` minimum mobile touch targets, Escape-closable drawers/modals.
- **Performance & Assets:** No Three.js overhead (~600KB removed). Hero portrait is eager `<img>` with `fetchpriority="high"` and intrinsic dimensions. Project visuals display uploaded `thumbnailPath` when provided, or bespoke domain-faithful miniature UI preview plates (`ProjectVisualPreview`) when screenshots are not yet uploaded.

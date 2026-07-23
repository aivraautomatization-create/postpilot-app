# Open Book AI — Dark Design Foundation (Spec)

**Date:** 2026-07-22
**Sub-project:** 1 of 4 (Foundation) — precedes Landing page, Teacher dashboard, Student dashboard
**Status:** Implemented (foundation). See addendum for the post-approval palette change.

---

## Addendum (2026-07-23) — palette changed from amber to the blue Open Book palette

After the amber foundation was implemented, the accent decision was reversed: the
signature is now the **deep-blue Open Book palette** (`--primary #194391`, royal
`#4169e1`, slate neutrals), shipped in **both light (`:root`) and dark (`.dark`)**,
with dark kept as the default. Everything else in this spec still holds — shadcn/ui
base, dark-first, the type system (updated to **Fraunces display + Inter UI +
JetBrains Mono**, per the palette's Inter), Lucide/Phosphor icons, shell contracts.
Where sections below say "amber," read "deep blue"; status colors stay low-key and a
red→amber→green scale is retained only for functional score/traffic-light indicators.

---

## 1. Context

Open Book AI is an adaptive learning platform for schools (the app formerly named
GradeAI, in the `gradeai` repo). It is a working Next.js 16 + Tailwind v4 app with
Supabase and OpenAI already wired in, and existing routes for landing, teacher
dashboard + student drill-down, student dashboard + profile, assessment, lesson,
quiz, curriculum, and login. It currently uses a **light** "editorial" theme with a
bespoke component system (hand-written `AppShell`, `.card`/`.btn` utility classes,
custom `charts.tsx`).

The full redesign brief calls for a **dark, cinematic, premium** product: a WebGL
scrollytelling marketing site plus two restrained dashboards, unified by one token
system. That total scope is four independent sub-projects. **This spec covers only
the Foundation** — the shared design system that every later sub-project inherits.
It deliberately does **not** rebuild the dashboards or landing page; it defines the
tokens, the component base, the icon system, and the *shell contracts* those cycles
will build against.

### Decisions locked during brainstorming
- **Start with the Foundation** (lowest risk; everything downstream inherits it).
- **Accent color: warm amber** (not electric indigo) — the single saturated color.
- **Dark replaces light entirely** — one theme, no light mode, no toggle.
- **Adopt shadcn/ui** as the component base (Tailwind-v4 mode), restyled so it reads
  as Open Book rather than a generic template.

### Non-goals (explicitly out of scope for this sub-project)
- Rebuilding the teacher or student dashboards.
- Building the WebGL landing page / 3D book / scroll choreography.
- Any Three.js / R3F / GSAP / Framer Motion work.
- A light theme or theme switcher.
- Backend, data model, or AI-pipeline changes.

---

## 2. Design tokens

All tokens use the shadcn Tailwind-v4 convention: CSS custom properties on the root,
surfaced to Tailwind via `@theme inline` (`--color-*: var(--*)`). Dark is the **only**
mode — tokens live on `:root` (the app root also carries the `dark` class for any
shadcn primitive that expects it). No `.light` block is authored.

### 2.1 Surfaces (near-black, layered by elevation)

| Token         | Hex       | Use                                   |
|---------------|-----------|---------------------------------------|
| `--background`| `#0A0A0C` | page background                       |
| `--card`      | `#111114` | panels, cards                         |
| `--popover`   | `#16161A` | menus, dialogs, command palette       |
| `--muted`     | `#1C1C21` | hover fills, input backgrounds        |
| `--border`    | `#26262C` | hairlines, dividers                   |
| `--input`     | `#1C1C21` | input surface (= muted)               |

### 2.2 Text

| Token               | Hex       | Use                          |
|---------------------|-----------|------------------------------|
| `--foreground`      | `#F2F1ED` | primary off-white text       |
| `--muted-foreground`| `#9A9AA3` | secondary text, labels       |
| `--faint`           | `#6B6B73` | tertiary / disabled text     |

### 2.3 Accent — the one saturated color (amber)

| Token                 | Hex       | Use                                          |
|-----------------------|-----------|----------------------------------------------|
| `--primary`           | `#F5A623` | AI/active states, primary CTA                |
| `--primary-foreground`| `#0A0A0C` | text/icon on amber                           |
| `--ring`              | `#F5A623` | focus ring (single, accent-colored)          |
| `--accent`            | `#F5A623` | active nav, selected states                  |
| `--accent-foreground` | `#0A0A0C` | text on accent                               |

Amber is used **sparingly** and is the *only* saturated hue in UI chrome. A soft amber
glow (`#F5A623` at low alpha, e.g. `rgba(245,166,35,0.14)`) is the reserved signal for
"AI is thinking / active." Nothing else in the interface competes with it.

### 2.4 Status (low-saturation, must not fight the amber)

| Token          | Hex       | Use                        |
|----------------|-----------|----------------------------|
| `--success`    | `#5E9E7E` | success / mastered         |
| `--warning`    | `#B0863C` | warning / needs attention  |
| `--destructive`| `#C05B54` | danger / errors            |
| `--destructive-foreground` | `#F2F1ED` | text on danger |

These are intentionally desaturated so they read as status, not as second accents.
`--warning` is a muted brown-gold kept clearly distinct from the vivid `--primary`
amber.

### 2.5 Data-viz scale (the one place a second hue is allowed)

Knowledge radars and progress graphs need distinguishable series, which a single-hue
system cannot provide. This scale is **scoped to data visualization only** — never used
for UI chrome:

| Token        | Hex       |
|--------------|-----------|
| `--chart-1`  | `#F5A623` (amber, primary series) |
| `--chart-2`  | `#C9B28E` (warm sand)             |
| `--chart-3`  | `#7C89A8` (cool slate)            |
| `--chart-4`  | `#5E9E96` (muted teal)            |
| `--chart-5`  | `#8E7CA8` (muted violet)          |

All low-saturation so charts stay calm against near-black.

### 2.6 Radius, spacing, elevation

- `--radius: 0.75rem` (base). Cards may step up one level; inputs/badges step down.
- **Spacing:** strict 8pt grid. Use multiples of 8px for layout rhythm; 4px allowed only
  as a half-step for dense controls. This keeps high-density dashboards legible.
- **Elevation:** dashboards stay **flat** — separation comes from `--border` plus a ≤2px
  lift on hover. Shadows are minimal on dark surfaces. Visual richness (grain, glow,
  depth) is reserved for the landing page sub-project, not the dashboards.

---

## 3. Typography

Keep the three faces already loaded via `next/font` — they already satisfy the brief.

| Face             | Role                | Applied to                                             |
|------------------|---------------------|--------------------------------------------------------|
| **Fraunces**     | brand / editorial   | hero, marketing headers, key display moments (literary)|
| **Hanken Grotesk** | interface         | all dashboard UI, body copy, labels, buttons           |
| **JetBrains Mono** | data              | numerics, tabular figures, code                        |

**Rule:** serif and grotesk never mix *within a single component*. Serif carries
narrative/brand voice; grotesk carries interface/tool voice. Font CSS variables
(`--font-display`, `--font-sans`, `--font-mono`) already exist and are reused as-is.

Type scale (grotesk unless marked *display*):
- Display XL *(Fraunces)* — hero, `clamp(2.5rem, 6vw, 5rem)`, tight leading.
- H1–H2 — Fraunces for marketing, Hanken Grotesk semibold for dashboard section heads.
- H3–H4 — Hanken Grotesk semibold.
- Body — Hanken Grotesk, 16px / 1.6.
- Small / label — 13–14px, `+0.01em` tracking.
- Mono — JetBrains Mono for figures and tabular columns.

---

## 4. Icon system

- **Lucide** (`lucide-react`, shadcn's default) for **all app/dashboard chrome** at
  16–20px — consistency and completeness matter more than character at UI sizes.
- **Phosphor duotone** (`@phosphor-icons/react`) reserved for a **handful of marketing
  "how it works" / feature moments** (landing sub-project) where extra visual weight helps.
- **One family per screen.** Lucide never appears alongside Phosphor in the same view.

---

## 5. Component base (shadcn/ui)

- Install shadcn/ui in **Tailwind-v4 mode**; `components.json` base color **neutral**;
  **dark as the default and only mode**; our §2 tokens override shadcn defaults.
- Restyle every primitive to amber / near-black + our fonts so the system reads as
  Open Book, actively avoiding "generic shadcn template" drift (custom radius, borders,
  amber focus ring, Fraunces in display slots).
- **Seed the primitives every dashboard will reuse:**
  `button, card, dialog, dropdown-menu, tabs, tooltip, badge, progress, skeleton,
  sonner (toast), input, textarea, avatar, separator, scroll-area, sheet, table, sidebar`.
- Existing bespoke components (`AppShell`, `.card`/`.btn`, `charts.tsx`) are migrated onto
  these primitives during the dashboard sub-projects, not in this Foundation cycle. This
  Foundation may leave a thin compatibility layer so nothing already-built breaks
  mid-transition.

---

## 6. App shell + motion (contracts only)

This Foundation defines the shell **contracts**; the dashboards/landing fill them later.

### 6.1 Dashboard shell
- Collapsible left **sidebar**: Open Book wordmark, Lucide nav, **amber active state**.
- Top bar: **⌘K command palette** entry + user avatar/menu.
- Flat dark surfaces; shared by teacher + student with different nav item sets.
- Mobile: sidebar collapses into a shadcn `sheet`.

### 6.2 Landing shell
- Minimal **transparent sticky nav** over the (future) WebGL canvas: wordmark, a few
  links, one amber CTA. No sidebar. Editorial, not app-chrome.

### 6.3 Motion baseline
- Functional only in-app: **120ms** hover / **200ms** panel / **320ms** modal, ease-out.
- Exactly one focus affordance: the amber `--ring`.
- `prefers-reduced-motion` honored globally from day one (reduced/instant fallbacks).
- Spring physics and cinematic scroll easing belong to later sub-projects, not here.

---

## 7. Deliverables of this sub-project

1. `app/globals.css` retargeted to the §2 dark + amber token set (shadcn Tailwind-v4
   convention), replacing the current light editorial tokens.
2. shadcn/ui installed and configured (dark-only), with §5 primitives seeded and
   restyled to the Open Book tokens.
3. Icon packages installed (`lucide-react`, `@phosphor-icons/react`) with the §4 usage
   rule documented.
4. A shared **design-token reference** (this spec + a living tokens file) so all later
   sub-projects read as one product.
5. Dashboard + landing **shell contracts** (component signatures / layout skeletons),
   unstyled-beyond-tokens, ready for the dashboard and landing cycles to implement.

---

## 8. Acceptance criteria

- The app renders dark (`#0A0A0C` base, `#F2F1ED` text) with amber as the only saturated
  UI hue; existing pages still load without runtime errors (they may look transitional).
- shadcn primitives render with Open Book styling (amber ring, custom radius, correct
  fonts), not stock shadcn defaults.
- `prefers-reduced-motion: reduce` disables non-essential motion globally.
- Type scale uses Fraunces for display and Hanken Grotesk for UI, per §3.
- No Three.js/R3F/GSAP/Framer Motion dependencies added in this cycle.
- Tokens are consumed via variables (no hardcoded hex in components).

---

## 9. Risks & mitigations

- **shadcn migration churn** on an existing bespoke-component app → keep a thin
  compatibility layer; migrate components in the dashboard cycles, not here.
- **Amber vs. warning collision** → warning is a deliberately muted brown-gold, validated
  against the vivid primary amber for distinguishability.
- **Template drift** → enforce custom radius, borders, fonts, and the single amber ring so
  primitives don't read as stock shadcn.
- **Tailwind v4 + shadcn compatibility** → use shadcn's Tailwind-v4 install path; verify
  `@theme inline` token surfacing before seeding many primitives.

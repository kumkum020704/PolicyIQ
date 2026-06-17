# PolicyIQ

**Smart insurance discovery** — a personalised recommendation, comparison and
analytics product for Indian insurance plans, built entirely on the frontend.

PolicyIQ helps a buyer go from *"I don't know what I need"* to *"this is my plan"*:
answer a short wizard, get plans scored against your needs, compare the best ones
side by side, dig into a full detail page, and save the shortlist — all backed by
a transparent, frontend-only scoring engine and a clean analytics view.

![Next.js 14](https://img.shields.io/badge/Next.js-14-000) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-2547d8) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06b6d4) ![No backend](https://img.shields.io/badge/backend-none-10b981)

---

## Features

- **"Find My Ideal Plan" wizard** — a 6-step flow (age, family, budget, coverage,
  health, lifestyle) that produces a tailored **Match Score /100** per plan with
  plain-English reasons for each recommendation.
- **Smart match scoring** — affordability, coverage, claim reliability and
  reputation, normalised *within each insurance category* so plans are judged
  like-for-like.
- **Sticky compare tray** — animated, max 3 plans, per-plan remove, a live count
  badge and a Compare button; the selection persists across pages and reloads.
- **Advanced comparison** — side-by-side table highlighting the best premium,
  coverage, claim ratio and a headline match-score row.
- **Dedicated policy pages** (`/policy/[id]`) — hero, key metrics, benefits,
  exclusions, eligibility, claim process, documents, FAQs, customer reviews and
  similar plans. Statically generated for every plan.
- **Save & recently viewed** — bookmark plans and auto-track visited ones, both
  persisted to `localStorage`.
- **Personalised dashboard** — recommendations, saved plans and recently viewed in
  one place.
- **Analytics** — Premium vs Coverage, claim settlement by category, top-rated and
  most-saved plans, and category distribution.
- **Polished UX** — debounced search with suggestions & recent searches, loading
  skeletons, friendly empty states, error states, disabled/capacity states and
  toasts, with smooth CSS/Tailwind motion throughout.

---

## Tech stack

| Concern        | Choice                                           |
| -------------- | ------------------------------------------------ |
| Framework      | Next.js 14 (App Router)                          |
| Language       | TypeScript (strict, no `any`)                    |
| Styling        | Tailwind CSS (custom theme tokens + keyframes)   |
| State          | React Context + custom hooks + memoised selectors|
| Persistence    | `localStorage` (saved / recently viewed / compare / recent searches) |
| Charts         | Hand-built SVG charts (see note below)           |
| Motion         | Tailwind keyframes + CSS transitions (see note)  |
| Data           | Typed, in-repo mock catalogue (16 Indian plans)  |

> **A note on Recharts & Framer Motion.** These were in the original brief. The
> build environment is a ~1.9 GB volume with ~150 MB free, where `npm install`
> fails (`ENOSPC`) before it can add Recharts' d3 dependency tree or Framer
> Motion. Rather than ship a broken install, the charts are implemented as
> lightweight, responsive **SVG components** (`components/charts.tsx`) and the
> motion as **Tailwind keyframes** (`tailwind.config.ts`) + CSS transitions. The
> component APIs are deliberately drop-in, so swapping in the libraries on a
> machine with disk headroom is a small, localised change.

---

## Architecture

PolicyIQ is a client-rendered App Router product over a static dataset. The data
layer is pure and memoised; all cross-page state lives in a single Context; pages
compose small, reusable, mostly-presentational components.

```
            ┌─────────────────────────────────────────────┐
            │              AppProvider (Context)            │
            │  saved · recentlyViewed · recentSearches      │
            │  compare (max 3) · toasts · wizard open       │
            │  → persisted to localStorage                  │
            └───────────────┬─────────────────────────────┘
                            │ useApp()
            ┌───────────────▼─────────────────────────────┐
            │                  AppShell                     │
            │  Header · {page} · CompareTray · CompareDrawer│
            │  · RecommendationWizard (lazy) · Toasts        │
            └──────┬───────────────┬──────────────┬────────┘
        ┌──────────▼───┐   ┌───────▼──────┐  ┌────▼─────────┐
        │  /  Discover │   │ /policy/[id] │  │ /analytics   │
        │  /dashboard  │   │  detail (SSG)│  │  (SVG charts)│
        │  /saved      │   └──────────────┘  └──────────────┘
        └──────┬───────┘
               │ uses
   ┌───────────▼──────────────────────────────────────────┐
   │ utils/ (pure):  score · filter · recommend · wizard   │
   │                 content · claim · catalogue · format  │
   └──────────────────────────────────────────────────────┘
```

### Data flow
- `utils/catalogue.ts` builds the id→policy map, the match-score index and the
  per-policy signal badges **once** at module load (the dataset is static).
- Pages derive their views (`usePolicyFilters`, `buildRecommendations`,
  `recommendForAnswers`) from that shared, precomputed data.
- `AppProvider` owns everything stateful and persistent; components read it via
  `useApp()` and stable `useCallback` actions.

---

## Folder structure

```
src/
├── app/
│   ├── layout.tsx              # AppProvider + AppShell + metadata + font
│   ├── page.tsx                # Discover: hero, wizard CTA, search, filters, grid
│   ├── dashboard/page.tsx      # Recommended + saved + recently viewed
│   ├── saved/page.tsx          # Bookmarked plans
│   ├── analytics/page.tsx      # SVG charts dashboard
│   ├── policy/[id]/page.tsx    # Statically generated detail route
│   ├── icon.svg · globals.css
├── components/
│   ├── AppShell · Header · SearchBar
│   ├── PolicyCard · PolicyGrid · PolicyHeader · PolicyDetail · PolicyModal
│   ├── RecommendationWizard · RecommendationCard
│   ├── CompareBar · CompareDrawer · CompareTable
│   ├── ScoreBadge · SaveButton · StatsCard · charts
│   ├── EmptyState · ErrorState · LoadingSkeleton · ToastViewport
│   └── ui · icons
├── context/
│   └── AppContext.tsx          # The single source of cross-page state
├── hooks/
│   ├── useLocalStorage · useDebounce · useToast · usePolicyFilters
├── utils/                      # Pure, testable logic — no React
│   ├── score · filter · recommend · wizard
│   ├── content · claim · catalogue · constants · format
├── data/policies.ts            # Typed mock catalogue
└── types/policy.ts             # Domain interfaces & unions
```

### Component diagram (key relationships)

```
AppShell
 ├─ Header ──────────── useApp (saved badge, openWizard)
 ├─ <page>
 │   ├─ SearchBar ───── useDebounce
 │   ├─ FilterPanel · SortDropdown
 │   ├─ PolicyGrid ──── PolicyCard ── ScoreRing · SignalChip · SaveButton
 │   ├─ RecommendationCard (dashboard / home / wizard)
 │   └─ PolicyDetail ── PolicyHeader · ScoreBar · charts(reuse) · FAQ · reviews
 ├─ CompareBar ──────── CompareDrawer ── CompareTable
 └─ RecommendationWizard (lazy) ── RecommendationCard
```

---

## State management approach

- **One Context, many selectors.** `AppContext` holds saved plans, recently
  viewed, recent searches, the compare selection (max 3), toasts and the wizard
  flag. Components consume exactly what they need via `useApp()`.
- **Custom hooks** keep concerns isolated: `useLocalStorage` (SSR-safe persistence
  with a `hydrated` flag), `useDebounce`, `useToast`, `usePolicyFilters`.
- **Pure logic in `utils/`** — scoring, filtering, recommendations and the wizard
  engine are plain functions, trivially testable and free of React.

---

## Performance optimizations

- **Compute once, reuse everywhere.** Score index, id→policy map and signal badges
  are built a single time at module load (`utils/catalogue.ts`).
- **Memoised filtering / sorting / stats / recommendations** via `useMemo`, keyed
  on real inputs so they don't recompute on unrelated state changes.
- **`React.memo` on `PolicyCard`** with primitive + stable props (a `score:number`,
  a stable `signals` array, and `useCallback` context actions) — toggling one
  card's save/compare state doesn't re-render the grid.
- **Lazy-loaded wizard** via `next/dynamic` (`ssr:false`) — kept out of the initial
  bundle until first opened.
- **Static generation** of all `/policy/[id]` pages with `generateStaticParams`.

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # production build (all policy pages pre-rendered)
npm run start    # serve the production build
npm run lint
```

> Requires Node.js 18.17+.

---

## Screenshots

> _Placeholder — add captures of the running app here._

| View | Screenshot |
| ---- | ---------- |
| Discover (hero + recommendations) | `docs/discover.png` |
| Recommendation wizard | `docs/wizard.png` |
| Policy detail page | `docs/policy-detail.png` |
| Compare drawer | `docs/compare.png` |
| Analytics | `docs/analytics.png` |
| Dashboard (mobile) | `docs/dashboard-mobile.png` |

---

## Notes on the data

`src/data/policies.ts` is illustrative mock data across health, term life, car,
two-wheeler, travel and home insurance from recognisable Indian insurers. Reviews,
FAQs and claim steps are derived deterministically per plan. Figures and match
scores are plausible but **not** real quotes and are not insurance advice.

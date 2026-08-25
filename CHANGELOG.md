# Changelog — FleetAxis Frontend

All notable changes documented here.
Format: [Keep a Changelog](https://keepachangelog.com) · Versioning: [SemVer](https://semver.org)

---

## [1.0.0] — 2026-08-22

Fleet & Shipment Tracking Dashboard (LGT-FE-BP-2026 · Card 8A) — full launch with Free/Pro
plan differentiation, an enterprise dispatcher console, an expanded mobile driver portal, and
a complete public marketing + conversion surface. **Frontend only — no backend, database, or
payment processing.**

### Added — Public marketing & conversion

- **Home (`/`)** — GSAP-animated hero with a live fleet map, count-up KPI row (active deliveries,
  on-time %, fleet utilization), trust-logo marquee, interactive feature tabs, public tracking
  preview, ROI stat grid, RHF + Zod quote-request form, and a closing CTA.
- **Features (`/features`)** — six-card capability breakdown with deep-link CTAs.
- **Pricing (`/pricing`)** — dynamic plan selection. `hoveredPlan` and `selectedPlan` both
  initialize to `null` (never locked to any plan); monthly/annual toggle with 20% savings badge;
  CTA disabled until a plan is chosen.
- **About (`/about`)** — mission, vision, company stats, and leadership grid.
- **Help (`/help`)** — searchable FAQ accordion.
- **404 (`*`)** — friendly not-found with a "track your shipment" hint.

### Added — Public tracking (no auth)

- **`/track/:shipmentId`** — customer-facing shareable link. Live mini-map, ETA banner,
  GSAP-staggered status timeline, share button. 404-safe on unknown IDs with sample suggestions.

### Added — Authentication

- **`/auth/login`** — email + password + role select (dispatcher/driver), Zod validation,
  `?next=` preserved across redirect.
- **`/auth/signup`** — pilot-program copy, Zod validation, loading state; routes paid-plan
  signups through `/payment`.

### Added — Payment (UI-only, no processing)

- **`/payment`** — protected form (RHF + Zod), order summary sidebar, loading state. Submit only
  navigates to success — no real charge.
- **`/payment/success`** — GSAP success sequence (SVG check draw → heading → order card → CTAs).
  On mount, activates the Pro plan and toasts confirmation.

### Added — Plan differentiation (Free vs Pro)

- `SubscriptionStore` persisted to `flt.subscription` with a top-bar **Free ⇄ Pro switcher**.
- **`ProGate`** + upgrade modal render locked enterprise modules on Free; full content on Pro.
- Sidebar Pro items (Analytics, Route Optimizer, Compliance) show a lock on Free.
- Paid conversion flow auto-activates Pro at payment success.

### Added — Dispatcher console (protected, role-gated)

- **Fleet (`/dispatch`)** — live GPS map (markers glide between 3-second pings via GSAP), geofence
  layer, vehicle list panel with search, selection detail card, and an Enterprise Capability grid.
- **Shipments (`/dispatch/shipments`)** — status filter tabs with counts, route distance, ETA
  badges, and a route + recent-events detail rail.
- **Alerts (`/dispatch/alerts`)** — severity-ordered queue (idle / delay / geofence / maintenance)
  with single and "ack all" workflows.
- **Advanced Analytics (`/dispatch/analytics`)** — Pro. Predictive ETA accuracy, fuel/cost
  economics, AI operations insights, delivery & utilization charts, fuel records table.
- **Route Optimizer (`/dispatch/optimize`)** — Pro. Greedy nearest-neighbor sequencing with a
  before/after SVG map and transparent km / fuel / time savings.
- **Compliance & ELD (`/dispatch/compliance`)** — Pro. Hours-of-Service duty-log timeline, 8-day
  cycle violation tracking, DVIR inspection reports.
- **Reports (`/dispatch/reports`)** — GSAP-animated daily utilization bars, 7d/30d on-time donut,
  KPI stat cards, CSV export action.
- **Notifications (`/dispatch/notifications`)** — alert center with dismiss flow.
- **Profile (`/dispatch/profile`)** — full-screen, enterprise-grade: cover banner, completion
  ring, Overview / Credentials / Activity tabs, avatar upload.
- **Settings (`/dispatch/settings`)** — enterprise-grade with 12 sidebar sections: Account,
  Notifications, Security, Privacy, Appearance, Integrations, **Team & Roles**, **API Keys**,
  **Automation**, **Audit Log**, Billing, Danger Zone.

### Added — Driver portal (protected, role-gated, mobile-first)

- App-style **bottom navigation** across Home, Route, Logs, Pay, More.
- **Home (`/driver`)** — HOS drive-hours gauge + compliance status, weekly earnings, performance
  score/rank, next-stop navigation card, quick actions, dispatch message preview, remaining stops.
- **Route (`/driver/stops`)** — full stop list with completion state.
- **Stop detail (`/driver/stops/:stopId`)** — Arrive → Unload → POD workflow; completing delivery
  requires a real canvas signature (`SignaturePoint[]`); inline delay report.
- **Logs (`/driver/logs`)** — ELD duty log + 8-day cycle history.
- **Inspection (`/driver/inspection`)** — interactive DVIR checklist with defect notes and history.
- **Earnings (`/driver/earnings`)** — payout breakdown (gross, bonus, deductions) + recent trips.
- **Documents (`/driver/documents`)** — license/medical/endorsement vault with expiry status.
- **Messages (`/driver/messages`)** — live two-way dispatch chat.
- **Performance (`/driver/performance`)** — driver scorecard donut, metrics, 7-day trend.
- **More (`/driver/more`)** — hub for inspection, documents, performance, messages, sign out.

### Added — Design system

- Royal Blue (`#2563EB` light / `#3B82F6` dark) operational accent over Deep Black authority and
  Matte White clarity; all colors via CSS custom properties (zero hardcoded hex in components).
- Inter typography with data-first hierarchy; 8px spacing scale; 4–12px radius system.
- Light/dark via `data-theme` on `<html>`, no-flash bootstrap script, equal quality both modes.
- `ThemeToggle` animation fully contained (`overflow:hidden`, `translateX` indicator only).
- Fleet status tokens drive `StatusPill`, map markers, and filter tabs.
- 7 premium realistic fleet/logistics images.

### Added — Component library

- Primitives: Button, Input, Textarea, Select, SearchInput, Badge, StatusPill, EtaBadge, Toggle,
  Tabs, Tooltip, Modal, ConfirmDialog, Toaster, Skeleton, EmptyState, Avatar, Breadcrumb.
- Shared: Logo (context-aware navigation), ThemeToggle, PageHeader, StatCard, KpiCard (count-up),
  LogoRow (marquee), ImageUploader, Reveal (GSAP scroll-in).
- Charts: BarChart, DonutChart, LinePath (GSAP-animated, reduced-motion aware).
- Specialist: FleetMap (live SVG map), SignaturePad (typed canvas POD), plan gating kit.

### Added — State & data layer

- Stores (Context + `useReducer`): AuthStore, FleetStore (+ `useMockPingSimulator`), ShipmentStore,
  AlertStore, UIStore, SubscriptionStore — all persisted with cross-tab storage sync.
- Pure functions: `geo.ts` (haversine, route distance, ETA, nearest-neighbor optimize, bearing),
  `format.ts` (distance, speed, duration, currency, initials, clamp).
- Mock-to-live API layer with single `VITE_API_URL` swap point; mock JSON for vehicles (8),
  drivers (6), shipments (10), geofences (4), alerts (8), scripted ping paths, reports, and
  full driver/enterprise datasets.
- Typed services: vehicle, driver, shipment, alert, geofence, report, quote, track.

### Added — Testing & governance

- Vitest + React Testing Library suite covering pure geo/format logic, the fleet reducer, and UI
  primitives; coverage scoped to the pure logic + store layer at a 90% threshold.
- Governance files: `.eslintrc.json`, `.prettierrc`, `.gitignore`, `.env.example`, `vercel.json`,
  `tsconfig.json` (+ `tsconfig.node.json`), `CHANGELOG.md`, `README.md`.
- Documentation artifacts: `docs/Parameter_Schema.md` (architecture + backend API contract) and
  `docs/Security_Key_Flow.md` (environment-variable exposure boundary).

### Technical

- Stack: Vite 7 · React 19 · TypeScript 5.9 strict (`noUncheckedIndexedAccess`, `noUnusedLocals`,
  `noUnusedParameters`, `noFallthroughCasesInSwitch`) · Tailwind v4 · React Router DOM v7 · GSAP
  Core + ScrollTrigger · Lucide React · React Hook Form + Zod.
- Hash-routed SPA for robust static hosting; GSAP timelines cleaned up on unmount; reduced-motion
  fallbacks throughout.
- Zero `any`, zero `@ts-ignore`, zero hardcoded hex in components, zero `console` in app code.

### Known constraints (out of scope)

- No backend, database, real GPS telemetry, n8n, payment processing, SSR, or email/SMS sending.
- The TypeScript interfaces in `src/types/` are the handoff contract for the backend team.

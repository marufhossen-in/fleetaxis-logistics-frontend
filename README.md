# FleetAxis — Frontend

**FA-FE-2026-001 · v1.0.0 · Industry 08 — Logistics & Operations**
A production-grade React 19 command center for fleet & shipment tracking — live GPS map,
shipment board, driver mobile portal, and a Free/Pro-tiered enterprise console. **Frontend
only**: the typed interfaces in `src/types/` are the handoff contract for your backend team.

---

## Highlights

- **Public surface** — animated marketing site, dynamic pricing, and **no-auth customer tracking** (`/track/:shipmentId`).
- **Dispatcher console** — live 3-second-ping fleet map, shipment board, alerts, and **Pro-only**
  modules: Advanced Analytics, Route Optimizer, and Compliance/ELD.
- **Driver portal** — mobile-first with ELD/HOS, DVIR inspections, earnings, documents, messaging,
  and **canvas-signature POD capture**.
- **Plan differentiation** — a live Free ⇄ Pro switch drives upgrade walls and gated features.
- **Mock-to-live by design** — one env var (`VITE_API_URL`) swaps bundled JSON for a real API.

---

## Prerequisites

- Node.js ≥ 20 (LTS)
- npm ≥ 10

---

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env        # defaults to mock mode — no server required

# 3. Start the dev server
npm run dev                 # → http://localhost:5173

# 4. Build for production
npm run build               # outputs a single dist/index.html
npm run preview             # preview the production build locally
```

> The production build uses `vite-plugin-singlefile`, so **everything** (JS, CSS, and the seven
> generated images, base64-inlined) is bundled into one self-contained `dist/index.html`.

---

## npm scripts

The repository ships with `dev`, `build`, and `preview`. To enable the full toolchain below,
append these entries to the `"scripts"` block in `package.json` (or run the `npx` equivalents):

```jsonc
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",

    // Add these:
    "type-check": "tsc --noEmit",
    "lint": "eslint src --ext .ts,.tsx",
    "lint:fix": "eslint src --ext .ts,.tsx --fix",
    "format": "prettier --write src",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:ui": "vitest --ui"
  }
}
```

| Task                  | Command                | What it does                                       |
| --------------------- | ---------------------- | -------------------------------------------------- |
| Dev server            | `npm run dev`          | Vite dev server with HMR                           |
| Production build      | `npm run build`        | Vite production build → `dist/`                    |
| Preview build         | `npm run preview`      | Serve the production build locally                 |
| Type-check            | `npm run type-check`   | `tsc --noEmit` (strict, noUncheckedIndexedAccess)  |
| Lint                  | `npm run lint`         | ESLint (TS strict, react-hooks, import/order)      |
| Unit tests            | `npm run test`         | Vitest single run                                  |
| Coverage              | `npm run test:coverage`| Vitest with V8 coverage (90% threshold on pure layer) |

> Without editing `package.json`, run any tool directly, e.g. `npx vitest run --coverage`,
> `npx tsc --noEmit`, or `npx eslint src`.

> **ESLint note:** the included `.eslintrc.json` follows the classic config format. If you install
> ESLint 9 (flat-config default), either pin ESLint 8 or run with `ESLINT_USE_FLAT_CONFIG=false`.

---

## Environment variables

All variables use the `VITE_` prefix and are **public by definition** once bundled. Copy
`.env.example` → `.env`. Never place secrets in a `VITE_` variable.

| Variable                  | Required | Default       | Description                              |
| ------------------------- | -------- | ------------- | ---------------------------------------- |
| `VITE_APP_NAME`           | No       | `FleetAxis`   | App display name                         |
| `VITE_APP_TAGLINE`        | No       | —             | App tagline                              |
| `VITE_API_URL`            | No       | `""`          | API base URL — empty = **mock mode**     |
| `VITE_MAP_STYLE_URL`      | No       | demo tiles    | MapLibre GL style URL                    |
| `VITE_MAP_ACCESS_TOKEN`   | No       | `""`          | MapLibre access token (public)           |
| `VITE_FLAG_LIVE_TRACKING` | No       | `true`        | Enable the mock ping simulator / live map|
| `VITE_FLAG_ROUTE_OPTIMIZE`| No       | `true`        | Enable route-optimization compare        |
| `VITE_FLAG_POD_CAPTURE`   | No       | `true`        | Enable photo + signature POD UI          |
| `VITE_ANALYTICS_URL`      | No       | `""`          | Analytics endpoint                       |
| `VITE_BUILD_DATE`         | No       | —             | Build timestamp (set by CI)              |
| `VITE_BUILD_SHA`          | No       | —             | Commit SHA (set by CI)                   |

**Mock mode (default):** `VITE_API_URL=""` → all services read `src/data/*.json`. No server needed.
**Live mode:** set `VITE_API_URL="https://api.your-domain.com/v1"` → every service call hits real
endpoints with **zero frontend code changes**.

---

## API Integration Guide (for the backend team)

The frontend's TypeScript interfaces **are** the API contract. All protected endpoints expect an
`Authorization: Bearer <token>` header. Every mock JSON file in `src/data/` shows the exact shape
a live endpoint must return.

### Single swap point — `src/lib/api.ts`

```ts
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) return mockFetch<T>(path);          // VITE_API_URL="" → mock JSON
  const res = await fetch(`${BASE}${path}`, {    // BASE set → real API
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}
```

### Endpoint contract

| Endpoint                  | Method | Returns (TS type)       | Mock file                |
| ------------------------- | ------ | ----------------------- | ------------------------ |
| `/vehicles`               | GET    | `Vehicle[]`             | `src/data/vehicles.json` |
| `/drivers`                | GET    | `Driver[]`              | `src/data/drivers.json`  |
| `/shipments`              | GET    | `Shipment[]`            | `src/data/shipments.json`|
| `/shipments/:id/track`    | GET    | `CustomerTrackingView`  | derived client-side      |
| `/geofences`              | GET    | `Geofence[]`            | `src/data/geofences.json`|
| `/alerts`                 | GET    | `OpsAlert[]`            | `src/data/alerts.json`   |
| `/alerts/:id/ack`         | POST   | `void`                  | mock ack                 |
| `/reports`                | GET    | `{ utilization, onTime }` | `src/data/reports.json`|
| `/quote`                  | POST   | `void`                  | mock log                 |

### Realtime telemetry

The live fleet map is driven by store actions, not fetches. The internal `useMockPingSimulator`
dispatches a `SET_PING` action every 3 seconds. To go live, replace that one hook with your
telemetry channel (WebSocket/SSE) dispatching the **same** `{ type: 'SET_PING', ping: GpsPing }`
action — no UI changes required.

```ts
// GpsPing — the only shape your telemetry channel must emit
interface GpsPing {
  vehicleId: string;
  lat: number; lng: number;
  headingDeg: number;   // 0–360
  speedKmh: number;
  at: string;           // ISO-8601
}
```

> Full type definitions live in `src/types/index.ts` and `src/types/enterprise.ts`. See
> `docs/Parameter_Schema.md` for the complete component-tree → data-flow diagram.

---

## Testing

Vitest + React Testing Library, configured in `vitest.config.ts` (separate from `vite.config.ts`
so production builds are unaffected). Coverage is scoped to the pure logic + store layer at a 90%
threshold; page and end-to-end flows are intended for a Playwright suite.

```bash
npx vitest run              # run the suite once
npx vitest run --coverage   # with coverage report
```

Test layout mirrors the spec: `tests/unit/lib` (pure functions), `tests/unit/store` (reducers),
`tests/unit/components` (primitives).

---

## Vercel deployment

```bash
npm i -g vercel
vercel link
vercel          # preview
vercel --prod   # production
```

`vercel.json` already configures the SPA rewrite (`/* → /index.html`), immutable asset caching
(`/assets/*`), and security headers. Set env vars in the Vercel dashboard or:

```bash
vercel env add VITE_API_URL production
vercel env add VITE_MAP_ACCESS_TOKEN production
```

---

## Folder reference

```
src/
├── app-less entry        # main.tsx → App.tsx
├── router.tsx            # route table + ProtectedRoute (role-gated)
├── pages/                # public, auth, payment, dispatch/*, driver*
├── components/           # ui · shared · charts · layout · FleetMap · SignaturePad · plan
├── store/                # providers · FleetStore · SubscriptionStore · hooks
├── lib/                  # api · geo · format
├── types/                # index (core) + enterprise (Pro domain)
├── data/                 # mock JSON + typed driver/enterprise datasets
└── styles/               # tokens.css (design tokens) · consumed by index.css
tests/                    # vitest unit tests
docs/                     # Parameter_Schema.md · Security_Key_Flow.md
```

---

## Documentation artifacts

- **`docs/Parameter_Schema.md`** — architecture diagram description: component tree → Context
  stores → typed services → `request<T>`/`mockFetch<T>` → `src/data/*.json`, with the backend
  API contract reference.
- **`docs/Security_Key_Flow.md`** — environment-variable flow from `.env.example` → Vite build →
  `VITE_` prefix exposure boundary → fetch layer → browser; marks the safe vs. never-commit zones.

---

## Known constraints (out of scope)

❌ Backend / API · ❌ Database · ❌ Real GPS telemetry intake · ❌ Payment processing ·
❌ Server-side rendering · ❌ Email / SMS sending · ❌ n8n workflows.

The typed interfaces in `src/types/` are the handoff contract.

---

*FleetAxis Frontend · FA-FE-2026-001 · v1.0.0 · Generated 2026-08-22*

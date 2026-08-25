# Security & Key Flow — Environment Variable Boundary

> **Artifact:** `docs/Security_Key_Flow.png` (described here as text). Doc FA-FE-2026-001.
> Read this before adding any variable to a `VITE_` slot.

This is a horizontal swim-lane diagram tracing an environment variable from the committed
template, through the Vite build pipeline, across the `VITE_` exposure boundary, into the fetch
service layer, and finally to the browser's network tab — colour-coded by risk.

---

## 1. The flow chain

```
.env.example        ──►   developer .env   ──►   Vite build pipeline   ──►   dist/assets/*.js   ──►   Browser
(committed template)     (real values,           inlines ONLY VITE_ vars        browser-readable       network tab
                          gitignored)            at build time                  (NO secrets here)
                                                       │
                                      ╔════════════════╧════════════════╗
                                      ║      VITE_ PREFIX BOUNDARY       ║
                                      ║   anything past here is PUBLIC    ║
                                      ╚══════════════════════════════════╝
```

**Golden rule:** _If it is in a `VITE_` variable, assume it is public. If it is a secret, it must
live server-side._

---

## 2. Risk zones

### 🟢 GREEN — safe to commit / set in `VITE_`

These are non-sensitive, public configuration. Safe in the repo and in Vercel env vars.

| Variable                  | Why it's safe                            |
| ------------------------- | ---------------------------------------- |
| `VITE_APP_NAME`           | Display string                           |
| `VITE_APP_TAGLINE`        | Display string                           |
| `VITE_MAP_STYLE_URL`      | Public MapLibre style URL                |
| `VITE_FLAG_*`             | UI feature toggles                       |
| `VITE_BUILD_DATE` / `VITE_BUILD_SHA` | Build metadata                |

### 🟠 AMBER — set in CI / Vercel, never in the repo

Public-by-definition but environment-specific. Set them in the Vercel dashboard, not committed.

| Variable                  | Notes                                    |
| ------------------------- | ---------------------------------------- |
| `VITE_API_URL`            | Base URL of your API; empty = mock mode  |
| `VITE_MAP_ACCESS_TOKEN`   | MapLibre **public** token only           |
| `VITE_ANALYTICS_URL`      | Public analytics endpoint                |

### 🔴 RED — NEVER use a `VITE_` prefix

These are secrets. A `VITE_` variable is inlined into client JavaScript and is trivially readable
from the browser. **They must stay server-side** (your API, serverless function, or secrets
manager) and be exchanged for short-lived tokens.

| Secret                        | Where it belongs                          |
| ----------------------------- | ----------------------------------------- |
| GPS provider API secret       | Server — used to pull telemetry server-side |
| Database password / connection string | Server / hosting provider          |
| Webhook signing secret (Zapier, etc.) | Server                             |
| JWT signing secret            | Server — issues short-lived bearer tokens |
| Payment gateway secret key    | Server (this app does NO payment processing) |
| Any OAuth client secret       | Server                                    |

---

## 3. How the boundary is enforced in code

`src/lib/api.ts` is the **only** place that builds outbound requests:

```ts
const BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) return mockFetch<T>(path);     // demo mode — no network
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}
```

- Only `VITE_API_URL` is read. The bearer token for protected endpoints should be obtained from a
  server-issued session (e.g. via `flt.session` after login) and attached as `Authorization:
  Bearer <token>` by the auth middleware — **never** as a static `VITE_` secret.
- `vercel.json` adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, and a locked-down `Permissions-Policy`.

---

## 4. Pre-deploy secret scan

Before promoting to production:

```bash
grep -rEi "service_role|secret|password|api_key|token" dist/ || echo "clean"
```

The `dist/` bundle must contain **no** secrets. If the scan returns anything, a secret leaked into
a `VITE_` variable — remove it and move it server-side.

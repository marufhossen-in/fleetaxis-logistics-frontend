# Parameter Schema — Architecture & Data Flow

> **Artifact:** `docs/Parameter_Schema.png` (described here as text so the Backend Integration Team
> has a copy-pasteable reference). Doc FA-FE-2026-001.

This diagram maps the entire data path: **UI components → Context stores → typed service
functions → `request<T>()` / `mockFetch<T>()` → `src/data/*.json`**, annotated at every hop with
the prop interface flowing *down* and the store action flowing *up*.

---

## 1. Diagram description (top → bottom)

```
                         ┌────────────────────────┐
                         │   AppProviders (root)   │
                         │ UI · Auth · Subscription │
                         │ Fleet · Shipment · Alert│
                         └───────────┬────────────┘
                                     │ (provides context)
              ┌──────────────────────┼──────────────────────┐
              ▼                      ▼                      ▼
      PublicLayout            DispatcherShell           DriverShell
   (Navbar/Footer/Outlet)   (sidebar + topbar)        (mobile bottom-nav)
              │                      │                      │
              ▼                      ▼                      ▼
        Page components ──────────── Feature components ──── UI primitives
   (HomePage, PricingPage,       (FleetMap, ShipmentBoard,  (Button, StatusPill,
    PublicTrackingPage, …)        AlertsPanel, SignaturePad) Charts, Modal)
              │                      │
              ▼                      ▼
        hooks / handlers      hooks / handlers
        (useShipments,         (useFleet, useAlerts,
         trackService)          shipmentService)
              │                      │
              ▼                      ▼
   ┌──────────────────────────────────────────────┐
   │             Context + useReducer stores       │   ← dispatch actions flow UP
   │  FleetStore · ShipmentStore · AlertStore ·    │
   │  AuthStore · UIStore · SubscriptionStore       │
   └──────────────────────┬───────────────────────┘
                          │ store calls typed service
                          ▼
   ┌──────────────────────────────────────────────┐
   │        lib/api.ts — services + request<T>()    │
   │  vehicleService · shipmentService · alertService│
   │  reportService · geofenceService · trackService │
   └──────────────────────┬───────────────────────┘
                          │ BASE = VITE_API_URL
              ┌───────────┴────────────┐
              ▼ (BASE === "")          ▼ (BASE set)
        mockFetch<T>()             fetch(`${BASE}${path}`)
   reads src/data/*.json          hits real REST endpoints
```

**Right panel — stores & persistence (cross-tab sync via the `storage` event):**

| Store              | State held                              | Persist key         | Cross-tab sync |
| ------------------ | --------------------------------------- | ------------------- | -------------- |
| `AuthStore`        | `SessionUser \| null`, status, error    | `flt.session`       | via write effect |
| `SubscriptionStore`| `plan: 'free' \| 'pro'`                 | `flt.subscription`  | ✅ `storage` event |
| `FleetStore`       | `Vehicle[]` + `Record<id, GpsPing>`     | (volatile, seeded)  | ✅ `REPLACE_FROM_STORAGE` |
| `ShipmentStore`    | `Shipment[]`                            | (volatile)          | — |
| `AlertStore`       | `OpsAlert[]`                            | (volatile)          | — |
| `UIStore`          | theme + toast queue                     | `fleetaxis.theme`   | ✅ `storage` event |

**Bottom panel — mock-to-live swap:**

```
VITE_API_URL = ""  ──►  mockFetch<T>()  ──►  src/data/*.json   (default demo)
VITE_API_URL = url ──►  fetch(`${url}${path}`) ──►  real API    (zero code changes)
```

---

## 2. Props flowing DOWN (typed contracts)

Each hop below carries a typed prop interface — these are the shapes backend endpoints must echo.

| Component / hook           | Key prop / input type                  | Source |
| -------------------------- | -------------------------------------- | ------ |
| `FleetMap`                 | `vehicles: Vehicle[]`, `pings: Record<id,GpsPing>`, `geofences: Geofence[]` | store |
| `ShipmentBoard` / cards    | `shipments: Shipment[]`                | store |
| `AlertsPanel` / `AlertCard`| `alerts: OpsAlert[]`                   | store |
| `PublicTrackingPage`       | `view: CustomerTrackingView`           | `trackService.publicTrack` |
| `DriverHomePage`           | `shipments: Shipment[]` → derived stops| store |
| `ReportsPage`              | `UtilizationRow[]`, `OnTimeStat`       | `reportService` |

---

## 3. Actions flowing UP (store dispatches)

| Action                  | Payload                                | Effect |
| ----------------------- | -------------------------------------- | ------ |
| `SET_PING`              | `ping: GpsPing`                        | glides a map marker; **this is the realtime contract** |
| `SET_VEHICLE_STATUS`    | `vehicleId`, `status: VehicleStatus`   | updates vehicle + marker color |
| `UPDATE_STATUS`         | `id`, `status: ShipmentStatus`         | advances shipment lifecycle |
| `ADD_EVENT`             | `id`, `event: DeliveryEvent`           | appends to timeline |
| `ACK` / `ACK_ALL`       | `id?`                                  | marks alert acknowledged |
| `REPLACE_FROM_STORAGE`  | `payload: string` (JSON)               | cross-tab hydration |

---

## 4. Backend API contract (the handoff)

The TypeScript interfaces in `src/types/index.ts` and `src/types/enterprise.ts` **are** the
contract. Each mock file is a worked example of the exact JSON shape.

| Endpoint                  | Method | Returns (TS type)         | Worked example            |
| ------------------------- | ------ | ------------------------- | ------------------------- |
| `/vehicles`               | GET    | `Vehicle[]`               | `src/data/vehicles.json`  |
| `/drivers`                | GET    | `Driver[]`                | `src/data/drivers.json`   |
| `/shipments`              | GET    | `Shipment[]`              | `src/data/shipments.json` |
| `/shipments/:id/track`    | GET    | `CustomerTrackingView`    | derived client-side       |
| `/geofences`              | GET    | `Geofence[]`              | `src/data/geofences.json` |
| `/alerts`                 | GET    | `OpsAlert[]`              | `src/data/alerts.json`    |
| `/alerts/:id/ack`         | POST   | `void`                    | mock ack                  |
| `/reports`                | GET    | `{ utilization: UtilizationRow[]; onTime: OnTimeStat[] }` | `src/data/reports.json` |
| `/quote`                  | POST   | `void`                    | mock log                  |

### Realtime channel (replace the simulator)

The fleet map reacts to `SET_PING` actions, not HTTP. The internal `useMockPingSimulator`
dispatches one every 3 s. Wire your WebSocket/SSE to dispatch the identical action — **no UI
rework**:

```ts
interface GpsPing {
  vehicleId: string;
  lat: number; lng: number;
  headingDeg: number; // 0–360
  speedKmh: number;
  at: string;         // ISO-8601
}
```

---

## 5. Design tokens driving the UI (for parity in server-rendered exports)

Status colours are tokenised in `src/styles/tokens.css` and consumed everywhere:

| Token                | Meaning            |
| -------------------- | ------------------ |
| `--status-active`    | vehicle moving     |
| `--status-idle`      | vehicle idle       |
| `--status-maintenance` | in service        |
| `--status-offline`   | telematics lost    |
| `--ship-transit`     | shipment in transit|
| `--ship-delayed`     | shipment delayed   |
| `--ship-delivered`   | shipment delivered |
| `--ship-failed`      | shipment failed    |

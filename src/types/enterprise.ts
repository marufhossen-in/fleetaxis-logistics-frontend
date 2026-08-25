/* ════════════════════════════════════════════════════════════════════
   FLEETAXIS — Enterprise domain types
   Subscriptions · ELD/HOS · DVIR · Earnings · Documents · Messaging ·
   Performance · Audit · API · Automation · Team · Fuel · Insights
   ════════════════════════════════════════════════════════════════════ */

export type SubscriptionPlan = 'free' | 'pro';

export interface Subscription {
  plan: SubscriptionPlan;
  seats: number;
  vehiclesLimit: number;
  renewsOn: string;
  status: 'trialing' | 'active' | 'canceled';
}

/* ── ELD / Hours of Service ─────────────────────────────────────── */
export type DutyStatus = 'off' | 'sleeper' | 'driving' | 'on-duty';

export interface EldEvent {
  id: string;
  at: string;
  status: DutyStatus;
  label: string;
  minutes: number;
}

export interface EldDay {
  date: string;
  driveMin: number;
  onDutyMin: number;
  remainingDriveMin: number;
  cycleMinUsed: number;
  violation: boolean;
  events: EldEvent[];
}

/* ── Driver Vehicle Inspection Report ───────────────────────────── */
export interface DvirItem {
  id: string;
  label: string;
  ok: boolean;
  note: string | null;
}

export interface DvirReport {
  id: string;
  type: 'pre-trip' | 'post-trip';
  vehicleId: string;
  at: string;
  defectFree: boolean;
  items: DvirItem[];
  signatureName: string;
  status: 'filed' | 'needs-repair';
}

/* ── Earnings ───────────────────────────────────────────────────── */
export interface EarningTrip {
  id: string;
  date: string;
  stops: number;
  miles: number;
  amount: number;
  status: 'paid' | 'pending';
}

export interface EarningsSummary {
  weekLabel: string;
  gross: number;
  trips: number;
  miles: number;
  bonus: number;
  deductions: number;
  payout: number;
}

/* ── Documents ──────────────────────────────────────────────────── */
export type DocStatus = 'valid' | 'expiring' | 'expired';

export interface DriverDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  expiresAt: string | null;
  status: DocStatus;
}

/* ── Messaging ──────────────────────────────────────────────────── */
export interface ChatMessage {
  id: string;
  from: 'dispatch' | 'driver';
  at: string;
  text: string;
}

export interface ChatThread {
  id: string;
  dispatchName: string;
  unread: number;
  messages: ChatMessage[];
}

/* ── Performance scorecard ──────────────────────────────────────── */
export interface DriverScorecard {
  score: number;
  onTimePct: number;
  avgIdleMin: number;
  fuelEfficiencyMpg: number;
  hardEvents: number;
  rank: number;
  totalDrivers: number;
  weeklyTrend: number[];
}

/* ── Signature ──────────────────────────────────────────────────── */
export interface SignaturePoint {
  x: number;
  y: number;
}

/* ── Admin / enterprise governance ──────────────────────────────── */
export interface AuditLogEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  ip: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created: string;
  lastUsed: string | null;
  scopes: string[];
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runs: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Dispatcher' | 'Analyst' | 'Viewer';
  status: 'active' | 'invited';
  lastActive: string;
}

export interface FuelRecord {
  id: string;
  vehicleId: string;
  date: string;
  gallons: number;
  cost: number;
  mpg: number;
}

export interface OpsInsight {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  detail: string;
  metric: string;
}

export interface OptimizeStop {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

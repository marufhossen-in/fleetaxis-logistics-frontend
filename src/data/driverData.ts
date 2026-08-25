import type {
  AuditLogEntry,
  ApiKey,
  AutomationRule,
  ChatThread,
  DriverDocument,
  DriverScorecard,
  DvirReport,
  EarningsSummary,
  EldDay,
  EarningTrip,
  FuelRecord,
  OpsInsight,
  TeamMember,
} from '@/types/enterprise';

const today = new Date('2026-08-22T16:00:00Z');
const iso = (d: Date) => d.toISOString();

export const DRIVER_ID = 'D-101';
export const DRIVER_VEHICLE = 'V-101';

/* ── ELD / Hours of Service (8-day cycle) ───────────────────────── */
export const ELD_DAYS: EldDay[] = Array.from({ length: 8 }).map((_, i) => {
  const d = new Date(today);
  d.setDate(d.getDate() - (7 - i));
  const isToday = i === 7;
  const driveMin = isToday ? 312 : Math.round(280 + Math.sin(i) * 60);
  const onDutyMin = driveMin + Math.round(60 + Math.random() * 40);
  return {
    date: d.toISOString().slice(0, 10),
    driveMin,
    onDutyMin,
    remainingDriveMin: Math.max(0, 660 - driveMin),
    cycleMinUsed: 3600 + i * 400,
    violation: driveMin > 660,
    events: isToday
      ? [
          { id: 'e1', at: iso(new Date(d.getTime() + 6 * 3600_000)), status: 'on-duty' as const, label: 'On duty — pre-trip', minutes: 18 },
          { id: 'e2', at: iso(new Date(d.getTime() + 6.3 * 3600_000)), status: 'driving' as const, label: 'Driving — I-90 W', minutes: 184 },
          { id: 'e3', at: iso(new Date(d.getTime() + 9.4 * 3600_000)), status: 'on-duty' as const, label: 'On duty — unload SHP-1044', minutes: 42 },
          { id: 'e4', at: iso(new Date(d.getTime() + 10.1 * 3600_000)), status: 'driving' as const, label: 'Driving — Harbor Plaza', minutes: 128 },
        ]
      : [
          { id: `e${i}a`, at: iso(d), status: 'driving' as const, label: 'Driving', minutes: driveMin },
          { id: `e${i}b`, at: iso(d), status: 'on-duty' as const, label: 'On duty', minutes: onDutyMin - driveMin },
        ],
  };
});

export const DVIR_REPORTS: DvirReport[] = [
  {
    id: 'DVR-22',
    type: 'pre-trip',
    vehicleId: 'V-101',
    at: '2026-08-22T06:12:00Z',
    defectFree: false,
    status: 'needs-repair',
    signatureName: 'Marcus Reyes',
    items: [
      { id: 'i1', label: 'Brakes / air system', ok: true, note: null },
      { id: 'i2', label: 'Steering mechanism', ok: true, note: null },
      { id: 'i3', label: 'Tires & pressure', ok: true, note: null },
      { id: 'i4', label: 'Lights & reflectors', ok: false, note: 'Right trailer tail light flickering' },
      { id: 'i5', label: 'Coupling devices', ok: true, note: null },
      { id: 'i6', label: 'Windshield wipers', ok: true, note: null },
    ],
  },
  {
    id: 'DVR-21',
    type: 'post-trip',
    vehicleId: 'V-101',
    at: '2026-08-21T17:48:00Z',
    defectFree: true,
    status: 'filed',
    signatureName: 'Marcus Reyes',
    items: [
      { id: 'i1', label: 'Brakes / air system', ok: true, note: null },
      { id: 'i2', label: 'Steering mechanism', ok: true, note: null },
      { id: 'i3', label: 'Tires & pressure', ok: true, note: null },
      { id: 'i4', label: 'Lights & reflectors', ok: true, note: null },
    ],
  },
];

export const EARNINGS: EarningsSummary = {
  weekLabel: 'Aug 16 – Aug 22',
  gross: 2148,
  trips: 14,
  miles: 2310,
  bonus: 180,
  deductions: 214,
  payout: 2114,
};

export const EARNING_TRIPS: EarningTrip[] = [
  { id: 'T-552', date: '2026-08-22', stops: 4, miles: 198, amount: 312, status: 'pending' },
  { id: 'T-551', date: '2026-08-21', stops: 6, miles: 312, amount: 468, status: 'paid' },
  { id: 'T-550', date: '2026-08-20', stops: 3, miles: 144, amount: 224, status: 'paid' },
  { id: 'T-549', date: '2026-08-19', stops: 5, miles: 268, amount: 402, status: 'paid' },
  { id: 'T-548', date: '2026-08-18', stops: 4, miles: 210, amount: 318, status: 'paid' },
];

export const DRIVER_DOCS: DriverDocument[] = [
  { id: 'DOC-1', name: 'Commercial Driver License (CDL-A)', type: 'License', uploadedAt: '2024-03-12', expiresAt: '2027-03-12', status: 'valid' },
  { id: 'DOC-2', name: 'Medical Examiner Certificate', type: 'Medical', uploadedAt: '2025-09-01', expiresAt: '2026-09-04', status: 'expiring' },
  { id: 'DOC-3', name: 'Hazmat Endorsement', type: 'Endorsement', uploadedAt: '2024-06-20', expiresAt: '2027-06-20', status: 'valid' },
  { id: 'DOC-4', name: 'Vehicle Registration — V-101', type: 'Registration', uploadedAt: '2026-01-05', expiresAt: '2026-12-31', status: 'valid' },
  { id: 'DOC-5', name: 'Insurance Card', type: 'Insurance', uploadedAt: '2025-02-18', expiresAt: '2026-01-31', status: 'expired' },
];

export const CHAT_THREAD: ChatThread = {
  id: 'TH-1',
  dispatchName: 'Priya Nair · Dispatch',
  unread: 1,
  messages: [
    { id: 'm1', from: 'dispatch', at: '2026-08-22T14:02:00Z', text: 'Morning Marcus — SHP-1043 is running 42 min behind. Customer has been notified.' },
    { id: 'm2', from: 'driver', at: '2026-08-22T14:05:00Z', text: 'Copy that. Heavy congestion on I-90, should clear in 20.' },
    { id: 'm3', from: 'dispatch', at: '2026-08-22T15:31:00Z', text: 'Reassigned SHP-1050 to you — pickup ready at Central Depot.' },
    { id: 'm4', from: 'dispatch', at: '2026-08-22T15:48:00Z', text: 'Pre-trip DVIR flagged a tail light. Shop slot booked for 18:00.' },
  ],
};

export const SCORECARD: DriverScorecard = {
  score: 94,
  onTimePct: 97.2,
  avgIdleMin: 11,
  fuelEfficiencyMpg: 7.1,
  hardEvents: 2,
  rank: 3,
  totalDrivers: 42,
  weeklyTrend: [88, 90, 89, 92, 91, 94, 94],
};

export const FUEL_RECORDS: FuelRecord[] = [
  { id: 'F-1', vehicleId: 'V-101', date: '2026-08-22', gallons: 78, cost: 281, mpg: 7.2 },
  { id: 'F-2', vehicleId: 'V-102', date: '2026-08-22', gallons: 64, cost: 230, mpg: 7.6 },
  { id: 'F-3', vehicleId: 'V-103', date: '2026-08-21', gallons: 91, cost: 328, mpg: 6.8 },
  { id: 'F-4', vehicleId: 'V-104', date: '2026-08-21', gallons: 55, cost: 198, mpg: 7.9 },
  { id: 'F-5', vehicleId: 'V-101', date: '2026-08-20', gallons: 82, cost: 295, mpg: 7.0 },
];

export const INSIGHTS: OpsInsight[] = [
  { id: 'IN-1', severity: 'critical', title: 'V-103 exceeds drive limit', detail: 'Driver projected to breach 11-hour drive window in 38 min if route continues.', metric: '−38 min' },
  { id: 'IN-2', severity: 'warning', title: 'Fuel efficiency dropping', detail: 'Fleet MPG down 4.2% week-over-week. V-103 and V-107 underperforming.', metric: '−4.2%' },
  { id: 'IN-3', severity: 'info', title: 'Route optimization available', detail: 'SHP-1050 can save 14 km by resequencing stops via nearest-neighbor.', metric: '−14 km' },
  { id: 'IN-4', severity: 'warning', title: 'Maintenance cluster forming', detail: '3 vehicles within 5,000 mi of service interval — schedule proactively.', metric: '3 vehicles' },
];

export const AUDIT_LOG: AuditLogEntry[] = [
  { id: 'A1', at: '2026-08-22T15:48:00Z', actor: 'priya@fleetaxis.io', action: 'Updated notification preferences', ip: '73.11.20.4' },
  { id: 'A2', at: '2026-08-22T14:22:00Z', actor: 'api-key:fa_prod_8f2a', action: 'GET /vehicles (rate-limited)', ip: '—' },
  { id: 'A3', at: '2026-08-22T11:05:00Z', actor: 'marcus@fleetaxis.io', action: 'Filed DVIR DVR-22 (needs repair)', ip: '73.11.20.4' },
  { id: 'A4', at: '2026-08-22T09:14:00Z', actor: 'system', action: 'Automation "Geofence breach → alert" fired 3×', ip: '—' },
  { id: 'A5', at: '2026-08-21T18:30:00Z', actor: 'admin@fleetaxis.io', action: 'Invited analyst@fleetaxis.io', ip: '73.11.20.4' },
];

export const API_KEYS: ApiKey[] = [
  { id: 'K1', name: 'Production telemetry', prefix: 'fa_prod_8f2a', created: '2026-02-11', lastUsed: '2026-08-22T14:22:00Z', scopes: ['vehicles:read', 'pings:write'] },
  { id: 'K2', name: 'BI warehouse sync', prefix: 'fa_prod_3c91', created: '2026-04-02', lastUsed: '2026-08-22T03:00:00Z', scopes: ['reports:read'] },
  { id: 'K3', name: 'Staging sandbox', prefix: 'fa_test_b710', created: '2026-06-18', lastUsed: null, scopes: ['vehicles:read'] },
];

export const AUTOMATION_RULES: AutomationRule[] = [
  { id: 'R1', name: 'Geofence breach → alert', trigger: 'Vehicle exits delivery geofence', action: 'Create critical alert + SMS dispatcher', enabled: true, runs: 142 },
  { id: 'R2', name: 'Delay threshold', trigger: 'Shipment delay > 30 min', action: 'Notify customer + escalate', enabled: true, runs: 88 },
  { id: 'R3', name: 'Idle > 20 min', trigger: 'Vehicle idle 20+ minutes', action: 'Flag for re-dispatch', enabled: false, runs: 31 },
  { id: 'R4', name: 'Maintenance nearing', trigger: 'Mileage within 5,000 of interval', action: 'Auto-create work order', enabled: true, runs: 12 },
];

export const TEAM_MEMBERS: TeamMember[] = [
  { id: 'U1', name: 'Elena Marsh', email: 'elena@fleetaxis.io', role: 'Owner', status: 'active', lastActive: '2 min ago' },
  { id: 'U2', name: 'Priya Nair', email: 'priya@fleetaxis.io', role: 'Dispatcher', status: 'active', lastActive: '14 min ago' },
  { id: 'U3', name: 'Ravi Anand', email: 'ravi@fleetaxis.io', role: 'Admin', status: 'active', lastActive: '1 hr ago' },
  { id: 'U4', name: 'Sara Lindqvist', email: 'sara@fleetaxis.io', role: 'Analyst', status: 'invited', lastActive: '—' },
];

export const OPTIMIZE_STOPS = [
  { id: 'depot', label: 'Central Depot', lat: 41.88, lng: -87.64 },
  { id: 's1', label: 'SHP-1041 · Gary', lat: 41.795, lng: -87.56 },
  { id: 's2', label: 'SHP-1047 · Skokie', lat: 41.88, lng: -87.65 },
  { id: 's3', label: 'SHP-1050 · Rockford', lat: 41.918, lng: -87.72 },
  { id: 's4', label: 'SHP-1045 · Elgin', lat: 41.9, lng: -87.6 },
  { id: 's5', label: 'SHP-1044 · Schaumburg', lat: 41.918, lng: -87.69 },
];

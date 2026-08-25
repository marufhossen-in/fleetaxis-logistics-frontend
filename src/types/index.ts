/* ════════════════════════════════════════════════════════════════════
   FLEETAXIS — Domain Types · zero `any` · mock-safe
   ════════════════════════════════════════════════════════════════════ */

export type VehicleStatus = 'active' | 'idle' | 'maintenance' | 'offline';

export interface Vehicle {
  id: string;
  plate: string;
  makeModel: string;
  driverId: string | null;
  status: VehicleStatus;
  mileage: number;
  maintenanceDueMiles: number | null;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GpsPing {
  vehicleId: string;
  lat: number;
  lng: number;
  headingDeg: number;
  speedKmh: number;
  at: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  vehicleId: string | null;
  shiftStart: string;
  shiftEnd: string;
}

export type FleetKpiId = 'activeDeliveries' | 'onTimePct' | 'fleetUtilPct';

export interface FleetKpi {
  id: FleetKpiId;
  label: string;
  value: number;
  format: 'integer' | 'pct';
  deltaPct: number | null;
}

export interface TrustLogo {
  id: string;
  label: string;
}

export interface CaseStudyStat {
  label: string;
  value: string;
  context: string;
}

export interface QuoteRequest {
  company: string;
  contactName: string;
  email: string;
  fleetSize: string;
  message: string;
}

/* ── Shipments ─────────────────────────────────────────────── */
export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export type ShipmentStatus =
  | 'pending'
  | 'picked-up'
  | 'in-transit'
  | 'delayed'
  | 'delivered'
  | 'failed';

export type ShipmentStatusFilter = 'all' | ShipmentStatus;

export interface RoutePoint {
  lat: number;
  lng: number;
  label?: string;
}

export type DeliveryEventKind =
  | 'pickup'
  | 'arrive-geofence'
  | 'depart-geofence'
  | 'delay'
  | 'delivered'
  | 'failed'
  | 'note';

export interface DeliveryEvent {
  id: string;
  at: string;
  kind: DeliveryEventKind;
  summary: string;
}

export interface Shipment {
  id: string;
  reference: string;
  origin: Address;
  destination: Address;
  route: RoutePoint[];
  status: ShipmentStatus;
  vehicleId: string | null;
  pickupEta: string | null;
  deliveryEta: string | null;
  actualDeliveryAt: string | null;
  delayMinutes: number | null;
  events: DeliveryEvent[];
}

export interface CustomerTrackingView {
  reference: string;
  status: ShipmentStatus;
  destination: Address;
  currentLocation: GpsPing | null;
  distanceToDestinationKm: number;
  etaMinutes: number | null;
  delayMinutes: number | null;
  events: DeliveryEvent[];
}

/* ── Alerts ────────────────────────────────────────────────── */
export type AlertKind = 'idle' | 'delay' | 'geofence-exit' | 'maintenance-due';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface OpsAlert {
  id: string;
  kind: AlertKind;
  severity: AlertSeverity;
  vehicleId: string | null;
  shipmentId: string | null;
  message: string;
  at: string;
  acked: boolean;
}

/* ── Geofences ─────────────────────────────────────────────── */
export interface Geofence {
  id: string;
  name: string;
  kind: 'depot' | 'delivery-zone';
  center: Coordinates;
  radiusM: number;
}

/* ── Reports ───────────────────────────────────────────────── */
export interface UtilizationRow {
  day: string;
  vehicleId: string;
  activeHours: number;
  totalHours: number;
}

export interface OnTimeStat {
  window: '7d' | '30d';
  onTimePct: number;
  avgDelayMin: number;
  deliveries: number;
}

/* ── Auth & Users ──────────────────────────────────────────── */
export type UserRole = 'dispatcher' | 'driver';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company: string;
}

/* ── Pricing & Payment ─────────────────────────────────────── */
export type PlanId = 'starter' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'annual';

export interface Plan {
  id: PlanId;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  highlighted: boolean;
  cta: string;
}

export interface PaymentFormState {
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  billingAddress: string;
  city: string;
  state: string;
  zip: string;
  loading: boolean;
  error: string | null;
}

export interface PaymentSuccessData {
  orderId: string;
  plan: Plan;
  billingCycle: BillingCycle;
  totalCharged: number;
  confirmedAt: string;
  email: string;
}

/* ── Profile & Settings ────────────────────────────────────── */
export interface ProfileForm {
  displayName: string;
  email: string;
  phone: string;
  title: string;
  company: string;
  bio: string;
  licenseNumber: string;
  vehicleId: string | null;
  avatarUrl: string | null;
}

export interface AccountSettings {
  language: string;
  timezone: string;
  dateFormat: string;
  currency: string;
}

export interface NotificationSettings {
  emailNewAlert: boolean;
  emailDelayThreshold: boolean;
  emailDailyReport: boolean;
  smsNewAlert: boolean;
  smsDelayThreshold: boolean;
  pushNotifications: boolean;
  weeklyReport: boolean;
  geofenceAlerts: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: '15m' | '30m' | '1h' | '4h' | '8h';
  loginAlerts: boolean;
  deviceManagement: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'dispatchers-only' | 'private';
  showEmail: boolean;
  showPhone: boolean;
  dataRetentionDays: number;
}

export interface AppearanceSettings {
  theme: 'light' | 'dark' | 'system';
  compactMode: boolean;
  fontSize: 'sm' | 'md' | 'lg';
  mapStyle: 'satellite' | 'road' | 'hybrid';
}

export interface IntegrationSettings {
  gpsProviderConnected: boolean;
  gpsProvider: 'samsara' | 'geotab' | 'custom' | 'none';
  calendarSync: boolean;
  calendarProvider: 'google' | 'outlook' | 'none';
  zapierWebhook: string | null;
}

export interface BillingSettings {
  plan: PlanId;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  paymentMethodLast4: string | null;
}

export interface Option {
  value: string;
  label: string;
}

/* ── Driver portal ─────────────────────────────────────────── */
export type StopStatus = 'pending' | 'en-route' | 'arrived' | 'delivered' | 'failed';
export type TimeSlot = '8am-12pm' | '12pm-4pm' | '4pm-7pm';

export interface StopLite {
  id: string;
  shipmentId: string;
  reference: string;
  address: string;
  window: string;
  status: StopStatus;
  distanceKm: number;
  etaMin: number | null;
  customerName: string;
}

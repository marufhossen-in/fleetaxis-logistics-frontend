import { useEffect } from 'react';
import {
  HashRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { DispatcherShell, DriverShell, PublicLayout } from '@/components/layout';
import { useAuth, useUI } from '@/store/providers';
import type { UserRole } from '@/types';

import HomePage from '@/pages/HomePage';
import PricingPage from '@/pages/PricingPage';
import PublicTrackingPage from '@/pages/PublicTrackingPage';
import { AboutPage, FeaturesPage, HelpPage, NotFoundPage } from '@/pages/public-pages';
import { LoginPage, SignupPage } from '@/pages/auth';
import { PaymentPage, PaymentSuccessPage } from '@/pages/payment';
import { DriverHomePage, StopDetailPage } from '@/pages/driver';
import {
  DriverMorePage,
  DocumentsPage,
  DvirPage,
  EarningsPage,
  EldLogsPage,
  MessagesPage,
  PerformancePage,
  StopsListPage,
} from '@/pages/driver-more';
import AlertsPage from '@/pages/dispatch/AlertsPage';
import AnalyticsPage from '@/pages/dispatch/AnalyticsPage';
import CompliancePage from '@/pages/dispatch/CompliancePage';
import FleetPage from '@/pages/dispatch/FleetPage';
import OptimizePage from '@/pages/dispatch/OptimizePage';
import ReportsPage from '@/pages/dispatch/ReportsPage';
import SettingsPage from '@/pages/dispatch/SettingsPage';
import ShipmentsPage from '@/pages/dispatch/ShipmentsPage';
import { DispatcherProfilePage, NotificationsPage } from '@/pages/dispatch/account';

function RoleMismatch({ message }: { message: string }) {
  const { addToast } = useUI();
  const navigate = useNavigate();
  useEffect(() => {
    addToast('warning', message);
    navigate('/', { replace: true });
  }, [message, addToast, navigate]);
  return null;
}

function ProtectedRoute({ role }: { role?: UserRole }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (role && user.role !== role) {
    const message =
      role === 'dispatcher'
        ? 'Access restricted to dispatchers.'
        : 'The driver portal is for driver accounts.';
    return <RoleMismatch message={message} />;
  }
  return <Outlet />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppRouter() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        {/* public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/track/:shipmentId" element={<PublicTrackingPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* auth */}
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/signup" element={<SignupPage />} />

        {/* payment — any authenticated user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/payment/success" element={<PaymentSuccessPage />} />
        </Route>

        {/* dispatcher profile — full-screen, no shell chrome */}
        <Route element={<ProtectedRoute role="dispatcher" />}>
          <Route path="/dispatch/profile" element={<DispatcherProfilePage />} />
        </Route>

        {/* dispatcher console */}
        <Route element={<ProtectedRoute role="dispatcher" />}>
          <Route element={<DispatcherShell />}>
            <Route path="/dispatch" element={<FleetPage />} />
            <Route path="/dispatch/shipments" element={<ShipmentsPage />} />
            <Route path="/dispatch/alerts" element={<AlertsPage />} />
            <Route path="/dispatch/analytics" element={<AnalyticsPage />} />
            <Route path="/dispatch/optimize" element={<OptimizePage />} />
            <Route path="/dispatch/compliance" element={<CompliancePage />} />
            <Route path="/dispatch/reports" element={<ReportsPage />} />
            <Route path="/dispatch/settings" element={<SettingsPage />} />
            <Route path="/dispatch/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        {/* driver portal */}
        <Route element={<ProtectedRoute role="driver" />}>
          <Route element={<DriverShell />}>
            <Route path="/driver" element={<DriverHomePage />} />
            <Route path="/driver/stops" element={<StopsListPage />} />
            <Route path="/driver/stops/:stopId" element={<StopDetailPage />} />
            <Route path="/driver/logs" element={<EldLogsPage />} />
            <Route path="/driver/inspection" element={<DvirPage />} />
            <Route path="/driver/earnings" element={<EarningsPage />} />
            <Route path="/driver/documents" element={<DocumentsPage />} />
            <Route path="/driver/messages" element={<MessagesPage />} />
            <Route path="/driver/performance" element={<PerformancePage />} />
            <Route path="/driver/more" element={<DriverMorePage />} />
          </Route>
        </Route>
      </Routes>
    </HashRouter>
  );
}

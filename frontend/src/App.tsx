import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { NAV_ITEMS } from '@/config/navigation';
import { ProtectedRoute, PublicOnlyRoute } from '@/features/auth/RouteGuards';
import { AppLayout } from '@/layouts/AppLayout';
import { AppointmentDetailPage } from '@/pages/appointments/AppointmentDetailPage';
import { AppointmentFormPage } from '@/pages/appointments/AppointmentFormPage';
import { AppointmentsPage } from '@/pages/appointments/AppointmentsPage';
import { CustomerFormPage } from '@/pages/customers/CustomerFormPage';
import { CustomerListPage } from '@/pages/customers/CustomerListPage';
import { CustomerProfilePage } from '@/pages/customers/CustomerProfilePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CheckInPage } from '@/pages/job-cards/CheckInPage';
import { JobCardDetailPage } from '@/pages/job-cards/JobCardDetailPage';
import { JobCardPrintPage } from '@/pages/job-cards/JobCardPrintPage';
import { JobCardsPage } from '@/pages/job-cards/JobCardsPage';
import { LoginPage } from '@/pages/LoginPage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SetupPage } from '@/pages/SetupPage';
import { VehicleFormPage } from '@/pages/vehicles/VehicleFormPage';
import { VehicleListPage } from '@/pages/vehicles/VehicleListPage';
import { VehicleProfilePage } from '@/pages/vehicles/VehicleProfilePage';

const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/setup', element: <SetupPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      // Outside the app layout, so nothing but the document is printed.
      { path: '/job-cards/:id/print', element: <JobCardPrintPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '/customers', element: <CustomerListPage /> },
          { path: '/customers/new', element: <CustomerFormPage /> },
          { path: '/customers/:id', element: <CustomerProfilePage /> },
          { path: '/customers/:id/edit', element: <CustomerFormPage /> },
          { path: '/vehicles', element: <VehicleListPage /> },
          { path: '/vehicles/new', element: <VehicleFormPage /> },
          { path: '/vehicles/:id', element: <VehicleProfilePage /> },
          { path: '/vehicles/:id/edit', element: <VehicleFormPage /> },
          { path: '/appointments', element: <AppointmentsPage /> },
          { path: '/appointments/new', element: <AppointmentFormPage /> },
          { path: '/appointments/:id', element: <AppointmentDetailPage /> },
          { path: '/appointments/:id/edit', element: <AppointmentFormPage /> },
          { path: '/job-cards', element: <JobCardsPage /> },
          { path: '/job-cards/new', element: <CheckInPage /> },
          { path: '/job-cards/:id', element: <JobCardDetailPage /> },
          ...NAV_ITEMS.filter((item) => item.summary).map((item) => ({
            path: item.path,
            element: <ModulePlaceholderPage item={item} />,
          })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}

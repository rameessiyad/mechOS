import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { NAV_ITEMS } from '@/config/navigation';
import { ProtectedRoute, PublicOnlyRoute } from '@/features/auth/RouteGuards';
import { AppLayout } from '@/layouts/AppLayout';
import { CustomerFormPage } from '@/pages/customers/CustomerFormPage';
import { CustomerListPage } from '@/pages/customers/CustomerListPage';
import { CustomerProfilePage } from '@/pages/customers/CustomerProfilePage';
import { DashboardPage } from '@/pages/DashboardPage';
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

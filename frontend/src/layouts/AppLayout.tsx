import { Outlet, useLocation } from 'react-router';
import { Alert } from '@/components/feedback/States';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useLogout } from '@/features/auth/session';
import { AppSidebar } from './AppSidebar';
import { TopNav } from './TopNav';

const sidebarWasCollapsed = () => document.cookie.includes('sidebar_state=false');

export function AppLayout() {
  const logout = useLogout();
  const { pathname } = useLocation();

  return (
    <SidebarProvider defaultOpen={!sidebarWasCollapsed()}>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <TopNav onLogout={() => logout.mutate()} loggingOut={logout.isPending} />
        <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {logout.isError && (
            <div className="mb-4">
              <Alert tone="error">You are still signed in. Log out failed because the server could not be reached.</Alert>
            </div>
          )}
          {/* Keyed by path so each page eases in; query-string changes do not remount. */}
          <div key={pathname} className="animate-in duration-300 fade-in-0 slide-in-from-bottom-1">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

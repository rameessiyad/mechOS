import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorState, FullScreenLoader } from '@/components/feedback/States';
import { useSession } from './session';

function useGuardState() {
  const session = useSession();
  // A failed background refetch must not throw away a session we already hold.
  const pending = session.data === undefined;
  const fallback = !pending ? null : session.isError ? (
    <div className="grid min-h-svh place-items-center p-6">
      <ErrorState error={session.error} onRetry={() => void session.refetch()} />
    </div>
  ) : (
    <FullScreenLoader />
  );
  return { user: session.data, fallback };
}

export function ProtectedRoute() {
  const location = useLocation();
  const { user, fallback } = useGuardState();
  if (fallback) return fallback;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const location = useLocation();
  const { user, fallback } = useGuardState();
  if (fallback) return fallback;
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? '/dashboard'} replace />;
  }
  return <Outlet />;
}

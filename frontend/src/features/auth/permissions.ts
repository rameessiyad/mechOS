import { useCurrentUser } from './session';

// Mirrors backend/src/common/roles.ts. The API enforces these; this only hides controls.
export function usePermissions() {
  const { role } = useCurrentUser();
  return {
    canEdit: role === 'OWNER' || role === 'ADMIN' || role === 'SERVICE_ADVISOR',
    canDelete: role === 'OWNER' || role === 'ADMIN',
  };
}

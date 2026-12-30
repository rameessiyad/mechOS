export type UserRole =
  | 'OWNER'
  | 'ADMIN'
  | 'SERVICE_ADVISOR'
  | 'MECHANIC'
  | 'ACCOUNTANT'
  | 'INVENTORY_MANAGER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  OWNER: 'Owner',
  ADMIN: 'Administrator',
  SERVICE_ADVISOR: 'Service advisor',
  MECHANIC: 'Mechanic',
  ACCOUNTANT: 'Accountant',
  INVENTORY_MANAGER: 'Inventory manager',
};

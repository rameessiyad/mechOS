import {
  BarChart3,
  Boxes,
  CalendarDays,
  Car,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ReceiptText,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  UsersRound,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  title: string;
  path: string;
  icon: LucideIcon;
  /** Present for modules that are not built yet. */
  summary?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Front desk',
    items: [
      { title: 'Customers', path: '/customers', icon: Users, summary: 'Customer profiles, contact details and service history.' },
      { title: 'Vehicles', path: '/vehicles', icon: Car, summary: 'Cars and bikes, registration details and their owners.' },
      { title: 'Appointments', path: '/appointments', icon: CalendarDays, summary: 'Service bookings and the workshop calendar.' },
    ],
  },
  {
    label: 'Workshop floor',
    items: [
      { title: 'Job Cards', path: '/job-cards', icon: ClipboardList, summary: 'Work orders from vehicle check-in to delivery.' },
      { title: 'Estimates', path: '/estimates', icon: FileText, summary: 'Cost estimates and customer approvals.' },
      { title: 'Services', path: '/services', icon: Wrench, summary: 'Your service catalogue and labour rates.' },
    ],
  },
  {
    label: 'Stock',
    items: [
      { title: 'Inventory', path: '/inventory', icon: Boxes, summary: 'Spare parts, stock levels and reorder alerts.' },
      { title: 'Purchases', path: '/purchases', icon: ShoppingCart, summary: 'Purchase orders and incoming stock.' },
      { title: 'Suppliers', path: '/suppliers', icon: Truck, summary: 'Supplier contacts and purchase history.' },
    ],
  },
  {
    label: 'Business',
    items: [
      { title: 'Invoices', path: '/invoices', icon: ReceiptText, summary: 'Customer billing and GST invoices.' },
      { title: 'Payments', path: '/payments', icon: Wallet, summary: 'Receipts, outstanding balances and payment modes.' },
      { title: 'Mechanics & Staff', path: '/staff', icon: UsersRound, summary: 'Staff accounts, roles and work assignment.' },
      { title: 'Reports', path: '/reports', icon: BarChart3, summary: 'Revenue, workload and stock reporting.' },
      { title: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

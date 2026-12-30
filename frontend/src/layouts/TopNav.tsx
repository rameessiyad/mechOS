import { Bell, ChevronDown, LogOut, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { NAV_ITEMS } from '@/config/navigation';
import { useCurrentUser } from '@/features/auth/session';
import { ROLE_LABELS } from '@/features/auth/types';
import { ThemeToggle } from '@/features/theme/ThemeToggle';

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

export function TopNav({ onLogout, loggingOut }: { onLogout: () => void; loggingOut: boolean }) {
  const { pathname } = useLocation();
  const user = useCurrentUser();
  const section = NAV_ITEMS.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));
  const title = section?.title ?? 'Not found';
  const rest = section ? pathname.slice(section.path.length + 1) : '';
  const leaf = rest === 'new' ? 'New' : rest.endsWith('/edit') ? 'Edit' : rest ? 'Details' : null;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="size-9" />
      <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-5" />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="hidden sm:inline-flex">MechOS</BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          {leaf && section && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={section.path}>{title}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium">{leaf ?? title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">Notifications are not available yet.</p>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="ml-1 h-11 gap-2.5 px-2 text-foreground" aria-label="Account menu">
              <Avatar className="size-8">
                <AvatarFallback className="bg-action text-xs font-semibold text-action-foreground">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-40 text-left leading-tight md:grid">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs font-normal text-muted-foreground">{ROLE_LABELS[user.role]}</span>
              </span>
              <ChevronDown className="hidden text-muted-foreground md:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="grid gap-0.5">
              <span className="truncate">{user.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
              <span className="text-xs font-normal text-highlight">{ROLE_LABELS[user.role]}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" disabled={loggingOut} onSelect={onLogout}>
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

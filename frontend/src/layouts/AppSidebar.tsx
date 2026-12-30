import { Link, useLocation } from 'react-router';
import { Logo, LogoMark } from '@/components/brand/Logo';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import { NAV_GROUPS } from '@/config/navigation';

export function AppSidebar() {
  const { pathname } = useLocation();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed' && !isMobile;
  const closeOnMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3 group-data-[collapsible=icon]:px-2">
        <Link to="/dashboard" aria-label="MechOS dashboard" onClick={closeOnMobile}>
          {collapsed ? <LogoMark /> : <Logo />}
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-2">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="text-[0.68rem] tracking-[0.14em] uppercase">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                  return (
                    <SidebarMenuItem key={item.path}>
                      {active && <span aria-hidden="true" className="absolute inset-y-1.5 -left-2 w-[3px] rounded-r-full bg-highlight group-data-[collapsible=icon]:-left-2" />}
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title} className="h-9 data-[active=true]:[&>svg]:text-highlight">
                        <Link to={item.path} onClick={closeOnMobile} aria-current={active ? 'page' : undefined}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

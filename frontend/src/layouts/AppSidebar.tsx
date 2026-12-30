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
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Link to="/dashboard" aria-label="MechOS dashboard" onClick={closeOnMobile} className="w-fit rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {collapsed ? <LogoMark /> : <Logo />}
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-3 group-data-[collapsible=icon]:overflow-y-auto">
        {NAV_GROUPS.map((group, index) => (
          <SidebarGroup key={group.label} className="px-3 py-1.5">
            {/* Collapsed, the labels are hidden, so a rule separates the groups instead. */}
            {collapsed && index > 0 && <span aria-hidden="true" className="mx-auto mb-3 h-px w-6 bg-sidebar-border" />}
            {!collapsed && (
              <SidebarGroupLabel className="h-6 px-3 text-[0.66rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">{group.label}</SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="h-9 px-3 font-medium data-[active=true]:bg-linear-to-r data-[active=true]:from-primary/14 dark:data-[active=true]:from-primary/25 data-[active=true]:to-primary/6 data-[active=true]:font-semibold data-[active=true]:ring-1 data-[active=true]:ring-primary/25 data-[active=true]:ring-inset [&>svg]:size-[1.15rem] data-[active=true]:[&>svg]:text-highlight"
                      >
                        <Link to={item.path} onClick={closeOnMobile} aria-current={active ? 'page' : undefined}>
                          <item.icon />
                          {collapsed ? (
                            <span className="sr-only">{item.title}</span>
                          ) : (
                            <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                              <span className="truncate">{item.title}</span>
                              {item.summary && <span className="text-[0.65rem] font-medium text-muted-foreground">Soon</span>}
                            </span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                      {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-highlight shadow-neon group-data-[collapsible=icon]:-left-3" />}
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

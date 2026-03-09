import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  Bot,
  Settings,
  LogOut,
  User,
  Menu,
  BarChart3,
  MessageSquare,
  Users,
  Sparkles,
  Workflow,
  Send,
  Wrench,
  PanelLeftClose,
  PanelLeft,
  Shield,
  HelpCircle,
  FileCode2,
  Building2,
  Crown,
  ChevronRight,
} from "lucide-react";
import { useAdminRole } from "@/hooks/use-whitelabel";
import { Logo, LogoMark } from "@/components/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { isSystemAdmin, isSuperAdmin, isPartnerAdmin } = useAdminRole();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const navigation: NavSection[] = [
    {
      items: [
        { name: "Analytics", href: "/", icon: BarChart3 },
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Custom Dashboards", href: "/custom-dashboards", icon: LayoutDashboard },
      ],
    },
    {
      title: "Engage",
      items: [
        { name: "Inbox", href: "/inbox", icon: MessageSquare, badge: 3 },
        { name: "Contacts", href: "/contacts", icon: Users },
        { name: "CRM", href: "/crm", icon: Building2 },
      ],
    },
    {
      title: "Automate",
      items: [
        { name: "Flows", href: "/flows", icon: Workflow },
        { name: "AI Center", href: "/ai-center", icon: Sparkles },
        { name: "Broadcasts", href: "/broadcasts", icon: Send },
      ],
    },
    {
      title: "Configure",
      items: [
        { name: "My Bots", href: "/dashboard", icon: Bot },
        { name: "Tools", href: "/tools", icon: Wrench },
        { name: "Settings", href: "/settings", icon: Settings },
      ],
    },
    {
      title: "Support",
      items: [
        { name: "Help Guide", href: "/help", icon: HelpCircle },
        ...(isSuperAdmin ? [{ name: "Developer Docs", href: "/developer-docs", icon: FileCode2 }] : []),
      ],
    },
    ...((isSystemAdmin || isSuperAdmin || isPartnerAdmin) ? [{
      title: "Admin",
      items: [
        ...(isSystemAdmin ? [{ name: "System Admin", href: "/system-admin", icon: Shield }] : []),
        ...(isSuperAdmin ? [{ name: "Super Admin", href: "/admin", icon: Shield }] : []),
        ...(isPartnerAdmin ? [{ name: "White-Label", href: "/admin/customize", icon: Shield }] : []),
      ],
    }] : []),
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  const NavItemContent = ({ item, collapsed, active }: { item: NavItem; collapsed: boolean; active: boolean }) => (
    <div
      className={cn(
        "flex items-center rounded-xl transition-all duration-200 cursor-pointer group relative",
        collapsed ? "justify-center p-2.5 mx-auto" : "gap-3 px-3 py-2.5",
        active
          ? "sidebar-nav-active"
          : "text-[hsl(var(--sidebar-fg)/0.7)] hover:text-[hsl(var(--sidebar-fg))] hover:bg-[hsl(var(--sidebar-muted))]"
      )}
      data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
      title={collapsed ? item.name : undefined}
    >
      <item.icon className={cn(
        "w-[18px] h-[18px] shrink-0 transition-all duration-200",
        active && "text-white"
      )} />
      {!collapsed && (
        <span className="flex-1 text-sm font-medium truncate">{item.name}</span>
      )}
      {!collapsed && item.badge && item.badge > 0 && (
        <span
          className={cn(
            "flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-semibold rounded-full",
            active
              ? "bg-white/20 text-white"
              : "bg-[hsl(var(--sidebar-active))] text-white"
          )}
          data-testid={`badge-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
        >
          {item.badge}
        </span>
      )}
      {collapsed && item.badge && item.badge > 0 && (
        <span className="absolute top-1 right-1 w-2 h-2 bg-[hsl(var(--sidebar-active))] rounded-full ring-2 ring-[hsl(var(--sidebar-bg))]" />
      )}
    </div>
  );

  const SidebarNav = ({ collapsed = false, showToggle = true }: { collapsed?: boolean; showToggle?: boolean }) => (
    <div className="flex flex-col h-full bg-[hsl(var(--sidebar-bg))] text-[hsl(var(--sidebar-fg))]">
      <div className={cn(
        "relative overflow-hidden",
        collapsed ? "px-2 py-4" : "px-4 py-5"
      )}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ background: 'var(--gradient-brand)' }} />

        <div className={cn(
          "relative flex items-center",
          collapsed ? "justify-center" : "justify-between"
        )}>
          {collapsed ? (
            <LogoMark size={28} />
          ) : (
            <Logo size="sm" className="text-[hsl(var(--sidebar-fg))]" />
          )}
          {showToggle && !collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarCollapsed(true)}
              className="shrink-0 text-[hsl(var(--sidebar-fg)/0.5)] hover:text-[hsl(var(--sidebar-fg))] hover:bg-[hsl(var(--sidebar-muted))]"
              data-testid="button-collapse-sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="mx-3 h-px bg-[hsl(var(--sidebar-muted))]" />

      <ScrollArea className={cn("flex-1", collapsed ? "px-2" : "px-3")}>
        <nav className="space-y-5 py-3">
          {navigation.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.title && !collapsed && (
                <p className="px-3 text-[10px] font-semibold text-[hsl(var(--sidebar-fg)/0.35)] uppercase tracking-[0.12em] mb-1.5">
                  {section.title}
                </p>
              )}
              {section.title && collapsed && (
                <div className="h-px bg-[hsl(var(--sidebar-muted))] mx-1 mb-2" />
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return collapsed ? (
                    <Tooltip key={item.name} delayDuration={0}>
                      <TooltipTrigger asChild>
                        <Link href={item.href}>
                          <NavItemContent item={item} collapsed={collapsed} active={active} />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="font-medium">
                        {item.name}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Link key={item.name} href={item.href}>
                      <NavItemContent item={item} collapsed={collapsed} active={active} />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="mx-3 h-px bg-[hsl(var(--sidebar-muted))]" />

      <div className={cn("mt-auto", collapsed ? "p-2" : "p-3")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center rounded-xl transition-all duration-200 group",
                collapsed ? "justify-center p-2" : "gap-3 p-2.5"
              )}
              data-testid="button-user-menu"
            >
              <div className="relative shrink-0">
                <Avatar className="w-8 h-8 ring-2 ring-[hsl(var(--sidebar-muted))] transition-all duration-200 group-hover:ring-[hsl(var(--sidebar-active)/0.4)]">
                  {user?.profileImageUrl && <AvatarImage src={user.profileImageUrl} />}
                  <AvatarFallback className="bg-[hsl(var(--sidebar-muted))] text-[hsl(var(--sidebar-fg))] text-xs font-bold">
                    {user?.firstName?.[0] || user?.email?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-status-online rounded-full ring-2 ring-[hsl(var(--sidebar-bg))]" />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-sm font-medium text-[hsl(var(--sidebar-fg))] truncate">
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge
                      variant="secondary"
                      className="text-[10px] font-semibold px-1.5 py-0 h-4 bg-[hsl(var(--sidebar-active)/0.15)] text-[hsl(var(--sidebar-active))] border-none no-default-hover-elevate no-default-active-elevate"
                    >
                      <Crown className="w-2.5 h-2.5 mr-0.5" />
                      Free Plan
                    </Badge>
                  </div>
                </div>
              )}
              {!collapsed && (
                <ChevronRight className="w-4 h-4 text-[hsl(var(--sidebar-fg)/0.3)] shrink-0 group-hover:text-[hsl(var(--sidebar-fg)/0.5)] transition-colors" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" sideOffset={8}>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
                </p>
                <p className="text-xs text-muted-foreground leading-none">
                  {user?.email || ''}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer" onClick={() => setLocation("/profile")}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer" onClick={() => setLocation("/settings")}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <div
        className={cn(
          "hidden md:block fixed inset-y-0 z-50 transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarNav collapsed={sidebarCollapsed} />
      </div>

      {sidebarCollapsed && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarCollapsed(false)}
          className="hidden md:flex fixed top-3 left-20 z-50 bg-card border border-border shadow-sm"
          data-testid="button-expand-sidebar"
        >
          <PanelLeft className="w-5 h-5" />
        </Button>
      )}

      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[hsl(var(--sidebar-bg))] z-40 flex items-center px-4 justify-between gap-2">
        <Logo size="sm" className="text-[hsl(var(--sidebar-fg))]" />
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-[hsl(var(--sidebar-fg)/0.7)] hover:text-[hsl(var(--sidebar-fg))] hover:bg-[hsl(var(--sidebar-muted))]" data-testid="button-mobile-menu">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r-0">
            <SidebarNav showToggle={false} />
          </SheetContent>
        </Sheet>
      </div>

      {user?.isImpersonating && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-white px-4 py-2 text-center text-sm font-medium flex items-center justify-center gap-3" data-testid="banner-impersonation">
          <span>You are viewing as <strong>{user.firstName || user.email}</strong>. Actions will be performed as this user.</span>
          <button
            onClick={async () => {
              try {
                const res = await fetch('/api/admin/stop-impersonation', { method: 'POST', credentials: 'include' });
                if (res.ok) {
                  window.location.href = '/admin';
                }
              } catch (e) {}
            }}
            className="bg-white text-amber-600 px-3 py-1 rounded text-xs font-bold hover:bg-amber-50"
            data-testid="button-stop-impersonation"
          >
            Return to Admin
          </button>
        </div>
      )}

      <main
        className={cn(
          "flex-1 p-4 md:p-8 min-h-screen transition-all duration-300",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          user?.isImpersonating ? "pt-24 md:pt-12" : "pt-18 md:pt-8"
        )}
      >
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
}

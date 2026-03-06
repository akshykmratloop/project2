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
} from "lucide-react";
import { useAdminRole } from "@/hooks/use-whitelabel";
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

  const SidebarContent = ({ collapsed = false, showToggle = true }: { collapsed?: boolean; showToggle?: boolean }) => (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className={cn("p-4 flex items-center", collapsed ? "justify-center" : "justify-between")}>
        <div className={cn("flex items-center gap-2 font-display font-bold text-xl text-primary", collapsed && "justify-center")}>
          <MessageSquare className="w-7 h-7 fill-primary/20 shrink-0" />
          {!collapsed && <span>Chatter-Box<span className="text-muted-foreground">.ai</span></span>}
        </div>
        {showToggle && !collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed(true)}
            className="shrink-0"
            data-testid="button-collapse-sidebar"
          >
            <PanelLeftClose className="w-5 h-5" />
          </Button>
        )}
      </div>

      <ScrollArea className={cn("flex-1", collapsed ? "px-2" : "px-3")}>
        <nav className="space-y-6 py-2">
          {navigation.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.title && !collapsed && (
                <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {section.title}
                </p>
              )}
              {section.title && collapsed && (
                <div className="h-px bg-border mx-2 mb-2" />
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link key={item.name} href={item.href}>
                      <div
                        className={cn(
                          "flex items-center rounded-lg transition-all duration-200 cursor-pointer group",
                          collapsed ? "justify-center p-2.5" : "gap-3 px-4 py-2.5",
                          active
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                        data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                        title={collapsed ? item.name : undefined}
                      >
                        <item.icon className={cn(
                          "w-5 h-5 shrink-0",
                          !active && "group-hover:text-primary transition-colors"
                        )} />
                        {!collapsed && <span className="flex-1">{item.name}</span>}
                        {!collapsed && item.badge && item.badge > 0 && (
                          <Badge 
                            variant={active ? "secondary" : "default"} 
                            className={cn(
                              "h-5 min-w-5 px-1.5 text-xs",
                              active && "bg-primary-foreground/20 text-primary-foreground"
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                        {collapsed && item.badge && item.badge > 0 && (
                          <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className={cn("p-3 mt-auto border-t border-border", collapsed && "p-2")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className={cn(
                "w-full h-auto rounded-xl",
                collapsed ? "justify-center p-2" : "justify-start gap-3 py-3 px-3"
              )}
            >
              <Avatar className="w-8 h-8 border border-border shrink-0">
                {user?.profileImageUrl && <AvatarImage src={user.profileImageUrl} />}
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex flex-col items-start text-left overflow-hidden">
                  <span className="text-sm font-medium truncate w-full">
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.email}
                  </span>
                  <span className="text-xs text-muted-foreground truncate w-full">Free Plan</span>
                </div>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" sideOffset={8}>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer" onClick={() => setLocation("/profile")}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </DropdownMenuItem>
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
          "hidden md:block fixed inset-y-0 z-50 transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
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

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-40 flex items-center px-4 justify-between">
        <div className="flex items-center gap-2 font-display font-bold text-lg text-primary">
          <MessageSquare className="w-6 h-6 fill-primary/20" />
          <span>Chatter-Box<span className="text-muted-foreground">.ai</span></span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-border">
            <SidebarContent showToggle={false} />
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
          user?.isImpersonating ? "pt-24 md:pt-12" : "pt-20 md:pt-8"
        )}
      >
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
}

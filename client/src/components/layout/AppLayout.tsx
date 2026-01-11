import { ReactNode } from "react";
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
} from "lucide-react";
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
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navigation: NavSection[] = [
    {
      items: [
        { name: "Analytics", href: "/analytics", icon: BarChart3 },
        { name: "Dashboard", href: "/", icon: LayoutDashboard },
      ],
    },
    {
      title: "Engage",
      items: [
        { name: "Inbox", href: "/inbox", icon: MessageSquare, badge: 3 },
        { name: "Contacts", href: "/contacts", icon: Users },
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
        { name: "My Bots", href: "/", icon: Bot },
        { name: "Tools", href: "/tools", icon: Wrench },
        { name: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-6">
        <div className="flex items-center gap-2 font-display font-bold text-xl text-primary">
          <MessageSquare className="w-7 h-7 fill-primary/20" />
          <span>Chatter-Box<span className="text-muted-foreground">.ai</span></span>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3">
        <nav className="space-y-6 py-2">
          {navigation.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.title && (
                <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link key={item.name} href={item.href}>
                      <div
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer group",
                          active
                            ? "bg-primary text-primary-foreground font-medium"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                        data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                      >
                        <item.icon className={cn(
                          "w-5 h-5 shrink-0",
                          !active && "group-hover:text-primary transition-colors"
                        )} />
                        <span className="flex-1">{item.name}</span>
                        {item.badge && item.badge > 0 && (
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
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 mt-auto border-t border-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start gap-3 h-auto py-3 px-3 hover:bg-muted rounded-xl">
              <Avatar className="w-8 h-8 border border-border">
                {user?.profileImageUrl && <AvatarImage src={user.profileImageUrl} />}
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-left overflow-hidden">
                <span className="text-sm font-medium truncate w-full">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.email}
                </span>
                <span className="text-xs text-muted-foreground truncate w-full">Free Plan</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" sideOffset={8}>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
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
      <div className="hidden md:block w-64 fixed inset-y-0 z-50">
        <SidebarContent />
      </div>

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-40 flex items-center px-4 justify-between">
        <div className="flex items-center gap-2 font-display font-bold text-lg text-primary">
          <MessageSquare className="w-6 h-6 fill-primary/20" />
          <span>Chatter-Box<span className="text-muted-foreground">.ai</span></span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-border">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 min-h-screen">
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
}

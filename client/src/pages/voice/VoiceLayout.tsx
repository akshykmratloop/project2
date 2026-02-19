import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  GitBranch,
  Megaphone,
  Phone,
  BarChart3,
  ArrowLeft,
  Mic,
  Circle,
  ClipboardList,
  Settings2,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const voiceNavItems = [
  { name: "Dashboard", href: "/voice/dashboard", icon: LayoutDashboard },
  { name: "Flow Builder", href: "/voice/flow-builder", icon: GitBranch },
  { name: "Campaigns", href: "/voice/campaigns", icon: Megaphone },
  { name: "Softphone", href: "/voice/softphone", icon: Phone },
  { name: "Numbers", href: "/voice/numbers", icon: Hash },
  { name: "Call Logs", href: "/voice/call-logs", icon: ClipboardList },
  { name: "Analytics", href: "/voice/analytics", icon: BarChart3 },
  { name: "Settings", href: "/voice/settings", icon: Settings2 },
];

export function VoiceLayout({ children }) {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  const isActive = (href) => {
    return location === href || location.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden md:flex flex-col w-64 border-r border-border bg-card fixed inset-y-0 z-50">
        <div className="p-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Mic className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display font-bold text-lg text-primary">VocalFlow</span>
        </div>

        <ScrollArea className="flex-1 px-3">
          <nav className="space-y-1 py-2">
            {voiceNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer group",
                      active
                        ? "bg-primary text-primary-foreground font-medium"
                        : "text-muted-foreground hover-elevate"
                    )}
                    data-testid={`voice-nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className={cn(
                      "w-5 h-5 shrink-0",
                      !active && "group-hover:text-primary transition-colors"
                    )} />
                    <span className="flex-1">{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="p-3 mt-auto border-t border-border">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => setLocation('/settings')}
            data-testid="voice-nav-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Chatter-Box
          </Button>
        </div>
      </div>

      <main className="flex-1 md:ml-64 min-h-screen">
        <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Mic className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-display font-bold text-primary">VocalFlow</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/settings')}
            data-testid="voice-nav-back-mobile"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </div>
        <div className="md:hidden flex items-center gap-1 px-2 py-2 border-b border-border bg-card overflow-x-auto">
          {voiceNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={active ? "default" : "ghost"}
                  size="sm"
                  className="shrink-0"
                >
                  <item.icon className="w-4 h-4 mr-1.5" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </div>
        <div className="p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

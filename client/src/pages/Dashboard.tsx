import { AppLayout } from "@/components/layout/AppLayout";
import { useBots } from "@/hooks/use-bots";
import { CreateBotDialog } from "@/components/CreateBotDialog";
import { BotCard } from "@/components/BotCard";
import { 
  Loader2, 
  Search, 
  Bot, 
  TrendingUp, 
  TrendingDown, 
  MessageSquare, 
  Users, 
  Zap, 
  BarChart3,
  Sparkles
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

const stats = [
  {
    label: "Total Bots",
    getValue: (count: number) => count.toString(),
    change: "+2",
    trend: "up" as const,
    icon: Bot,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    label: "Active Conversations",
    getValue: () => "1,247",
    change: "+18.2%",
    trend: "up" as const,
    icon: MessageSquare,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  {
    label: "Messages Sent",
    getValue: () => "48.5K",
    change: "+12.5%",
    trend: "up" as const,
    icon: Zap,
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-500/10",
  },
  {
    label: "Unique Contacts",
    getValue: () => "3,892",
    change: "-2.1%",
    trend: "down" as const,
    icon: Users,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-500/10",
  },
];

const sparklinePoints = "0,8 3,6 6,7 9,4 12,5 15,3 18,4 21,2 24,3 27,1";

export default function Dashboard() {
  const { data: bots, isLoading } = useBots();
  const [search, setSearch] = useState("");
  const { user } = useAuth();

  const filteredBots = bots?.filter(bot => 
    bot.name.toLowerCase().includes(search.toLowerCase()) || 
    bot.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" data-testid="loading-spinner" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 animate-fade-in">
        <div className="relative rounded-md overflow-hidden" data-testid="dashboard-hero">
          <div className="absolute inset-0 bg-[image:var(--gradient-brand)] opacity-90" />
          <div className="absolute inset-0 dot-pattern opacity-10" />
          <div className="relative px-6 py-8 md:px-8 md:py-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white" data-testid="text-welcome">
                  Welcome back, {user?.firstName || 'User'}
                </h1>
                <p className="text-white/70 mt-1 text-sm md:text-base" data-testid="text-subtitle">
                  Manage your chat bots and monitor their performance.
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Link href="/analytics">
                  <Button variant="outline" className="bg-white/10 border-white/20 text-white backdrop-blur-sm" data-testid="button-view-analytics">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Analytics
                  </Button>
                </Link>
                <CreateBotDialog />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="stats-grid">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const isUp = stat.trend === "up";
            return (
              <Card
                key={stat.label}
                className={`stat-card animate-slide-up stagger-${index + 1}`}
                data-testid={`stat-card-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 opacity-[0.04]">
                  <Icon className="w-full h-full" />
                </div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className={`p-2 rounded-md ${stat.bgColor}`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <Badge
                    variant={isUp ? "default" : "destructive"}
                    className="text-[10px] px-1.5 py-0"
                    data-testid={`badge-trend-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {isUp ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                    {stat.change}
                  </Badge>
                </div>
                <div className="text-2xl font-bold font-display" data-testid={`text-stat-value-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.getValue(bots?.length || 0)}
                </div>
                <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">
                  {stat.label}
                </div>
                <div className="mt-3 h-6">
                  <svg viewBox="0 0 28 10" className="w-full h-full" preserveAspectRatio="none">
                    <polyline
                      points={sparklinePoints}
                      fill="none"
                      stroke={isUp ? "hsl(var(--primary))" : "hsl(var(--destructive))"}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.5"
                    />
                  </svg>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-semibold" data-testid="text-your-bots">Your Bots</h2>
            <p className="text-sm text-muted-foreground">
              {bots?.length || 0} bot{(bots?.length || 0) !== 1 ? 's' : ''} configured
            </p>
          </div>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-9 rounded-md border-border/50 bg-card w-full sm:w-72" 
              placeholder="Search your bots..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-bots"
            />
          </div>
        </div>

        {filteredBots && filteredBots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="bots-grid">
            {filteredBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" style={{ transform: 'scale(1.5)' }} />
              <div className="relative p-5 rounded-full bg-[image:var(--gradient-brand-soft)]">
                <Sparkles className="w-10 h-10 text-primary" />
              </div>
            </div>
            <h3 className="text-xl font-display font-semibold" data-testid="text-empty-title">
              {search ? "No bots found" : "Create your first bot"}
            </h3>
            <p className="text-muted-foreground max-w-sm mt-2 mb-6 text-sm">
              {search 
                ? "Try adjusting your search terms to find what you're looking for." 
                : "Get started by creating your first AI chatbot. It only takes a few seconds."}
            </p>
            {!search && (
              <CreateBotDialog />
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

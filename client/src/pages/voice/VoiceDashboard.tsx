import { useQuery } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Users,
  Zap,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function StatCard({ icon: Icon, label, value, trend, trendLabel, iconBg, iconColor }) {
  const isPositive = trend > 0;
  return (
    <Card className="p-6" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", iconBg || "bg-primary/10")}>
          <Icon className={cn("w-5 h-5", iconColor || "text-primary")} />
        </div>
        {trend !== undefined && trend !== 0 && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            isPositive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {isPositive ? "+" : ""}{trend}%
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground mt-1">{label}</div>
      </div>
    </Card>
  );
}

export default function VoiceDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['/api/voice/dashboard'],
  });

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">Command Center</h1>
            <p className="text-muted-foreground mt-1">Real-time overview of your IVR operations</p>
          </div>
          <div className="flex items-center gap-2">
            <Circle className="w-2.5 h-2.5 fill-green-500 text-green-500" />
            <span className="text-sm font-medium text-green-600 dark:text-green-400" data-testid="text-live-status">Live</span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-muted" />
                <div className="mt-4 h-8 w-16 bg-muted rounded" />
                <div className="mt-2 h-4 w-24 bg-muted rounded" />
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={Phone}
                label="Total Calls"
                value={dashboard?.totalCalls || 0}
                trend={12}
                iconBg="bg-violet-100 dark:bg-violet-900/30"
                iconColor="text-violet-600 dark:text-violet-400"
              />
              <StatCard
                icon={Users}
                label="Active Agents"
                value={`${dashboard?.onlineAgents || 0}/${dashboard?.totalAgents || 0}`}
                iconBg="bg-blue-100 dark:bg-blue-900/30"
                iconColor="text-blue-600 dark:text-blue-400"
              />
              <StatCard
                icon={Zap}
                label="Connect Rate"
                value={`${dashboard?.connectRate || 0}%`}
                trend={3}
                iconBg="bg-emerald-100 dark:bg-emerald-900/30"
                iconColor="text-emerald-600 dark:text-emerald-400"
              />
              <StatCard
                icon={Clock}
                label="Avg Duration"
                value={formatDuration(dashboard?.avgDuration || 0)}
                iconBg="bg-amber-100 dark:bg-amber-900/30"
                iconColor="text-amber-600 dark:text-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Recent Calls</h3>
                {dashboard?.recentCalls?.length > 0 ? (
                  <div className="space-y-3">
                    {dashboard.recentCalls.slice(0, 5).map((call, i) => (
                      <div key={call._id || i} className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0">
                        <div className="flex items-center gap-3">
                          {call.direction === 'inbound' ? (
                            <PhoneIncoming className="w-4 h-4 text-blue-500" />
                          ) : (
                            <PhoneOutgoing className="w-4 h-4 text-green-500" />
                          )}
                          <div>
                            <div className="text-sm font-medium">{call.callerNumber || 'Unknown'}</div>
                            <div className="text-xs text-muted-foreground">
                              {call.agentName || 'No agent'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={call.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                            {call.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{formatDuration(call.duration)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Phone className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No calls yet</p>
                    <p className="text-xs mt-1">Calls will appear here as they come in</p>
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Completed Calls</span>
                    <span className="font-medium">{dashboard?.completedCalls || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Failed Calls</span>
                    <span className="font-medium">{dashboard?.failedCalls || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Campaigns</span>
                    <span className="font-medium">{dashboard?.activeCampaigns || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active IVR Flows</span>
                    <span className="font-medium">{dashboard?.activeFlows || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Sentiment</span>
                    <div className="flex items-center gap-2">
                      {Object.keys(dashboard?.sentimentBreakdown || {}).length > 0 ? (
                        Object.entries(dashboard.sentimentBreakdown).map(([key, val]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            {key}: {val}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </VoiceLayout>
  );
}

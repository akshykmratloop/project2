import { useQuery } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Phone,
  Users,
  Zap,
  Clock,
  TrendingUp,
  ArrowDownRight,
  PhoneIncoming,
  PhoneOutgoing,
  Circle,
  Megaphone,
  GitBranch,
  Headphones,
  Activity,
  Plus,
  Smile,
  Meh,
  Frown,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function relativeTime(dateStr) {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function StatCard({ icon: Icon, label, value, trend, iconBg, iconColor }) {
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

const statusColors = {
  online: "bg-green-500",
  offline: "bg-gray-400",
  busy: "bg-red-500",
  "on-call": "bg-amber-500",
  away: "bg-yellow-400",
};

const statusLabels = {
  online: "Online",
  offline: "Offline",
  busy: "Busy",
  "on-call": "On Call",
  away: "Away",
};

const sentimentConfig = {
  positive: { color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: Smile },
  neutral: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Meh },
  negative: { color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: Frown },
};

function AgentStatusGrid({ agents }) {
  if (!agents || agents.length === 0) {
    return (
      <Card className="p-6" data-testid="agent-status-grid-empty">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Users className="w-4 h-4" />
          Agent Status
        </h3>
        <div className="text-center py-8 text-muted-foreground">
          <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No agents configured</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6" data-testid="agent-status-grid">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Users className="w-4 h-4" />
        Agent Status
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {agents.map((agent, idx) => {
          const status = agent.status || "offline";
          const initial = (agent.name || "?").charAt(0).toUpperCase();
          return (
            <div
              key={agent._id || agent.id || idx}
              className="flex items-center gap-3 p-3 rounded-lg border border-border"
              data-testid={`agent-card-${idx}`}
            >
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-semibold shrink-0">
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-2 h-2 rounded-full shrink-0", statusColors[status] || "bg-gray-400")} />
                  <span className="text-sm font-medium truncate" data-testid={`agent-name-${idx}`}>{agent.name}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                  <span data-testid={`agent-status-${idx}`}>{statusLabels[status] || status}</span>
                  {agent.currentCalls !== undefined && (
                    <>
                      <span>·</span>
                      <span data-testid={`agent-calls-${idx}`}>{agent.currentCalls} calls</span>
                    </>
                  )}
                  {agent.avgHandleTime !== undefined && (
                    <>
                      <span>·</span>
                      <span data-testid={`agent-handle-time-${idx}`}>{formatDuration(agent.avgHandleTime)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function SystemHealthPanel({ dashboard }) {
  const hourlyData = dashboard?.hourlyDistribution || [];
  const maxCount = Math.max(...hourlyData.map(h => h.count || 0), 1);
  const sentiment = dashboard?.sentimentBreakdown || {};

  return (
    <Card className="p-6" data-testid="system-health-panel">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Activity className="w-4 h-4" />
        System Health
      </h3>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold" data-testid="text-active-flows">{dashboard?.activeFlows || 0}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Active IVR Flows</div>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold" data-testid="text-active-campaigns">{dashboard?.activeCampaigns || 0}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Active Campaigns</div>
          </div>
        </div>

        <div>
          <div className="text-sm font-medium mb-2">Hourly Call Distribution</div>
          <div className="flex items-end gap-px h-24" data-testid="chart-hourly-distribution">
            {hourlyData.map((item, idx) => {
              const height = maxCount > 0 ? Math.max((item.count / maxCount) * 100, 4) : 4;
              return (
                <div
                  key={idx}
                  className="flex-1 group relative"
                  data-testid={`bar-hour-${item.hour}`}
                >
                  <div
                    className="w-full bg-primary/60 rounded-t-sm transition-colors group-hover:bg-primary"
                    style={{ height: `${height}%` }}
                  />
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 invisible group-hover:visible bg-popover text-popover-foreground text-xs px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap z-10 border border-border">
                    {item.hour}:00 - {item.count}
                  </div>
                </div>
              );
            })}
          </div>
          {hourlyData.length > 0 && (
            <div className="flex justify-between mt-1 text-xs text-muted-foreground">
              <span>0h</span>
              <span>12h</span>
              <span>23h</span>
            </div>
          )}
        </div>

        <div>
          <div className="text-sm font-medium mb-2">Sentiment Breakdown</div>
          <div className="flex items-center gap-2 flex-wrap" data-testid="sentiment-breakdown">
            {Object.entries(sentiment).map(([key, val]) => {
              const config = sentimentConfig[key];
              const IconComp = config?.icon || Meh;
              return (
                <Badge
                  key={key}
                  variant="outline"
                  className={cn("text-xs gap-1 border-0", config?.color || "")}
                  data-testid={`badge-sentiment-${key}`}
                >
                  <IconComp className="w-3 h-3" />
                  {key}: {val}
                </Badge>
              );
            })}
            {Object.keys(sentiment).length === 0 && (
              <span className="text-sm text-muted-foreground">No data</span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

function RecentCallsFeed({ calls }) {
  const displayCalls = (calls || []).slice(0, 10);

  return (
    <Card className="p-6" data-testid="recent-calls-feed">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Phone className="w-4 h-4" />
        Recent Calls
      </h3>
      {displayCalls.length > 0 ? (
        <div className="space-y-0">
          {displayCalls.map((call, i) => {
            const sentimentKey = call.sentiment || "neutral";
            const SentIcon = sentimentConfig[sentimentKey]?.icon || Meh;
            return (
              <div
                key={call._id || call.id || i}
                className={cn(
                  "flex items-center justify-between gap-3 px-3 py-2.5 rounded-md",
                  i % 2 === 0 ? "bg-muted/30" : ""
                )}
                data-testid={`call-row-${i}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {call.direction === 'inbound' ? (
                    <PhoneIncoming className="w-4 h-4 text-blue-500 shrink-0" data-testid={`call-direction-${i}`} />
                  ) : (
                    <PhoneOutgoing className="w-4 h-4 text-green-500 shrink-0" data-testid={`call-direction-${i}`} />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate" data-testid={`call-number-${i}`}>
                      {call.callerNumber || call.calledNumber || 'Unknown'}
                    </div>
                    <div className="text-xs text-muted-foreground truncate" data-testid={`call-agent-${i}`}>
                      {call.agentName || 'No agent'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Badge
                    variant={call.status === 'completed' ? 'default' : call.status === 'failed' ? 'destructive' : 'secondary'}
                    className="text-xs"
                    data-testid={`call-status-${i}`}
                  >
                    {call.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground" data-testid={`call-duration-${i}`}>
                    {formatDuration(call.duration)}
                  </span>
                  <SentIcon
                    className={cn(
                      "w-3.5 h-3.5",
                      sentimentKey === "positive" ? "text-green-500" :
                      sentimentKey === "negative" ? "text-red-500" : "text-amber-500"
                    )}
                    data-testid={`call-sentiment-${i}`}
                  />
                  <span className="text-xs text-muted-foreground" data-testid={`call-time-${i}`}>
                    {relativeTime(call.startTime || call.createdAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <Phone className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No calls yet</p>
          <p className="text-xs mt-1">Calls will appear here as they come in</p>
        </div>
      )}
    </Card>
  );
}

function QuickActions() {
  return (
    <Card className="p-6" data-testid="quick-actions">
      <h3 className="font-semibold mb-4">Quick Actions</h3>
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/voice/campaigns">
          <Button data-testid="button-new-campaign">
            <Plus className="w-4 h-4 mr-1.5" />
            New Campaign
          </Button>
        </Link>
        <Link href="/voice/flow-builder">
          <Button variant="outline" data-testid="button-create-flow">
            <GitBranch className="w-4 h-4 mr-1.5" />
            Create Flow
          </Button>
        </Link>
        <Link href="/voice/softphone">
          <Button variant="outline" data-testid="button-go-softphone">
            <Headphones className="w-4 h-4 mr-1.5" />
            Go to Softphone
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default function VoiceDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['/api/voice/dashboard'],
  });

  const { data: agentsData } = useQuery({
    queryKey: ['/api/voice/agents'],
  });

  const agents = Array.isArray(agentsData) ? agentsData : agentsData?.agents || [];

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
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="w-10 h-10 rounded-xl bg-muted" />
                  <div className="mt-4 h-8 w-16 bg-muted rounded" />
                  <div className="mt-2 h-4 w-24 bg-muted rounded" />
                </Card>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[1,2].map(i => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-6 w-32 bg-muted rounded mb-4" />
                  <div className="space-y-3">
                    {[1,2,3].map(j => <div key={j} className="h-10 bg-muted rounded" />)}
                  </div>
                </Card>
              ))}
            </div>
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

            <AgentStatusGrid agents={agents} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SystemHealthPanel dashboard={dashboard} />
              <RecentCallsFeed calls={dashboard?.recentCalls} />
            </div>

            <QuickActions />
          </>
        )}
      </div>
    </VoiceLayout>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart3,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  TrendingUp,
  Clock,
  Users,
  ThumbsUp,
  ThumbsDown,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function BarChartSimple({ data, maxVal, label, color }) {
  if (!data || data.length === 0) return null;
  const max = maxVal || Math.max(...data.map(d => d.value), 1);
  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20 shrink-0 text-right">{item.label}</span>
          <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
            <div
              className={cn("h-full rounded transition-all", color || "bg-primary")}
              style={{ width: `${Math.max((item.value / max) * 100, 2)}%` }}
            />
          </div>
          <span className="text-xs font-medium w-10 text-right">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function VoiceAnalytics() {
  const [period, setPeriod] = useState('7d');

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/voice/analytics', period],
    queryFn: async () => {
      const res = await fetch(`/api/voice/analytics?period=${period}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load analytics');
      return res.json();
    },
  });

  const totalCalls = analytics?.daily?.reduce((sum, d) => sum + d.totalCalls, 0) || 0;
  const totalCompleted = analytics?.daily?.reduce((sum, d) => sum + d.completed, 0) || 0;
  const totalFailed = analytics?.daily?.reduce((sum, d) => sum + d.failed, 0) || 0;
  const avgDuration = analytics?.daily?.length > 0
    ? Math.round(analytics.daily.reduce((sum, d) => sum + (d.avgDuration || 0), 0) / analytics.daily.length)
    : 0;

  const directionData = (analytics?.directionBreakdown || []).map(d => ({
    label: d._id === 'inbound' ? 'Inbound' : 'Outbound',
    value: d.count
  }));

  const statusData = (analytics?.statusBreakdown || []).map(d => ({
    label: d._id,
    value: d.count
  }));

  const sentimentData = (analytics?.sentimentBreakdown || []).map(d => ({
    label: d._id,
    value: d.count
  }));

  const dailyData = (analytics?.daily || []).map(d => ({
    label: d._id?.slice(5) || '',
    value: d.totalCalls
  }));

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-analytics-title">Analytics</h1>
            <p className="text-muted-foreground mt-1">Call performance metrics and insights</p>
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-36" data-testid="select-analytics-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-8 w-16 bg-muted rounded" />
                <div className="h-4 w-24 bg-muted rounded mt-2" />
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-6" data-testid="stat-total-calls">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{totalCalls}</div>
                <div className="text-sm text-muted-foreground">Total Calls</div>
              </Card>
              <Card className="p-6" data-testid="stat-completed">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{totalCalls > 0 ? Math.round((totalCompleted / totalCalls) * 100) : 0}%</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </Card>
              <Card className="p-6" data-testid="stat-avg-duration">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{formatDuration(avgDuration)}</div>
                <div className="text-sm text-muted-foreground">Avg Duration</div>
              </Card>
              <Card className="p-6" data-testid="stat-failed">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-red-600 dark:text-red-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{totalFailed}</div>
                <div className="text-sm text-muted-foreground">Failed Calls</div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Daily Call Volume</h3>
                {dailyData.length > 0 ? (
                  <BarChartSimple data={dailyData} color="bg-primary" />
                ) : (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No call data for this period
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Call Direction</h3>
                {directionData.length > 0 ? (
                  <div className="space-y-4">
                    {directionData.map(d => (
                      <div key={d.label} className="flex items-center gap-3">
                        {d.label === 'Inbound' ? (
                          <PhoneIncoming className="w-5 h-5 text-blue-500" />
                        ) : (
                          <PhoneOutgoing className="w-5 h-5 text-green-500" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">{d.label}</span>
                            <span className="text-sm font-bold">{d.value}</span>
                          </div>
                          <div className="h-2 bg-muted rounded overflow-hidden">
                            <div
                              className={cn("h-full rounded", d.label === 'Inbound' ? 'bg-blue-500' : 'bg-green-500')}
                              style={{ width: `${totalCalls > 0 ? (d.value / totalCalls) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No direction data available
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Call Status Breakdown</h3>
                {statusData.length > 0 ? (
                  <BarChartSimple data={statusData} color="bg-violet-500" />
                ) : (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No status data available
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Sentiment Analysis</h3>
                {sentimentData.length > 0 ? (
                  <div className="space-y-3">
                    {sentimentData.map(d => (
                      <div key={d.label} className="flex items-center gap-3">
                        {d.label === 'positive' ? (
                          <ThumbsUp className="w-5 h-5 text-green-500" />
                        ) : d.label === 'negative' ? (
                          <ThumbsDown className="w-5 h-5 text-red-500" />
                        ) : (
                          <Minus className="w-5 h-5 text-amber-500" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm capitalize">{d.label}</span>
                            <span className="text-sm font-bold">{d.value}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No sentiment data yet
                  </div>
                )}
              </Card>

              {analytics?.agentPerformance?.length > 0 && (
                <Card className="p-6 lg:col-span-2">
                  <h3 className="font-semibold mb-4">Agent Performance</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 font-medium text-muted-foreground">Agent</th>
                          <th className="text-right py-2 font-medium text-muted-foreground">Total Calls</th>
                          <th className="text-right py-2 font-medium text-muted-foreground">Completed</th>
                          <th className="text-right py-2 font-medium text-muted-foreground">Avg Duration</th>
                          <th className="text-right py-2 font-medium text-muted-foreground">Success Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.agentPerformance.map(agent => (
                          <tr key={agent._id} className="border-b border-border last:border-0">
                            <td className="py-3 font-medium">{agent.agentName || agent._id}</td>
                            <td className="py-3 text-right">{agent.totalCalls}</td>
                            <td className="py-3 text-right">{agent.completed}</td>
                            <td className="py-3 text-right">{formatDuration(Math.round(agent.avgDuration))}</td>
                            <td className="py-3 text-right">
                              <Badge variant={agent.totalCalls > 0 && (agent.completed / agent.totalCalls) >= 0.7 ? 'default' : 'secondary'}>
                                {agent.totalCalls > 0 ? Math.round((agent.completed / agent.totalCalls) * 100) : 0}%
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </VoiceLayout>
  );
}

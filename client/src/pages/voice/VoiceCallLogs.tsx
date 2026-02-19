import { useState, Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Clock,
  TrendingUp,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Tag,
  GitBranch,
  Keyboard,
  Mic,
  ThumbsUp,
  ThumbsDown,
  Minus,
  PhoneMissed,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return "0s";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function formatDateTime(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getStatusVariant(status) {
  switch (status) {
    case "completed":
      return "default";
    case "in-progress":
      return "secondary";
    case "failed":
      return "destructive";
    case "busy":
      return "outline";
    case "no-answer":
      return "outline";
    default:
      return "secondary";
  }
}

function getSentimentIcon(sentiment) {
  if (sentiment === "positive") return ThumbsUp;
  if (sentiment === "negative") return ThumbsDown;
  return Minus;
}

function getSentimentColor(sentiment) {
  if (sentiment === "positive") return "text-green-600 dark:text-green-400";
  if (sentiment === "negative") return "text-red-600 dark:text-red-400";
  return "text-amber-600 dark:text-amber-400";
}

const PAGE_SIZE = 20;

export default function VoiceCallLogs() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [page, setPage] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);

  const queryParams = new URLSearchParams();
  if (statusFilter !== "all") queryParams.set("status", statusFilter);
  if (directionFilter !== "all") queryParams.set("direction", directionFilter);
  if (search) queryParams.set("search", search);
  if (dateRange !== "all") queryParams.set("dateRange", dateRange);
  queryParams.set("limit", String(PAGE_SIZE));
  queryParams.set("offset", String(page * PAGE_SIZE));

  const { data, isLoading } = useQuery({
    queryKey: ["/api/voice/calls", statusFilter, directionFilter, search, dateRange, page],
    queryFn: async () => {
      const res = await fetch(`/api/voice/calls?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load call logs");
      return res.json();
    },
  });

  const calls = data?.calls || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const totalCalls = total;
  const completedCalls = calls.filter((c) => c.status === "completed").length;
  const avgDuration =
    calls.length > 0
      ? Math.round(calls.reduce((sum, c) => sum + (c.duration || 0), 0) / calls.length)
      : 0;
  const successRate = totalCalls > 0 ? Math.round((completedCalls / Math.max(calls.length, 1)) * 100) : 0;
  const inboundCount = calls.filter((c) => c.direction === "inbound").length;
  const outboundCount = calls.filter((c) => c.direction === "outbound").length;

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setPage(0);
  };

  const handleDirectionChange = (val) => {
    setDirectionFilter(val);
    setPage(0);
  };

  const handleDateRangeChange = (val) => {
    setDateRange(val);
    setPage(0);
  };

  const toggleRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-call-logs-title">Call Logs</h1>
          <p className="text-muted-foreground mt-1">Browse and search your complete call history</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="w-9 h-9 rounded-lg bg-muted" />
                  <div className="mt-3 h-7 w-16 bg-muted rounded" />
                  <div className="mt-2 h-4 w-24 bg-muted rounded" />
                </Card>
              ))}
            </div>
            <Card className="p-6 animate-pulse">
              <div className="h-10 bg-muted rounded mb-4" />
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-muted rounded mb-2" />
              ))}
            </Card>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-6" data-testid="stat-total-calls">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{totalCalls}</div>
                <div className="text-sm text-muted-foreground">Total Calls</div>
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
              <Card className="p-6" data-testid="stat-success-rate">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{successRate}%</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </Card>
              <Card className="p-6" data-testid="stat-direction-ratio">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <PhoneIncoming className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="text-2xl font-bold">
                  {inboundCount} / {outboundCount}
                </div>
                <div className="text-sm text-muted-foreground">Inbound / Outbound</div>
              </Card>
            </div>

            <Card className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by phone number..."
                    value={search}
                    onChange={handleSearchChange}
                    className="pl-9"
                    data-testid="input-search-calls"
                  />
                </div>
                <Select value={statusFilter} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="busy">Busy</SelectItem>
                    <SelectItem value="no-answer">No Answer</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={directionFilter} onValueChange={handleDirectionChange}>
                  <SelectTrigger className="w-40" data-testid="select-direction-filter">
                    <SelectValue placeholder="Direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Directions</SelectItem>
                    <SelectItem value="inbound">Inbound</SelectItem>
                    <SelectItem value="outbound">Outbound</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={dateRange} onValueChange={handleDateRangeChange}>
                  <SelectTrigger className="w-40" data-testid="select-date-range">
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {calls.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" data-testid="table-call-logs">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground w-8"></th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Caller</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Called</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Agent</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Duration</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Sentiment</th>
                          <th className="text-left py-3 px-2 font-medium text-muted-foreground">Date/Time</th>
                          <th className="w-8"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {calls.map((call, idx) => {
                          const callId = call._id || call.id || idx;
                          const isExpanded = expandedRow === callId;
                          const SentimentIcon = getSentimentIcon(call.sentiment);
                          return (
                            <Fragment key={callId}>
                              <tr
                                className={cn(
                                  "border-b border-border hover-elevate cursor-pointer",
                                  isExpanded && "bg-muted/30"
                                )}
                                onClick={() => toggleRow(callId)}
                                data-testid={`row-call-${callId}`}
                              >
                                <td className="py-3 px-2">
                                  {call.direction === "inbound" ? (
                                    <PhoneIncoming className="w-4 h-4 text-blue-500" />
                                  ) : (
                                    <PhoneOutgoing className="w-4 h-4 text-green-500" />
                                  )}
                                </td>
                                <td className="py-3 px-2 font-medium" data-testid={`text-caller-${callId}`}>
                                  {call.callerNumber || "Unknown"}
                                </td>
                                <td className="py-3 px-2" data-testid={`text-called-${callId}`}>
                                  {call.calledNumber || "-"}
                                </td>
                                <td className="py-3 px-2 text-muted-foreground" data-testid={`text-agent-${callId}`}>
                                  {call.agentName || "-"}
                                </td>
                                <td className="py-3 px-2">
                                  <Badge variant={getStatusVariant(call.status)} className="text-xs" data-testid={`badge-status-${callId}`}>
                                    {call.status || "unknown"}
                                  </Badge>
                                </td>
                                <td className="py-3 px-2 text-muted-foreground" data-testid={`text-duration-${callId}`}>
                                  {formatDuration(call.duration)}
                                </td>
                                <td className="py-3 px-2">
                                  {call.sentiment ? (
                                    <div className="flex items-center gap-1.5">
                                      <SentimentIcon className={cn("w-3.5 h-3.5", getSentimentColor(call.sentiment))} />
                                      <span className={cn("text-xs capitalize", getSentimentColor(call.sentiment))} data-testid={`text-sentiment-${callId}`}>
                                        {call.sentiment}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">-</span>
                                  )}
                                </td>
                                <td className="py-3 px-2 text-muted-foreground text-xs whitespace-nowrap" data-testid={`text-date-${callId}`}>
                                  {formatDateTime(call.createdAt || call.startTime)}
                                </td>
                                <td className="py-3 px-2">
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                  )}
                                </td>
                              </tr>
                              {isExpanded && (
                                <tr data-testid={`row-details-${callId}`}>
                                  <td colSpan={9} className="bg-muted/20 px-4 py-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {call.notes && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <FileText className="w-3.5 h-3.5" />
                                            Notes
                                          </div>
                                          <p className="text-sm" data-testid={`text-notes-${callId}`}>{call.notes}</p>
                                        </div>
                                      )}
                                      {call.transcription && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <Mic className="w-3.5 h-3.5" />
                                            Transcription
                                          </div>
                                          <p className="text-sm whitespace-pre-wrap max-h-32 overflow-y-auto" data-testid={`text-transcription-${callId}`}>
                                            {call.transcription}
                                          </p>
                                        </div>
                                      )}
                                      {call.recordingUrl && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            Recording
                                          </div>
                                          <a
                                            href={call.recordingUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-primary underline"
                                            data-testid={`link-recording-${callId}`}
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            Listen to recording
                                          </a>
                                        </div>
                                      )}
                                      {call.tags && call.tags.length > 0 && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <Tag className="w-3.5 h-3.5" />
                                            Tags
                                          </div>
                                          <div className="flex flex-wrap gap-1.5" data-testid={`tags-${callId}`}>
                                            {call.tags.map((tag, ti) => (
                                              <Badge key={ti} variant="outline" className="text-xs">
                                                {tag}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                      {call.flowPath && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <GitBranch className="w-3.5 h-3.5" />
                                            Flow Path
                                          </div>
                                          <p className="text-sm text-muted-foreground" data-testid={`text-flow-path-${callId}`}>
                                            {Array.isArray(call.flowPath) ? call.flowPath.join(" → ") : call.flowPath}
                                          </p>
                                        </div>
                                      )}
                                      {call.ivrInputs && Object.keys(call.ivrInputs).length > 0 && (
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <Keyboard className="w-3.5 h-3.5" />
                                            IVR Inputs
                                          </div>
                                          <div className="text-sm space-y-0.5" data-testid={`ivr-inputs-${callId}`}>
                                            {Object.entries(call.ivrInputs).map(([key, val]) => (
                                              <div key={key} className="flex items-center gap-2">
                                                <span className="text-muted-foreground">{key}:</span>
                                                <span>{String(val)}</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                      {!call.notes && !call.transcription && !call.recordingUrl && (!call.tags || call.tags.length === 0) && !call.flowPath && (!call.ivrInputs || Object.keys(call.ivrInputs).length === 0) && (
                                        <div className="text-sm text-muted-foreground col-span-2">
                                          No additional details available for this call.
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between gap-4 mt-4 flex-wrap">
                    <div className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                      Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, total)} of {total} calls
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                        data-testid="button-prev-page"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                      </Button>
                      <span className="text-sm text-muted-foreground" data-testid="text-page-number">
                        Page {page + 1} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages - 1}
                        onClick={() => setPage(page + 1)}
                        data-testid="button-next-page"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-16" data-testid="empty-state">
                  <PhoneMissed className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-50" />
                  <h3 className="font-semibold mb-1">No calls found</h3>
                  <p className="text-sm text-muted-foreground">
                    {search || statusFilter !== "all" || directionFilter !== "all" || dateRange !== "all"
                      ? "Try adjusting your filters to find more results."
                      : "Calls will appear here once they are made."}
                  </p>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </VoiceLayout>
  );
}

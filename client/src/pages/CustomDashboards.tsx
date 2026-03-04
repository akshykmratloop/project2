import { useState, useRef, useCallback, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Plus, ArrowLeft, Star, Trash2, Edit3, RefreshCw, GripVertical,
  TrendingUp, TrendingDown, BarChart3, LineChart, PieChart, Table2,
  FileText, Target, Gauge, Layers, Grid3X3, LayoutDashboard, Loader2,
  X, Check, MoreVertical
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const WIDGET_TYPES = [
  { value: 'kpi', label: 'KPI Metric', icon: TrendingUp, desc: 'Single number with trend' },
  { value: 'bar_chart', label: 'Bar Chart', icon: BarChart3, desc: 'Compare values across categories' },
  { value: 'line_chart', label: 'Line Chart', icon: LineChart, desc: 'Track trends over time' },
  { value: 'pie_chart', label: 'Pie Chart', icon: PieChart, desc: 'Show proportions' },
  { value: 'donut_chart', label: 'Donut Chart', icon: Target, desc: 'Proportions with center value' },
  { value: 'table', label: 'Data Table', icon: Table2, desc: 'Tabular data display' },
  { value: 'text', label: 'Text Note', icon: FileText, desc: 'Custom text content' },
  { value: 'gauge', label: 'Gauge', icon: Gauge, desc: 'Progress toward a goal' },
  { value: 'funnel', label: 'Funnel', icon: Layers, desc: 'Conversion funnel stages' },
  { value: 'heatmap', label: 'Heatmap', icon: Grid3X3, desc: 'Activity patterns' },
];

const DATA_SOURCES = [
  { value: 'contacts', label: 'Contacts' },
  { value: 'conversations', label: 'Conversations' },
  { value: 'messages', label: 'Messages' },
  { value: 'bots', label: 'Bots' },
  { value: 'tags', label: 'Tags' },
  { value: 'custom_fields', label: 'Custom Fields' },
  { value: 'flows', label: 'Flows' },
  { value: 'voice_calls', label: 'Voice Calls' },
  { value: 'broadcasts', label: 'Broadcasts' },
  { value: 'manual', label: 'Manual / Static' },
];

const METRICS = [
  { value: 'count', label: 'Count' },
  { value: 'sum', label: 'Sum' },
  { value: 'avg', label: 'Average' },
  { value: 'trend', label: 'Trend Over Time' },
  { value: 'distribution', label: 'Distribution' },
];

const SIZE_PRESETS = [
  { label: 'Small', w: 3, h: 2 },
  { label: 'Medium', w: 4, h: 3 },
  { label: 'Large', w: 6, h: 4 },
  { label: 'Wide', w: 6, h: 2 },
  { label: 'Full Width', w: 12, h: 3 },
];

const CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#14b8a6', '#84cc16'];

function KpiWidget({ data }: { data: any }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className="text-4xl font-bold text-primary" data-testid="text-kpi-value">
        {typeof data?.value === 'number' ? data.value.toLocaleString() : '0'}
      </div>
      <div className="text-sm text-muted-foreground mt-1">{data?.label || ''}</div>
      {data?.trend !== null && data?.trend !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-sm ${data.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
          {data.trend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {Math.abs(data.trend)}%
        </div>
      )}
    </div>
  );
}

function BarChartWidget({ data }: { data: any }) {
  const items = data?.data || [];
  if (items.length === 0) return <EmptyWidget />;
  const max = Math.max(...items.map((d: any) => d.value), 1);
  return (
    <div className="flex items-end gap-1 h-full p-4 pt-2">
      {items.slice(0, 12).map((item: any, i: number) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
          <div
            className="w-full rounded-t"
            style={{ height: `${(item.value / max) * 100}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length], minHeight: '4px' }}
          />
          <div className="text-[10px] text-muted-foreground mt-1 truncate w-full text-center">{item.name}</div>
        </div>
      ))}
    </div>
  );
}

function LineChartWidget({ data }: { data: any }) {
  const items = data?.data || [];
  if (items.length === 0) return <EmptyWidget />;
  const max = Math.max(...items.map((d: any) => d.value), 1);
  const w = 300;
  const h = 120;
  const pad = 20;
  const points = items.map((item: any, i: number) => ({
    x: pad + (i / Math.max(items.length - 1, 1)) * (w - 2 * pad),
    y: h - pad - (item.value / max) * (h - 2 * pad),
  }));
  const polyline = points.map((p: any) => `${p.x},${p.y}`).join(' ');
  return (
    <div className="h-full p-2 flex items-center justify-center">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <polyline fill="none" stroke="#6366f1" strokeWidth="2" points={polyline} />
        {points.map((p: any, i: number) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#6366f1" />
        ))}
      </svg>
    </div>
  );
}

function PieChartWidget({ data, donut = false }: { data: any; donut?: boolean }) {
  const items = data?.data || [];
  if (items.length === 0) return <EmptyWidget />;
  const total = items.reduce((s: number, d: any) => s + d.value, 0) || 1;
  let cumulative = 0;
  const size = 100;
  const cx = size / 2;
  const cy = size / 2;
  const r = 40;

  const slices = items.slice(0, 8).map((item: any, i: number) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += item.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return <path key={i} d={d} fill={CHART_COLORS[i % CHART_COLORS.length]} />;
  });

  return (
    <div className="h-full p-2 flex items-center justify-center gap-2">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-24 h-24 flex-shrink-0">
        {slices}
        {donut && <circle cx={cx} cy={cy} r={r * 0.55} fill="var(--background, white)" />}
      </svg>
      <div className="flex flex-col gap-0.5 min-w-0 overflow-hidden">
        {items.slice(0, 5).map((item: any, i: number) => (
          <div key={i} className="flex items-center gap-1 text-[10px]">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
            <span className="truncate">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TableWidget({ data }: { data: any }) {
  const items = data?.data || [];
  if (items.length === 0) return <EmptyWidget />;
  return (
    <div className="h-full overflow-auto p-2">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-1 font-medium text-muted-foreground">Name</th>
            <th className="text-right p-1 font-medium text-muted-foreground">Value</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item: any, i: number) => (
            <tr key={i} className="border-b border-border/50">
              <td className="p-1 truncate max-w-[150px]">{item.name}</td>
              <td className="p-1 text-right font-mono">{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TextWidget({ content }: { content: string }) {
  return (
    <div className="h-full p-4 overflow-auto">
      <div className="text-sm whitespace-pre-wrap">{content || 'No content'}</div>
    </div>
  );
}

function GaugeWidget({ data }: { data: any }) {
  const value = Math.min(Math.max(data?.value || 0, 0), 100);
  const angle = (value / 100) * 180;
  return (
    <div className="h-full flex flex-col items-center justify-center p-4">
      <svg viewBox="0 0 120 70" className="w-32">
        <path d="M 10 60 A 50 50 0 0 1 110 60" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M 10 60 A 50 50 0 0 1 110 60"
          fill="none"
          stroke="#6366f1"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(angle / 180) * 157} 157`}
        />
      </svg>
      <div className="text-2xl font-bold mt-1">{value}%</div>
      <div className="text-xs text-muted-foreground">{data?.label || ''}</div>
    </div>
  );
}

function FunnelWidget({ data }: { data: any }) {
  const items = data?.data || [];
  if (items.length === 0) return <EmptyWidget />;
  const max = Math.max(...items.map((d: any) => d.value), 1);
  return (
    <div className="h-full flex flex-col justify-center gap-1 p-4">
      {items.slice(0, 6).map((item: any, i: number) => {
        const pct = (item.value / max) * 100;
        return (
          <div key={i} className="flex items-center gap-2">
            <div className="flex-1">
              <div
                className="h-6 rounded flex items-center px-2"
                style={{
                  width: `${Math.max(pct, 10)}%`,
                  backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                }}
              >
                <span className="text-[10px] text-white font-medium truncate">{item.name}</span>
              </div>
            </div>
            <span className="text-xs font-mono w-10 text-right">{item.value}</span>
          </div>
        );
      })}
    </div>
  );
}

function HeatmapWidget({ data }: { data: any }) {
  const cells = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const val = Math.random();
      cells.push({ day, hour, val });
    }
  }
  return (
    <div className="h-full p-2 flex items-center justify-center">
      <div className="grid gap-px" style={{ gridTemplateColumns: 'repeat(24, 1fr)', gridTemplateRows: 'repeat(7, 1fr)' }}>
        {cells.map((c, i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-sm"
            style={{ backgroundColor: `rgba(99, 102, 241, ${0.1 + c.val * 0.9})` }}
          />
        ))}
      </div>
    </div>
  );
}

function EmptyWidget() {
  return (
    <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
      No data available
    </div>
  );
}

function WidgetDataFetcher({ widget, children, dashboardFilters }: { widget: any; children: (data: any, isLoading: boolean) => any; dashboardFilters?: any }) {
  const { data, isLoading } = useQuery({
    queryKey: ['/api/dashboards/widget-data', widget.id, widget.dataSource, widget.metric, widget.field, widget.groupBy, dashboardFilters?.dateRange],
    queryFn: async () => {
      const res = await fetch('/api/dashboards/widget-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          dataSource: widget.dataSource,
          metric: widget.metric,
          field: widget.field,
          groupBy: widget.groupBy,
          filters: { ...widget.filters, ...dashboardFilters },
          config: widget.config,
        }),
      });
      if (!res.ok) throw new Error('Failed to fetch widget data');
      return res.json();
    },
    enabled: widget.dataSource !== 'manual' && widget.type !== 'text',
    refetchInterval: widget.refreshInterval > 0 ? widget.refreshInterval * 1000 : false,
  });
  return children(widget.type === 'text' ? null : data, isLoading);
}

function WidgetRenderer({ widget, data, isLoading }: { widget: any; data: any; isLoading: boolean }) {
  if (widget.type === 'text') return <TextWidget content={widget.content} />;
  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;

  switch (widget.type) {
    case 'kpi': return <KpiWidget data={data} />;
    case 'bar_chart': return <BarChartWidget data={data} />;
    case 'line_chart': return <LineChartWidget data={data} />;
    case 'pie_chart': return <PieChartWidget data={data} />;
    case 'donut_chart': return <PieChartWidget data={data} donut />;
    case 'table': return <TableWidget data={data} />;
    case 'gauge': return <GaugeWidget data={data} />;
    case 'funnel': return <FunnelWidget data={data} />;
    case 'heatmap': return <HeatmapWidget data={data} />;
    default: return <EmptyWidget />;
  }
}

export default function CustomDashboards() {
  const [selectedDashboardId, setSelectedDashboardId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showWidgetDialog, setShowWidgetDialog] = useState(false);
  const [editingWidget, setEditingWidget] = useState<any>(null);
  const [newDashName, setNewDashName] = useState('');
  const [newDashDesc, setNewDashDesc] = useState('');
  const [dashboardFilters, setDashboardFilters] = useState({ dateRange: '30d' });

  const [widgetForm, setWidgetForm] = useState({
    type: 'kpi',
    title: '',
    dataSource: 'contacts',
    metric: 'count',
    field: '',
    groupBy: '',
    content: '',
    sizePreset: 1,
    config: {} as any,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const gridRef = useRef<HTMLDivElement>(null);

  const { data: dashboards = [], isLoading: dashboardsLoading } = useQuery<any[]>({
    queryKey: ['/api/dashboards'],
  });

  const { data: currentDashboard, isLoading: dashboardLoading } = useQuery<any>({
    queryKey: ['/api/dashboards', selectedDashboardId],
    enabled: !!selectedDashboardId,
  });

  const createDashboardMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/dashboards', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      setShowCreateDialog(false);
      setNewDashName('');
      setNewDashDesc('');
      toast({ title: 'Dashboard created' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err.message, variant: 'destructive' }),
  });

  const deleteDashboardMutation = useMutation({
    mutationFn: (id: string) => apiRequest('DELETE', `/api/dashboards/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      if (selectedDashboardId) setSelectedDashboardId(null);
      toast({ title: 'Dashboard deleted' });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiRequest('PATCH', `/api/dashboards/${id}`, { isDefault: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      toast({ title: 'Default dashboard set' });
    },
  });

  const createWidgetMutation = useMutation({
    mutationFn: ({ dashboardId, data }: { dashboardId: string; data: any }) =>
      apiRequest('POST', `/api/dashboards/${dashboardId}/widgets`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', selectedDashboardId] });
      setShowWidgetDialog(false);
      resetWidgetForm();
      toast({ title: 'Widget added' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err.message, variant: 'destructive' }),
  });

  const updateWidgetMutation = useMutation({
    mutationFn: ({ dashboardId, widgetId, data }: { dashboardId: string; widgetId: string; data: any }) =>
      apiRequest('PATCH', `/api/dashboards/${dashboardId}/widgets/${widgetId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', selectedDashboardId] });
      setEditingWidget(null);
      setShowWidgetDialog(false);
      resetWidgetForm();
      toast({ title: 'Widget updated' });
    },
  });

  const deleteWidgetMutation = useMutation({
    mutationFn: ({ dashboardId, widgetId }: { dashboardId: string; widgetId: string }) =>
      apiRequest('DELETE', `/api/dashboards/${dashboardId}/widgets/${widgetId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', selectedDashboardId] });
      toast({ title: 'Widget removed' });
    },
  });

  const updatePositionsMutation = useMutation({
    mutationFn: ({ dashboardId, widgets }: { dashboardId: string; widgets: any[] }) =>
      apiRequest('PATCH', `/api/dashboards/${dashboardId}/widgets/positions`, { widgets }),
  });

  const resetWidgetForm = () => {
    setWidgetForm({ type: 'kpi', title: '', dataSource: 'contacts', metric: 'count', field: '', groupBy: '', content: '', sizePreset: 1, config: {} });
    setEditingWidget(null);
  };

  const openEditWidget = (widget: any) => {
    setEditingWidget(widget);
    const presetIdx = SIZE_PRESETS.findIndex(p => p.w === widget.position?.w && p.h === widget.position?.h);
    setWidgetForm({
      type: widget.type,
      title: widget.title,
      dataSource: widget.dataSource || 'manual',
      metric: widget.metric || 'count',
      field: widget.field || '',
      groupBy: widget.groupBy || '',
      content: widget.content || '',
      sizePreset: presetIdx >= 0 ? presetIdx : 1,
      config: widget.config || {},
    });
    setShowWidgetDialog(true);
  };

  const handleWidgetSubmit = () => {
    const preset = SIZE_PRESETS[widgetForm.sizePreset] || SIZE_PRESETS[1];
    const widgets = currentDashboard?.widgets || [];
    let maxY = 0;
    for (const w of widgets) {
      const bottom = (w.position?.y || 0) + (w.position?.h || 3);
      if (bottom > maxY) maxY = bottom;
    }

    const widgetData = {
      type: widgetForm.type,
      title: widgetForm.title || 'Untitled Widget',
      dataSource: widgetForm.dataSource,
      metric: widgetForm.metric,
      field: widgetForm.field || undefined,
      groupBy: widgetForm.groupBy || undefined,
      content: widgetForm.content || undefined,
      config: widgetForm.config,
      position: editingWidget
        ? editingWidget.position
        : { x: 0, y: maxY, w: preset.w, h: preset.h },
    };

    if (editingWidget) {
      updateWidgetMutation.mutate({
        dashboardId: selectedDashboardId!,
        widgetId: editingWidget.id,
        data: widgetData,
      });
    } else {
      createWidgetMutation.mutate({
        dashboardId: selectedDashboardId!,
        data: widgetData,
      });
    }
  };

  const CELL_SIZE = 80;
  const COLS = 12;

  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number; origPos: any } | null>(null);
  const [resizing, setResizing] = useState<{ id: string; startX: number; startY: number; origPos: any } | null>(null);
  const [dragOffset, setDragOffset] = useState({ dx: 0, dy: 0 });

  const handleDragStart = useCallback((e: React.PointerEvent, widget: any) => {
    e.preventDefault();
    setDragging({ id: widget.id, startX: e.clientX, startY: e.clientY, origPos: { ...widget.position } });
    setDragOffset({ dx: 0, dy: 0 });
  }, []);

  const handleResizeStart = useCallback((e: React.PointerEvent, widget: any) => {
    e.preventDefault();
    e.stopPropagation();
    setResizing({ id: widget.id, startX: e.clientX, startY: e.clientY, origPos: { ...widget.position } });
    setDragOffset({ dx: 0, dy: 0 });
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (dragging) {
        setDragOffset({ dx: e.clientX - dragging.startX, dy: e.clientY - dragging.startY });
      }
      if (resizing) {
        setDragOffset({ dx: e.clientX - resizing.startX, dy: e.clientY - resizing.startY });
      }
    };

    const handlePointerUp = () => {
      if (dragging && selectedDashboardId) {
        const newX = Math.max(0, Math.min(COLS - dragging.origPos.w, dragging.origPos.x + Math.round(dragOffset.dx / CELL_SIZE)));
        const newY = Math.max(0, dragging.origPos.y + Math.round(dragOffset.dy / CELL_SIZE));
        const widgets = (currentDashboard?.widgets || []).map((w: any) =>
          w.id === dragging.id ? { id: w.id, position: { ...w.position, x: newX, y: newY } } : { id: w.id, position: w.position }
        );
        updatePositionsMutation.mutate({ dashboardId: selectedDashboardId, widgets });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboards', selectedDashboardId] });
      }
      if (resizing && selectedDashboardId) {
        const newW = Math.max(2, Math.min(COLS - resizing.origPos.x, resizing.origPos.w + Math.round(dragOffset.dx / CELL_SIZE)));
        const newH = Math.max(2, resizing.origPos.h + Math.round(dragOffset.dy / CELL_SIZE));
        const widgets = (currentDashboard?.widgets || []).map((w: any) =>
          w.id === resizing.id ? { id: w.id, position: { ...w.position, w: newW, h: newH } } : { id: w.id, position: w.position }
        );
        updatePositionsMutation.mutate({ dashboardId: selectedDashboardId, widgets });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboards', selectedDashboardId] });
      }
      setDragging(null);
      setResizing(null);
      setDragOffset({ dx: 0, dy: 0 });
    };

    if (dragging || resizing) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };
    }
  }, [dragging, resizing, dragOffset, selectedDashboardId, currentDashboard]);

  const getWidgetStyle = (widget: any) => {
    const pos = widget.position || { x: 0, y: 0, w: 4, h: 3 };
    let x = pos.x;
    let y = pos.y;
    let w = pos.w;
    let h = pos.h;

    if (dragging?.id === widget.id) {
      x = Math.max(0, Math.min(COLS - w, x + Math.round(dragOffset.dx / CELL_SIZE)));
      y = Math.max(0, y + Math.round(dragOffset.dy / CELL_SIZE));
    }
    if (resizing?.id === widget.id) {
      w = Math.max(2, Math.min(COLS - x, w + Math.round(dragOffset.dx / CELL_SIZE)));
      h = Math.max(2, h + Math.round(dragOffset.dy / CELL_SIZE));
    }

    return {
      gridColumn: `${x + 1} / span ${w}`,
      gridRow: `${y + 1} / span ${h}`,
      minHeight: `${h * CELL_SIZE}px`,
    };
  };

  if (!selectedDashboardId) {
    return (
      <AppLayout>
        <div className="space-y-6" data-testid="page-custom-dashboards">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboards-title">Custom Dashboards</h1>
              <p className="text-muted-foreground">Create personalized dashboards with custom widgets and data</p>
            </div>
            <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-dashboard">
              <Plus className="w-4 h-4 mr-2" />
              Create Dashboard
            </Button>
          </div>

          {dashboardsLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : dashboards.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <LayoutDashboard className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No dashboards yet</h3>
                <p className="text-muted-foreground text-sm mb-4">Create your first custom dashboard to visualize your data</p>
                <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-first-dashboard">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Dashboard
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboards.map((dash: any) => (
                <Card
                  key={dash.id}
                  className="cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => setSelectedDashboardId(dash.id)}
                  data-testid={`card-dashboard-${dash.id}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{dash.name}</CardTitle>
                      <div className="flex items-center gap-1">
                        {dash.isDefault && (
                          <Badge variant="secondary" className="text-xs" data-testid={`badge-default-${dash.id}`}>
                            <Star className="w-3 h-3 mr-1" />
                            Default
                          </Badge>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`button-dashboard-menu-${dash.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                            {!dash.isDefault && (
                              <DropdownMenuItem onClick={() => setDefaultMutation.mutate(dash.id)}>
                                <Star className="w-4 h-4 mr-2" />
                                Set as Default
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => deleteDashboardMutation.mutate(dash.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {dash.description && (
                      <p className="text-sm text-muted-foreground mb-2">{dash.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{new Date(dash.updatedAt || dash.createdAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Dashboard</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="dash-name">Name</Label>
                  <Input
                    id="dash-name"
                    value={newDashName}
                    onChange={(e) => setNewDashName(e.target.value)}
                    placeholder="e.g. Sales Overview"
                    data-testid="input-dashboard-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dash-desc">Description (optional)</Label>
                  <Textarea
                    id="dash-desc"
                    value={newDashDesc}
                    onChange={(e) => setNewDashDesc(e.target.value)}
                    placeholder="What is this dashboard for?"
                    data-testid="input-dashboard-description"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                <Button
                  onClick={() => createDashboardMutation.mutate({ name: newDashName, description: newDashDesc })}
                  disabled={!newDashName.trim() || createDashboardMutation.isPending}
                  data-testid="button-submit-dashboard"
                >
                  {createDashboardMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AppLayout>
    );
  }

  const widgets = currentDashboard?.widgets || [];

  return (
    <AppLayout>
      <div className="space-y-4" data-testid="page-dashboard-editor">
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="icon" onClick={() => setSelectedDashboardId(null)} data-testid="button-back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold" data-testid="text-dashboard-name">{currentDashboard?.name || 'Dashboard'}</h1>
          {currentDashboard?.isDefault && <Badge variant="secondary"><Star className="w-3 h-3 mr-1" /> Default</Badge>}
          <div className="flex-1" />
          <Select value={dashboardFilters.dateRange} onValueChange={(v) => setDashboardFilters(f => ({ ...f, dateRange: v }))}>
            <SelectTrigger className="w-32" data-testid="select-date-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => { resetWidgetForm(); setShowWidgetDialog(true); }} data-testid="button-add-widget">
            <Plus className="w-4 h-4 mr-2" />
            Add Widget
          </Button>
        </div>

        {dashboardLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : widgets.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Grid3X3 className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Empty dashboard</h3>
              <p className="text-muted-foreground text-sm mb-4">Add widgets to start building your dashboard</p>
              <Button onClick={() => { resetWidgetForm(); setShowWidgetDialog(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Widget
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div
            ref={gridRef}
            className="grid gap-4 relative"
            style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
            data-testid="dashboard-grid"
          >
            {widgets.map((widget: any) => (
              <div
                key={widget.id}
                style={getWidgetStyle(widget)}
                className={`${dragging?.id === widget.id ? 'opacity-70 z-50' : ''}`}
                data-testid={`widget-${widget.id}`}
              >
                <Card className="h-full flex flex-col overflow-hidden">
                  <div className="flex items-center gap-1 px-3 py-2 border-b bg-muted/30">
                    <div
                      className="cursor-grab active:cursor-grabbing p-0.5"
                      onPointerDown={(e) => handleDragStart(e, widget)}
                      data-testid={`widget-drag-${widget.id}`}
                    >
                      <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <span className="text-xs font-medium truncate flex-1">{widget.title}</span>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6"
                      onClick={() => {
                        queryClient.invalidateQueries({ queryKey: ['/api/dashboards/widget-data', widget.id] });
                      }}
                      data-testid={`widget-refresh-${widget.id}`}
                    >
                      <RefreshCw className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6"
                      onClick={() => openEditWidget(widget)}
                      data-testid={`widget-edit-${widget.id}`}
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6 text-destructive"
                      onClick={() => deleteWidgetMutation.mutate({ dashboardId: selectedDashboardId!, widgetId: widget.id })}
                      data-testid={`widget-delete-${widget.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <WidgetDataFetcher widget={widget} dashboardFilters={dashboardFilters}>
                      {(data, isLoading) => <WidgetRenderer widget={widget} data={data} isLoading={isLoading} />}
                    </WidgetDataFetcher>
                  </div>
                  <div
                    className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
                    onPointerDown={(e) => handleResizeStart(e, widget)}
                    data-testid={`widget-resize-${widget.id}`}
                  >
                    <svg viewBox="0 0 16 16" className="w-full h-full text-muted-foreground/50">
                      <path d="M14 14L14 8M14 14L8 14" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}

        <Dialog open={showWidgetDialog} onOpenChange={(open) => { if (!open) { setShowWidgetDialog(false); resetWidgetForm(); } else setShowWidgetDialog(true); }}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingWidget ? 'Edit Widget' : 'Add Widget'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Widget Type</Label>
                <div className="grid grid-cols-5 gap-2">
                  {WIDGET_TYPES.map((wt) => {
                    const Icon = wt.icon;
                    return (
                      <button
                        key={wt.value}
                        type="button"
                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs transition-colors ${
                          widgetForm.type === wt.value
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border hover:border-primary/30'
                        }`}
                        onClick={() => setWidgetForm(f => ({ ...f, type: wt.value }))}
                        data-testid={`widget-type-${wt.value}`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="truncate w-full text-center">{wt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="widget-title">Title</Label>
                <Input
                  id="widget-title"
                  value={widgetForm.title}
                  onChange={(e) => setWidgetForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Total Contacts"
                  data-testid="input-widget-title"
                />
              </div>

              {widgetForm.type !== 'text' && (
                <>
                  <div className="space-y-2">
                    <Label>Data Source</Label>
                    <Select value={widgetForm.dataSource} onValueChange={(v) => setWidgetForm(f => ({ ...f, dataSource: v }))}>
                      <SelectTrigger data-testid="select-data-source">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DATA_SOURCES.map(ds => (
                          <SelectItem key={ds.value} value={ds.value}>{ds.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Metric</Label>
                    <Select value={widgetForm.metric} onValueChange={(v) => setWidgetForm(f => ({ ...f, metric: v }))}>
                      <SelectTrigger data-testid="select-metric">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {METRICS.map(m => (
                          <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {widgetForm.dataSource === 'custom_fields' && (
                    <div className="space-y-2">
                      <Label htmlFor="widget-field">Field Name</Label>
                      <Input
                        id="widget-field"
                        value={widgetForm.field}
                        onChange={(e) => setWidgetForm(f => ({ ...f, field: e.target.value }))}
                        placeholder="e.g. company_size"
                        data-testid="input-widget-field"
                      />
                    </div>
                  )}

                  {(widgetForm.metric === 'distribution') && (
                    <div className="space-y-2">
                      <Label htmlFor="widget-groupby">Group By</Label>
                      <Input
                        id="widget-groupby"
                        value={widgetForm.groupBy}
                        onChange={(e) => setWidgetForm(f => ({ ...f, groupBy: e.target.value }))}
                        placeholder="e.g. status, channel, senderType"
                        data-testid="input-widget-groupby"
                      />
                    </div>
                  )}

                  {widgetForm.type === 'gauge' && (
                    <p className="text-xs text-muted-foreground">Gauge displays the value as a percentage (0-100).</p>
                  )}
                </>
              )}

              {widgetForm.type === 'text' && (
                <div className="space-y-2">
                  <Label htmlFor="widget-content">Content</Label>
                  <Textarea
                    id="widget-content"
                    value={widgetForm.content}
                    onChange={(e) => setWidgetForm(f => ({ ...f, content: e.target.value }))}
                    placeholder="Enter text content for this widget..."
                    rows={4}
                    data-testid="input-widget-content"
                  />
                </div>
              )}

              {!editingWidget && (
                <div className="space-y-2">
                  <Label>Size</Label>
                  <div className="flex gap-2 flex-wrap">
                    {SIZE_PRESETS.map((preset, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`px-3 py-1.5 rounded border text-xs transition-colors ${
                          widgetForm.sizePreset === i
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border hover:border-primary/30'
                        }`}
                        onClick={() => setWidgetForm(f => ({ ...f, sizePreset: i }))}
                        data-testid={`size-preset-${i}`}
                      >
                        {preset.label} ({preset.w}x{preset.h})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowWidgetDialog(false); resetWidgetForm(); }}>Cancel</Button>
              <Button
                onClick={handleWidgetSubmit}
                disabled={createWidgetMutation.isPending || updateWidgetMutation.isPending}
                data-testid="button-submit-widget"
              >
                {(createWidgetMutation.isPending || updateWidgetMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingWidget ? 'Save' : 'Add Widget'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

import { useState, useEffect, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useAdminRole } from '@/hooks/use-whitelabel';
import { useToast } from '@/hooks/use-toast';
import { useRoute } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Loader2, Palette, Type, Layout, Upload, Save,
  Image, Move, Eye, EyeOff, Sun, Moon, GripVertical,
  ArrowUp, ArrowDown, X, Check, RotateCcw, Monitor
} from 'lucide-react';

const GOOGLE_FONTS = [
  'Plus Jakarta Sans', 'Outfit', 'Inter', 'Poppins', 'Roboto', 'Open Sans',
  'Lato', 'Montserrat', 'Nunito', 'Raleway', 'Source Sans Pro', 'Ubuntu',
  'Work Sans', 'DM Sans', 'Manrope', 'Space Grotesk', 'Sora', 'Figtree',
  'Geist', 'Lexend'
];

const PANEL_LABELS = {
  'dashboard': 'Dashboard',
  'inbox': 'Inbox',
  'contacts': 'Contacts',
  'broadcasts': 'Broadcasts',
  'ai-center': 'AI Center',
  'flows': 'Flows',
  'tools': 'Tools',
  'voice': 'Voice/IVR',
  'analytics': 'Analytics',
  'settings': 'Settings'
};

const DEFAULT_LIGHT = {
  primary: '195 90% 42%', primaryForeground: '0 0% 100%',
  background: '210 25% 98%', foreground: '215 25% 12%',
  card: '0 0% 100%', cardForeground: '215 25% 12%',
  secondary: '210 20% 96%', secondaryForeground: '215 25% 12%',
  muted: '210 20% 96%', mutedForeground: '215 16% 50%',
  accent: '195 80% 95%', accentForeground: '195 90% 30%',
  destructive: '0 84% 60%', destructiveForeground: '0 0% 100%',
  border: '210 20% 90%', input: '210 20% 90%',
  ring: '195 90% 42%', radius: '0.625rem'
};

const DEFAULT_DARK = {
  primary: '195 85% 50%', primaryForeground: '215 28% 10%',
  background: '215 28% 10%', foreground: '210 20% 96%',
  card: '215 28% 13%', cardForeground: '210 20% 96%',
  secondary: '215 25% 18%', secondaryForeground: '210 20% 96%',
  muted: '215 25% 18%', mutedForeground: '215 20% 60%',
  accent: '215 25% 18%', accentForeground: '195 85% 60%',
  destructive: '0 62% 40%', destructiveForeground: '210 20% 96%',
  border: '215 25% 20%', input: '215 25% 20%',
  ring: '195 85% 50%', radius: '0.625rem'
};

function ColorInput({ label, value, onChange, cssVar }) {
  const hslToHex = (hslStr) => {
    if (!hslStr) return '#000000';
    const parts = hslStr.replace(/%/g, '').split(/\s+/).map(Number);
    if (parts.length < 3) return '#000000';
    const [h, s, l] = parts;
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const hexToHsl = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return value;
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) { h = s = 0; }
    else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
        case g: h = ((b - r) / d + 2) * 60; break;
        case b: h = ((r - g) / d + 4) * 60; break;
      }
    }
    return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={hslToHex(value)}
        onChange={(e) => onChange(hexToHsl(e.target.value))}
        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
      />
      <div className="flex-1">
        <div className="text-xs font-medium">{label}</div>
        <Input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 text-xs font-mono mt-0.5"
          placeholder="H S% L%"
        />
      </div>
    </div>
  );
}

export default function WhiteLabelCustomizer() {
  const [, params] = useRoute('/admin/partners/:id/customize');
  const partnerId = params?.id;
  const { isSuperAdmin, isPartnerAdmin } = useAdminRole();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('theme');
  const [themeMode, setThemeMode] = useState('light');
  const fileInputRef = useRef(null);
  const faviconInputRef = useRef(null);

  const isAdmin = isSuperAdmin;
  const endpoint = partnerId
    ? `/api/admin/partners/${partnerId}`
    : '/api/whitelabel/my-partner';

  const { data: partner, isLoading } = useQuery({
    queryKey: [endpoint],
    enabled: isAdmin || isPartnerAdmin,
  });

  const [branding, setBranding] = useState({
    appName: '', tagline: '', logoUrl: '', faviconUrl: '',
    lightTheme: { ...DEFAULT_LIGHT },
    darkTheme: { ...DEFAULT_DARK },
    fontFamily: 'Plus Jakarta Sans',
    fontFamilyDisplay: 'Outfit',
    customFontUrl: '',
    customCss: ''
  });

  const [layout, setLayout] = useState({
    sidebarPosition: 'left',
    sidebarWidth: 240,
    sidebarCollapsed: false,
    headerHeight: 64,
    panelOrder: Object.keys(PANEL_LABELS),
    hiddenPanels: [],
    compactMode: false
  });

  useEffect(() => {
    if (partner?.branding) {
      setBranding({
        appName: partner.branding.appName || '',
        tagline: partner.branding.tagline || '',
        logoUrl: partner.branding.logoUrl || '',
        faviconUrl: partner.branding.faviconUrl || '',
        lightTheme: { ...DEFAULT_LIGHT, ...(partner.branding.lightTheme || {}) },
        darkTheme: { ...DEFAULT_DARK, ...(partner.branding.darkTheme || {}) },
        fontFamily: partner.branding.fontFamily || 'Plus Jakarta Sans',
        fontFamilyDisplay: partner.branding.fontFamilyDisplay || 'Outfit',
        customFontUrl: partner.branding.customFontUrl || '',
        customCss: partner.branding.customCss || ''
      });
    }
    if (partner?.layout) {
      setLayout({
        sidebarPosition: partner.layout.sidebarPosition || 'left',
        sidebarWidth: partner.layout.sidebarWidth || 240,
        sidebarCollapsed: partner.layout.sidebarCollapsed || false,
        headerHeight: partner.layout.headerHeight || 64,
        panelOrder: partner.layout.panelOrder || Object.keys(PANEL_LABELS),
        hiddenPanels: partner.layout.hiddenPanels || [],
        compactMode: partner.layout.compactMode || false
      });
    }
  }, [partner]);

  const brandingEndpoint = partnerId
    ? `/api/admin/partners/${partnerId}`
    : '/api/whitelabel/my-partner/branding';

  const saveBrandingMutation = useMutation({
    mutationFn: (data) => {
      if (partnerId) {
        return apiRequest('PATCH', brandingEndpoint, { branding: data });
      }
      return apiRequest('PATCH', brandingEndpoint, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      toast({ title: 'Branding saved successfully' });
    },
    onError: (err) => toast({ title: 'Failed to save', description: err.message, variant: 'destructive' }),
  });

  const layoutEndpoint = partnerId
    ? `/api/admin/partners/${partnerId}`
    : '/api/whitelabel/my-partner/layout';

  const saveLayoutMutation = useMutation({
    mutationFn: (data) => {
      if (partnerId) {
        return apiRequest('PATCH', layoutEndpoint, { layout: data });
      }
      return apiRequest('PATCH', layoutEndpoint, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      toast({ title: 'Layout saved successfully' });
    },
    onError: (err) => toast({ title: 'Failed to save', description: err.message, variant: 'destructive' }),
  });

  const handleUpload = async (file, type) => {
    try {
      const res = await fetch('/api/uploads/request-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type })
      });
      const { uploadURL, objectPath } = await res.json();
      await fetch(uploadURL, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      const fileUrl = `/objects${objectPath}`;
      if (type === 'logo') {
        setBranding(prev => ({ ...prev, logoUrl: fileUrl }));
      } else {
        setBranding(prev => ({ ...prev, faviconUrl: fileUrl }));
      }
      toast({ title: `${type === 'logo' ? 'Logo' : 'Favicon'} uploaded` });
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
    }
  };

  const movePanel = (index, direction) => {
    const newOrder = [...layout.panelOrder];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newOrder.length) return;
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    setLayout(prev => ({ ...prev, panelOrder: newOrder }));
  };

  const togglePanelVisibility = (panel) => {
    setLayout(prev => ({
      ...prev,
      hiddenPanels: prev.hiddenPanels.includes(panel)
        ? prev.hiddenPanels.filter(p => p !== panel)
        : [...prev.hiddenPanels, panel]
    }));
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const currentTheme = themeMode === 'light' ? branding.lightTheme : branding.darkTheme;
  const setCurrentTheme = (updates) => {
    if (themeMode === 'light') {
      setBranding(prev => ({ ...prev, lightTheme: { ...prev.lightTheme, ...updates } }));
    } else {
      setBranding(prev => ({ ...prev, darkTheme: { ...prev.darkTheme, ...updates } }));
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <Palette className="w-8 h-8 text-violet-500" />
              White-Label Customizer
            </h1>
            <p className="text-muted-foreground mt-1">
              {partner?.name ? `Customizing: ${partner.name}` : 'Customize your branded experience'}
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/50 border h-auto flex-wrap">
            <TabsTrigger value="theme" className="gap-2" data-testid="tab-theme">
              <Palette className="w-4 h-4" /> Color Theme
            </TabsTrigger>
            <TabsTrigger value="typography" className="gap-2" data-testid="tab-typography">
              <Type className="w-4 h-4" /> Typography
            </TabsTrigger>
            <TabsTrigger value="branding" className="gap-2" data-testid="tab-branding">
              <Image className="w-4 h-4" /> Logo & Icons
            </TabsTrigger>
            <TabsTrigger value="layout" className="gap-2" data-testid="tab-layout">
              <Layout className="w-4 h-4" /> Panel & Layout
            </TabsTrigger>
          </TabsList>

          {/* COLOR THEME */}
          <TabsContent value="theme" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Color Theme</CardTitle>
                        <CardDescription>Customize all colors for light and dark modes</CardDescription>
                      </div>
                      <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                        <Button
                          variant={themeMode === 'light' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setThemeMode('light')}
                          data-testid="button-light-mode"
                        >
                          <Sun className="w-4 h-4 mr-1" /> Light
                        </Button>
                        <Button
                          variant={themeMode === 'dark' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setThemeMode('dark')}
                          data-testid="button-dark-mode"
                        >
                          <Moon className="w-4 h-4 mr-1" /> Dark
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <ColorInput label="Primary" value={currentTheme.primary} onChange={(v) => setCurrentTheme({ primary: v })} />
                      <ColorInput label="Primary Foreground" value={currentTheme.primaryForeground} onChange={(v) => setCurrentTheme({ primaryForeground: v })} />
                      <ColorInput label="Background" value={currentTheme.background} onChange={(v) => setCurrentTheme({ background: v })} />
                      <ColorInput label="Foreground" value={currentTheme.foreground} onChange={(v) => setCurrentTheme({ foreground: v })} />
                      <ColorInput label="Card" value={currentTheme.card} onChange={(v) => setCurrentTheme({ card: v })} />
                      <ColorInput label="Card Foreground" value={currentTheme.cardForeground} onChange={(v) => setCurrentTheme({ cardForeground: v })} />
                      <ColorInput label="Secondary" value={currentTheme.secondary} onChange={(v) => setCurrentTheme({ secondary: v })} />
                      <ColorInput label="Secondary Foreground" value={currentTheme.secondaryForeground} onChange={(v) => setCurrentTheme({ secondaryForeground: v })} />
                      <ColorInput label="Muted" value={currentTheme.muted} onChange={(v) => setCurrentTheme({ muted: v })} />
                      <ColorInput label="Muted Foreground" value={currentTheme.mutedForeground} onChange={(v) => setCurrentTheme({ mutedForeground: v })} />
                      <ColorInput label="Accent" value={currentTheme.accent} onChange={(v) => setCurrentTheme({ accent: v })} />
                      <ColorInput label="Accent Foreground" value={currentTheme.accentForeground} onChange={(v) => setCurrentTheme({ accentForeground: v })} />
                      <ColorInput label="Border" value={currentTheme.border} onChange={(v) => setCurrentTheme({ border: v })} />
                      <ColorInput label="Ring (Focus)" value={currentTheme.ring} onChange={(v) => setCurrentTheme({ ring: v })} />
                      <ColorInput label="Destructive" value={currentTheme.destructive} onChange={(v) => setCurrentTheme({ destructive: v })} />
                      <ColorInput label="Border Radius" value={currentTheme.radius} onChange={(v) => setCurrentTheme({ radius: v })} />
                    </div>
                    <div className="flex gap-3 mt-6">
                      <Button
                        onClick={() => saveBrandingMutation.mutate(branding)}
                        disabled={saveBrandingMutation.isPending}
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                        data-testid="button-save-theme"
                      >
                        {saveBrandingMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        <Save className="w-4 h-4 mr-2" /> Save Theme
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (themeMode === 'light') {
                            setBranding(prev => ({ ...prev, lightTheme: { ...DEFAULT_LIGHT } }));
                          } else {
                            setBranding(prev => ({ ...prev, darkTheme: { ...DEFAULT_DARK } }));
                          }
                        }}
                        data-testid="button-reset-theme"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" /> Reset to Default
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className="rounded-lg border p-4 space-y-3"
                    style={{
                      background: `hsl(${currentTheme.background})`,
                      color: `hsl(${currentTheme.foreground})`,
                      borderColor: `hsl(${currentTheme.border})`
                    }}
                  >
                    <div
                      className="rounded-md p-3"
                      style={{ background: `hsl(${currentTheme.card})`, borderColor: `hsl(${currentTheme.border})`, border: '1px solid' }}
                    >
                      <div className="text-sm font-semibold" style={{ color: `hsl(${currentTheme.cardForeground})` }}>
                        {branding.appName || 'App Name'}
                      </div>
                      <div className="text-xs mt-1" style={{ color: `hsl(${currentTheme.mutedForeground})` }}>
                        {branding.tagline || 'Your tagline here'}
                      </div>
                    </div>
                    <div
                      className="rounded-md px-4 py-2 text-center text-sm font-medium"
                      style={{
                        background: `hsl(${currentTheme.primary})`,
                        color: `hsl(${currentTheme.primaryForeground})`,
                        borderRadius: currentTheme.radius
                      }}
                    >
                      Primary Button
                    </div>
                    <div
                      className="rounded-md px-4 py-2 text-center text-sm"
                      style={{
                        background: `hsl(${currentTheme.secondary})`,
                        color: `hsl(${currentTheme.secondaryForeground})`,
                        borderRadius: currentTheme.radius
                      }}
                    >
                      Secondary Button
                    </div>
                    <div
                      className="rounded-md px-4 py-2 text-center text-sm"
                      style={{
                        background: `hsl(${currentTheme.destructive})`,
                        color: `hsl(${currentTheme.destructiveForeground})`,
                        borderRadius: currentTheme.radius
                      }}
                    >
                      Destructive
                    </div>
                    <div
                      className="rounded-md p-2 text-xs"
                      style={{ background: `hsl(${currentTheme.muted})`, color: `hsl(${currentTheme.mutedForeground})` }}
                    >
                      Muted text area
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TYPOGRAPHY */}
          <TabsContent value="typography" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Font Selection</CardTitle>
                <CardDescription>Choose fonts for body text and headings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label>Body Font Family</Label>
                    <Select value={branding.fontFamily} onValueChange={(v) => setBranding(prev => ({ ...prev, fontFamily: v }))}>
                      <SelectTrigger data-testid="select-body-font">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GOOGLE_FONTS.map(font => (
                          <SelectItem key={font} value={font}>{font}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="p-4 rounded-lg bg-muted/50 border" style={{ fontFamily: `'${branding.fontFamily}', sans-serif` }}>
                      <p className="text-sm">The quick brown fox jumps over the lazy dog.</p>
                      <p className="text-xs text-muted-foreground mt-1">ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label>Display / Heading Font</Label>
                    <Select value={branding.fontFamilyDisplay} onValueChange={(v) => setBranding(prev => ({ ...prev, fontFamilyDisplay: v }))}>
                      <SelectTrigger data-testid="select-display-font">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GOOGLE_FONTS.map(font => (
                          <SelectItem key={font} value={font}>{font}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="p-4 rounded-lg bg-muted/50 border" style={{ fontFamily: `'${branding.fontFamilyDisplay}', sans-serif` }}>
                      <p className="text-lg font-bold">Heading Preview</p>
                      <p className="text-xs text-muted-foreground mt-1">Used for h1, h2, h3 and display text</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Custom Google Fonts URL (optional)</Label>
                  <Input
                    value={branding.customFontUrl}
                    onChange={(e) => setBranding(prev => ({ ...prev, customFontUrl: e.target.value }))}
                    placeholder="https://fonts.googleapis.com/css2?family=CustomFont:wght@400;700&display=swap"
                    data-testid="input-custom-font-url"
                  />
                  <p className="text-xs text-muted-foreground">Import any Google Font by pasting its CSS URL</p>
                </div>
                <Button
                  onClick={() => saveBrandingMutation.mutate(branding)}
                  disabled={saveBrandingMutation.isPending}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                  data-testid="button-save-typography"
                >
                  {saveBrandingMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  <Save className="w-4 h-4 mr-2" /> Save Typography
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LOGO & ICONS */}
          <TabsContent value="branding" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>App Name & Tagline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>App Name</Label>
                    <Input
                      value={branding.appName}
                      onChange={(e) => setBranding(prev => ({ ...prev, appName: e.target.value }))}
                      placeholder="Your App Name"
                      data-testid="input-app-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tagline</Label>
                    <Input
                      value={branding.tagline}
                      onChange={(e) => setBranding(prev => ({ ...prev, tagline: e.target.value }))}
                      placeholder="Your tagline here"
                      data-testid="input-tagline"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Logo Upload</CardTitle>
                  <CardDescription>Upload your company logo (PNG, SVG recommended)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    {branding.logoUrl ? (
                      <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white overflow-hidden">
                        <img src={branding.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl border-2 border-dashed flex items-center justify-center text-muted-foreground">
                        <Image className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], 'logo')}
                      />
                      <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} data-testid="button-upload-logo">
                        <Upload className="w-4 h-4 mr-2" /> Upload Logo
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Or enter logo URL</Label>
                    <Input
                      value={branding.logoUrl}
                      onChange={(e) => setBranding(prev => ({ ...prev, logoUrl: e.target.value }))}
                      placeholder="https://example.com/logo.png"
                      data-testid="input-logo-url"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Favicon Upload</CardTitle>
                  <CardDescription>Upload a favicon/icon for the browser tab</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    {branding.faviconUrl ? (
                      <div className="w-10 h-10 rounded border flex items-center justify-center bg-white overflow-hidden">
                        <img src={branding.faviconUrl} alt="Favicon" className="max-w-full max-h-full" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded border-2 border-dashed flex items-center justify-center text-muted-foreground">
                        <Monitor className="w-4 h-4" />
                      </div>
                    )}
                    <div>
                      <input
                        ref={faviconInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], 'favicon')}
                      />
                      <Button variant="outline" size="sm" onClick={() => faviconInputRef.current?.click()} data-testid="button-upload-favicon">
                        <Upload className="w-4 h-4 mr-2" /> Upload Favicon
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Or enter favicon URL</Label>
                    <Input
                      value={branding.faviconUrl}
                      onChange={(e) => setBranding(prev => ({ ...prev, faviconUrl: e.target.value }))}
                      placeholder="https://example.com/favicon.ico"
                      data-testid="input-favicon-url"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Custom CSS</CardTitle>
                  <CardDescription>Add custom CSS overrides (advanced)</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={branding.customCss}
                    onChange={(e) => setBranding(prev => ({ ...prev, customCss: e.target.value }))}
                    placeholder={`.sidebar { border-radius: 0; }\n.header { box-shadow: none; }`}
                    rows={6}
                    className="font-mono text-xs"
                    data-testid="input-custom-css"
                  />
                </CardContent>
              </Card>
            </div>

            <Button
              onClick={() => saveBrandingMutation.mutate(branding)}
              disabled={saveBrandingMutation.isPending}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
              data-testid="button-save-branding"
            >
              {saveBrandingMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Save className="w-4 h-4 mr-2" /> Save Branding
            </Button>
          </TabsContent>

          {/* PANEL & LAYOUT */}
          <TabsContent value="layout" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Layout Settings</CardTitle>
                  <CardDescription>Configure sidebar and header placement</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label>Sidebar Position</Label>
                    <Select value={layout.sidebarPosition} onValueChange={(v) => setLayout(prev => ({ ...prev, sidebarPosition: v }))}>
                      <SelectTrigger data-testid="select-sidebar-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Sidebar Width (px)</Label>
                    <Input
                      type="number"
                      value={layout.sidebarWidth}
                      onChange={(e) => setLayout(prev => ({ ...prev, sidebarWidth: parseInt(e.target.value) || 240 }))}
                      min={180}
                      max={400}
                      data-testid="input-sidebar-width"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Header Height (px)</Label>
                    <Input
                      type="number"
                      value={layout.headerHeight}
                      onChange={(e) => setLayout(prev => ({ ...prev, headerHeight: parseInt(e.target.value) || 64 }))}
                      min={48}
                      max={100}
                      data-testid="input-header-height"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <div className="text-sm font-medium">Start Collapsed</div>
                      <div className="text-xs text-muted-foreground">Sidebar starts in collapsed state</div>
                    </div>
                    <Switch
                      checked={layout.sidebarCollapsed}
                      onCheckedChange={(v) => setLayout(prev => ({ ...prev, sidebarCollapsed: v }))}
                      data-testid="switch-sidebar-collapsed"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <div className="text-sm font-medium">Compact Mode</div>
                      <div className="text-xs text-muted-foreground">Reduce padding and spacing throughout</div>
                    </div>
                    <Switch
                      checked={layout.compactMode}
                      onCheckedChange={(v) => setLayout(prev => ({ ...prev, compactMode: v }))}
                      data-testid="switch-compact-mode"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Panel Order & Visibility</CardTitle>
                  <CardDescription>Drag to reorder and toggle panel visibility in sidebar</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {layout.panelOrder.map((panel, index) => (
                      <div
                        key={panel}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          layout.hiddenPanels.includes(panel) ? 'opacity-50 bg-muted/30' : 'bg-card'
                        }`}
                        data-testid={`panel-item-${panel}`}
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{PANEL_LABELS[panel] || panel}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => movePanel(index, 'up')}
                            disabled={index === 0}
                            className="h-7 w-7 p-0"
                            data-testid={`button-move-up-${panel}`}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => movePanel(index, 'down')}
                            disabled={index === layout.panelOrder.length - 1}
                            className="h-7 w-7 p-0"
                            data-testid={`button-move-down-${panel}`}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => togglePanelVisibility(panel)}
                            className="h-7 w-7 p-0"
                            data-testid={`button-toggle-${panel}`}
                          >
                            {layout.hiddenPanels.includes(panel) ? (
                              <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
                            ) : (
                              <Eye className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={() => saveLayoutMutation.mutate(layout)}
                    disabled={saveLayoutMutation.isPending}
                    className="w-full mt-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                    data-testid="button-save-layout"
                  >
                    {saveLayoutMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    <Save className="w-4 h-4 mr-2" /> Save Layout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

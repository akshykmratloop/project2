import { createContext, useContext, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './use-auth';

const WhiteLabelContext = createContext(null);

const CSS_VAR_MAP = {
  primary: '--primary',
  primaryForeground: '--primary-foreground',
  background: '--background',
  foreground: '--foreground',
  card: '--card',
  cardForeground: '--card-foreground',
  secondary: '--secondary',
  secondaryForeground: '--secondary-foreground',
  muted: '--muted',
  mutedForeground: '--muted-foreground',
  accent: '--accent',
  accentForeground: '--accent-foreground',
  destructive: '--destructive',
  destructiveForeground: '--destructive-foreground',
  border: '--border',
  input: '--input',
  ring: '--ring',
  radius: '--radius'
};

function applyTheme(theme, selector) {
  const el = selector === ':root' ? document.documentElement : document.querySelector(selector);
  if (!el || !theme) return;
  Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
    if (theme[key]) {
      el.style.setProperty(cssVar, theme[key]);
    }
  });
}

function applyBranding(branding) {
  if (!branding) return;

  if (branding.lightTheme) {
    applyTheme(branding.lightTheme, ':root');
  }
  if (branding.darkTheme) {
    const style = document.getElementById('wl-dark-theme') || document.createElement('style');
    style.id = 'wl-dark-theme';
    const vars = Object.entries(CSS_VAR_MAP)
      .filter(([key]) => branding.darkTheme[key])
      .map(([key, cssVar]) => `${cssVar}: ${branding.darkTheme[key]};`)
      .join('\n    ');
    style.textContent = `.dark {\n    ${vars}\n  }`;
    if (!document.getElementById('wl-dark-theme')) {
      document.head.appendChild(style);
    }
  }

  if (branding.fontFamily) {
    document.documentElement.style.setProperty('--font-sans', `'${branding.fontFamily}', sans-serif`);
  }
  if (branding.fontFamilyDisplay) {
    document.documentElement.style.setProperty('--font-display', `'${branding.fontFamilyDisplay}', sans-serif`);
  }
  if (branding.customFontUrl) {
    const existing = document.getElementById('wl-custom-font');
    if (!existing) {
      const link = document.createElement('link');
      link.id = 'wl-custom-font';
      link.rel = 'stylesheet';
      link.href = branding.customFontUrl;
      document.head.appendChild(link);
    }
  }
  if (branding.faviconUrl) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = branding.faviconUrl;
  }
  if (branding.appName) {
    document.title = branding.appName;
  }
  if (branding.customCss) {
    const existing = document.getElementById('wl-custom-css');
    if (existing) existing.remove();
    const style = document.createElement('style');
    style.id = 'wl-custom-css';
    style.textContent = branding.customCss;
    document.head.appendChild(style);
  }
}

export function useWhiteLabel() {
  const context = useContext(WhiteLabelContext);
  return context || { partner: null, isLoading: false };
}

export function useWhiteLabelData() {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['/api/whitelabel/branding'],
    enabled: !!user,
  });

  useEffect(() => {
    if (data?.partner?.branding) {
      applyBranding(data.partner.branding);
    }
  }, [data]);

  return {
    partner: data?.partner || null,
    isLoading,
    layout: data?.partner?.layout || null,
    branding: data?.partner?.branding || null,
    appName: data?.partner?.branding?.appName || 'Chatter-Box.ai'
  };
}

export function useAdminRole() {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery({
    queryKey: ['/api/admin/me'],
    enabled: !!user,
  });

  const isImpersonating = !!(user as any)?.isImpersonating;

  return {
    role: data?.role || 'ADMIN',
    partnerId: data?.partnerId || null,
    isSystemAdmin: !isImpersonating && data?.role === 'SYSTEM_ADMIN',
    isSuperAdmin: !isImpersonating && (data?.role === 'SUPER_ADMIN' || data?.role === 'SYSTEM_ADMIN'),
    isPartnerAdmin: !isImpersonating && data?.role === 'TENANT_OWNER',
    isImpersonating,
    isLoading
  };
}

export { WhiteLabelContext, applyBranding };

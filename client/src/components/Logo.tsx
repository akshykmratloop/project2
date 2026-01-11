import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "icon" | "wordmark";
  className?: string;
}

const sizeConfig = {
  sm: { icon: 24, text: "text-lg", gap: "gap-1.5" },
  md: { icon: 32, text: "text-xl", gap: "gap-2" },
  lg: { icon: 40, text: "text-2xl", gap: "gap-2.5" },
  xl: { icon: 56, text: "text-3xl", gap: "gap-3" },
};

export function Logo({ size = "md", variant = "full", className }: LogoProps) {
  const config = sizeConfig[size];
  
  const LogoIcon = () => (
    <svg
      width={config.icon}
      height={config.icon}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0"
    >
      <defs>
        <linearGradient id="primaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(195 90% 50%)" />
        </linearGradient>
        <linearGradient id="accentGradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(195 90% 50%)" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
      
      <rect
        x="4"
        y="8"
        width="28"
        height="22"
        rx="6"
        fill="url(#primaryGradient)"
      />
      <polygon
        points="12,30 12,38 20,30"
        fill="url(#primaryGradient)"
      />
      
      <rect
        x="16"
        y="18"
        width="28"
        height="20"
        rx="5"
        fill="url(#accentGradient)"
      />
      <polygon
        points="36,38 36,44 28,38"
        fill="url(#accentGradient)"
      />
      
      <g fill="white" opacity="0.95">
        <circle cx="24" cy="27" r="2" />
        <circle cx="30" cy="27" r="2" />
        <circle cx="36" cy="27" r="2" />
      </g>
      
      <circle
        cx="40"
        cy="14"
        r="6"
        fill="hsl(160 84% 45%)"
        stroke="hsl(var(--background))"
        strokeWidth="2"
      />
      <path
        d="M38 14 L39.5 15.5 L43 12"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );

  const Wordmark = () => (
    <div className={cn("font-bold tracking-tight", config.text)}>
      <span className="text-foreground">chatter</span>
      <span className="text-primary">-box</span>
      <span className="text-muted-foreground font-medium">.ai</span>
    </div>
  );

  if (variant === "icon") {
    return (
      <div className={cn("inline-flex", className)} data-testid="logo-icon">
        <LogoIcon />
      </div>
    );
  }

  if (variant === "wordmark") {
    return (
      <div className={cn("inline-flex", className)} data-testid="logo-wordmark">
        <Wordmark />
      </div>
    );
  }

  return (
    <div
      className={cn("inline-flex items-center", config.gap, className)}
      data-testid="logo-full"
    >
      <LogoIcon />
      <Wordmark />
    </div>
  );
}

export function LogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("flex-shrink-0", className)}
      data-testid="logo-mark"
    >
      <defs>
        <linearGradient id="primaryGradientMark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(195 90% 50%)" />
        </linearGradient>
        <linearGradient id="accentGradientMark" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(195 90% 50%)" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
      
      <rect
        x="4"
        y="8"
        width="28"
        height="22"
        rx="6"
        fill="url(#primaryGradientMark)"
      />
      <polygon
        points="12,30 12,38 20,30"
        fill="url(#primaryGradientMark)"
      />
      
      <rect
        x="16"
        y="18"
        width="28"
        height="20"
        rx="5"
        fill="url(#accentGradientMark)"
      />
      <polygon
        points="36,38 36,44 28,38"
        fill="url(#accentGradientMark)"
      />
      
      <g fill="white" opacity="0.95">
        <circle cx="24" cy="27" r="2" />
        <circle cx="30" cy="27" r="2" />
        <circle cx="36" cy="27" r="2" />
      </g>
      
      <circle
        cx="40"
        cy="14"
        r="6"
        fill="hsl(160 84% 45%)"
        stroke="hsl(var(--background))"
        strokeWidth="2"
      />
      <path
        d="M38 14 L39.5 15.5 L43 12"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

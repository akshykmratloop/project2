import { Logo, LogoMark } from "@/components/Logo";
import { Card } from "@/components/ui/card";

export default function LogoShowcase() {
  return (
    <div className="min-h-screen bg-background p-8 md:p-16">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Brand Identity
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            chatter-box.ai logo system featuring modern, professional design elements 
            for a customer experience platform.
          </p>
        </div>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Primary Logo</h2>
          <Card className="p-8 md:p-12 flex items-center justify-center">
            <Logo size="xl" variant="full" />
          </Card>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Logo Sizes</h2>
          <Card className="p-8 space-y-8">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">XL</span>
                <Logo size="xl" />
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">Large</span>
                <Logo size="lg" />
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">Medium (default)</span>
                <Logo size="md" />
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">Small</span>
                <Logo size="sm" />
              </div>
            </div>
          </Card>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Logo Variants</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-8 flex flex-col items-center gap-4">
              <span className="text-sm text-muted-foreground">Full Logo</span>
              <Logo size="lg" variant="full" />
            </Card>
            <Card className="p-8 flex flex-col items-center gap-4">
              <span className="text-sm text-muted-foreground">Icon Only</span>
              <Logo size="lg" variant="icon" />
            </Card>
            <Card className="p-8 flex flex-col items-center gap-4">
              <span className="text-sm text-muted-foreground">Wordmark Only</span>
              <Logo size="lg" variant="wordmark" />
            </Card>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Icon Mark</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="p-6 flex flex-col items-center gap-3">
              <LogoMark size={64} />
              <span className="text-sm text-muted-foreground">64px</span>
            </Card>
            <Card className="p-6 flex flex-col items-center gap-3">
              <LogoMark size={48} />
              <span className="text-sm text-muted-foreground">48px</span>
            </Card>
            <Card className="p-6 flex flex-col items-center gap-3">
              <LogoMark size={32} />
              <span className="text-sm text-muted-foreground">32px</span>
            </Card>
            <Card className="p-6 flex flex-col items-center gap-3">
              <LogoMark size={24} />
              <span className="text-sm text-muted-foreground">24px</span>
            </Card>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">On Dark Background</h2>
          <Card className="p-8 md:p-12 bg-slate-900 flex flex-col items-center gap-8">
            <Logo size="xl" className="[&_span]:text-white [&_span:last-child]:text-slate-400" />
            <div className="flex items-center gap-8">
              <LogoMark size={48} />
              <Logo size="md" variant="wordmark" className="[&_span]:text-white [&_span:last-child]:text-slate-400" />
            </div>
          </Card>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Brand Colors</h2>
          <div className="grid md:grid-cols-5 gap-4">
            <Card className="overflow-hidden">
              <div className="h-20 bg-primary"></div>
              <div className="p-4 space-y-1">
                <span className="font-medium text-sm">Primary</span>
                <p className="text-xs text-muted-foreground">HSL 195 90% 42%</p>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-20" style={{ background: 'hsl(195 90% 50%)' }}></div>
              <div className="p-4 space-y-1">
                <span className="font-medium text-sm">Teal Accent</span>
                <p className="text-xs text-muted-foreground">HSL 195 90% 50%</p>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-20" style={{ background: 'hsl(160 84% 45%)' }}></div>
              <div className="p-4 space-y-1">
                <span className="font-medium text-sm">Success Green</span>
                <p className="text-xs text-muted-foreground">HSL 160 84% 45%</p>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-20 bg-foreground"></div>
              <div className="p-4 space-y-1">
                <span className="font-medium text-sm">Foreground</span>
                <p className="text-xs text-muted-foreground">HSL 215 25% 12%</p>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-20 bg-muted"></div>
              <div className="p-4 space-y-1">
                <span className="font-medium text-sm">Muted</span>
                <p className="text-xs text-muted-foreground">HSL 210 20% 96%</p>
              </div>
            </Card>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Usage in Context</h2>
          <Card className="overflow-hidden">
            <header className="flex items-center justify-between px-6 py-4 border-b">
              <Logo size="md" />
              <nav className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="cursor-pointer hover:text-foreground transition-colors">Features</span>
                <span className="cursor-pointer hover:text-foreground transition-colors">Pricing</span>
                <span className="cursor-pointer hover:text-foreground transition-colors">About</span>
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">
                  Get Started
                </button>
              </nav>
            </header>
            <div className="p-8 md:p-12 bg-gradient-to-br from-primary/5 to-primary/10">
              <div className="max-w-xl space-y-4">
                <h3 className="text-3xl font-bold text-foreground">
                  Transform Customer Conversations with AI
                </h3>
                <p className="text-muted-foreground">
                  chatter-box.ai delivers intelligent, automated customer experiences 
                  that feel personal and drive results.
                </p>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

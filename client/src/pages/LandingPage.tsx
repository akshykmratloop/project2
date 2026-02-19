import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Bot, Zap, MessageSquare, ArrowRight, CheckCircle2, Sparkles, Twitter, Facebook } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function LandingPage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl text-primary">
            <MessageSquare className="w-6 h-6 fill-primary/20" />
            <span>Chatter-Box<span className="text-muted-foreground">.ai</span></span>
          </div>
          <div className="flex items-center gap-4">
            {isLoading ? null : user ? (
              <Link href="/">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button variant="outline">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button className="font-semibold shadow-lg shadow-primary/25">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              New: GPT-4 Integration
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold leading-[1.1] tracking-tight text-foreground">
              Build smart AI chatbots <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
                visually.
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
              Design complex conversation flows with a drag-and-drop builder. Integrate OpenAI to make your bots truly intelligent. No coding required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href={user ? "/" : "/register"}>
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                  Start Building Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2">
                View Demo
              </Button>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>14-day free trial</span>
              </div>
            </div>
          </div>

          <div className="relative lg:h-[600px] w-full flex items-center justify-center animate-fade-in [animation-delay:200ms]">
            {/* Abstract Background Shapes */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-purple-500/20 rounded-full blur-[80px] translate-x-20 translate-y-20" />
            
            {/* UI Mockup */}
            <div className="relative w-full max-w-[600px] rounded-2xl border border-white/20 bg-white/50 backdrop-blur-xl shadow-2xl overflow-hidden glass-panel transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500">
              <div className="h-10 bg-white/50 border-b border-white/20 flex items-center px-4 gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="p-6 grid grid-cols-12 gap-6 h-[400px]">
                {/* Fake Sidebar */}
                <div className="col-span-3 space-y-3 hidden sm:block">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-10 rounded-lg bg-white/50 animate-pulse" style={{ opacity: 1 - i * 0.2 }} />
                  ))}
                </div>
                {/* Fake Canvas */}
                <div className="col-span-12 sm:col-span-9 relative">
                   {/* Nodes Mockup */}
                   <div className="absolute top-10 left-10 w-40 h-24 bg-white rounded-xl shadow-lg border border-primary/20 p-3 flex flex-col gap-2">
                      <div className="h-2 w-16 bg-blue-100 rounded-full" />
                      <div className="h-2 w-24 bg-gray-100 rounded-full" />
                      <div className="h-2 w-20 bg-gray-100 rounded-full" />
                   </div>
                   <div className="absolute top-40 left-60 w-40 h-24 bg-white rounded-xl shadow-lg border border-purple-500/20 p-3 flex flex-col gap-2">
                      <div className="h-2 w-16 bg-purple-100 rounded-full" />
                      <div className="h-2 w-24 bg-gray-100 rounded-full" />
                   </div>
                   {/* Connecting Line */}
                   <svg className="absolute inset-0 w-full h-full pointer-events-none">
                     <path d="M 130 82 C 130 132, 240 82, 240 160" stroke="#94a3b8" strokeWidth="2" fill="none" strokeDasharray="4" />
                   </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Everything you need to build</h2>
            <p className="text-muted-foreground">Powerful features to help you create, deploy, and analyze your chatbots.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-background border border-border/50 hover:shadow-xl transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">Visual Builder</h3>
              <p className="text-muted-foreground leading-relaxed">Drag and drop nodes to create complex flows. No coding required to build sophisticated logic.</p>
            </div>
            
            <div className="p-8 rounded-3xl bg-background border border-border/50 hover:shadow-xl transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">AI Integration</h3>
              <p className="text-muted-foreground leading-relaxed">Connect to OpenAI's GPT-4 to generate dynamic responses and handle complex queries intelligently.</p>
            </div>
            
            <div className="p-8 rounded-3xl bg-background border border-border/50 hover:shadow-xl transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">Multi-Channel</h3>
              <p className="text-muted-foreground leading-relaxed">Deploy your bots to websites, WhatsApp, Messenger, and more from a single platform.</p>
              <div className="flex gap-2 mt-4">
                 <Facebook className="w-5 h-5 text-blue-600" />
                 <Twitter className="w-5 h-5 text-sky-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>© 2024 Chatter-Box.ai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

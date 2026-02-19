import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import BotBuilder from "@/pages/BotBuilder";
import BotSettings from "@/pages/BotSettings";
import Settings from "@/pages/Settings";
import Analytics from "@/pages/Analytics";
import Inbox from "@/pages/Inbox";
import Contacts from "@/pages/Contacts";
import Broadcasts from "@/pages/Broadcasts";
import AICenter from "@/pages/AICenter";
import Flows from "@/pages/Flows";
import Tools from "@/pages/Tools";
import ToolConfiguration from "@/pages/ToolConfiguration";
import LandingPage from "@/pages/LandingPage";
import AuthPage from "@/pages/AuthPage";
import LogoShowcase from "@/pages/LogoShowcase";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={AuthPage} />
        <Route path="/register" component={AuthPage} />
        <Route path="/forgot-password" component={AuthPage} />
        <Route path="/reset-password" component={AuthPage} />
        <Route path="/logo" component={LogoShowcase} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Analytics} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/inbox" component={Inbox} />
      <Route path="/contacts" component={Contacts} />
      <Route path="/broadcasts" component={Broadcasts} />
      <Route path="/ai-center" component={AICenter} />
      <Route path="/flows" component={Flows} />
      <Route path="/tools" component={Tools} />
      <Route path="/tools/:toolId" component={ToolConfiguration} />
      <Route path="/settings" component={Settings} />
      <Route path="/bot/:id/flow/:flowId" component={BotBuilder} />
      <Route path="/bot/:id/settings" component={BotSettings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

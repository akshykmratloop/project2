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
import VoiceDashboard from "@/pages/voice/VoiceDashboard";
import VoiceFlowBuilder from "@/pages/voice/VoiceFlowBuilder";
import VoiceCampaigns from "@/pages/voice/VoiceCampaigns";
import VoiceSoftphone from "@/pages/voice/VoiceSoftphone";
import VoiceAnalytics from "@/pages/voice/VoiceAnalytics";
import VoiceCallLogs from "@/pages/voice/VoiceCallLogs";
import VoiceSettings from "@/pages/voice/VoiceSettings";
import VoiceNumbers from "@/pages/voice/VoiceNumbers";
import SuperAdminDashboard from "@/pages/admin/SuperAdminDashboard";
import SystemAdminDashboard from "@/pages/admin/SystemAdminDashboard";
import WhiteLabelCustomizer from "@/pages/admin/WhiteLabelCustomizer";
import HelpGuide from "@/pages/HelpGuide";
import DeveloperDocs from "@/pages/DeveloperDocs";
import Profile from "@/pages/Profile";
import CustomDashboards from "@/pages/CustomDashboards";
import CrmIntegration from "@/pages/CrmIntegration";
import { useAuth } from "@/hooks/use-auth";
import { useWhiteLabelData } from "@/hooks/use-whitelabel";
import { Loader2 } from "lucide-react";

function WhiteLabelWrapper({ children }) {
  useWhiteLabelData();
  return children;
}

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
    <WhiteLabelWrapper>
      <Switch>
        <Route path="/" component={Analytics} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/inbox" component={Inbox} />
        <Route path="/contacts" component={Contacts} />
        <Route path="/crm" component={CrmIntegration} />
        <Route path="/broadcasts" component={Broadcasts} />
        <Route path="/ai-center" component={AICenter} />
        <Route path="/flows" component={Flows} />
        <Route path="/tools" component={Tools} />
        <Route path="/tools/:toolId" component={ToolConfiguration} />
        <Route path="/settings" component={Settings} />
        <Route path="/bot/:id/flow/:flowId" component={BotBuilder} />
        <Route path="/bot/:id/settings" component={BotSettings} />
        <Route path="/voice/dashboard" component={VoiceDashboard} />
        <Route path="/voice/flow-builder" component={VoiceFlowBuilder} />
        <Route path="/voice/campaigns" component={VoiceCampaigns} />
        <Route path="/voice/softphone" component={VoiceSoftphone} />
        <Route path="/voice/analytics" component={VoiceAnalytics} />
        <Route path="/voice/call-logs" component={VoiceCallLogs} />
        <Route path="/voice/settings" component={VoiceSettings} />
        <Route path="/voice/numbers" component={VoiceNumbers} />
        <Route path="/profile" component={Profile} />
        <Route path="/custom-dashboards" component={CustomDashboards} />
        <Route path="/help" component={HelpGuide} />
        <Route path="/developer-docs" component={DeveloperDocs} />
        <Route path="/system-admin" component={SystemAdminDashboard} />
        <Route path="/admin" component={SuperAdminDashboard} />
        <Route path="/admin/partners/:id/customize" component={WhiteLabelCustomizer} />
        <Route path="/admin/customize" component={WhiteLabelCustomizer} />
        <Route component={NotFound} />
      </Switch>
    </WhiteLabelWrapper>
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

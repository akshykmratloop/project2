import { AppLayout } from "@/components/layout/AppLayout";
import { useBots } from "@/hooks/use-bots";
import { CreateBotDialog } from "@/components/CreateBotDialog";
import { BotCard } from "@/components/BotCard";
import { Loader2, Search, Bot } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

export default function Dashboard() {
  const { data: bots, isLoading } = useBots();
  const [search, setSearch] = useState("");
  const { user } = useAuth();

  const filteredBots = bots?.filter(bot => 
    bot.name.toLowerCase().includes(search.toLowerCase()) || 
    bot.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 animate-fade-in">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Welcome back, {user?.firstName || 'User'} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your chat bots and monitor their performance.
            </p>
          </div>
          <CreateBotDialog />
        </div>

        {/* Stats Section (Placeholder) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-sm">
            <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Bots</div>
            <div className="text-3xl font-bold mt-2 font-display">{bots?.length || 0}</div>
          </div>
          <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-sm">
            <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Active Conversations</div>
            <div className="text-3xl font-bold mt-2 font-display">0</div>
          </div>
          <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-sm">
            <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Messages Sent</div>
            <div className="text-3xl font-bold mt-2 font-display">0</div>
          </div>
        </div>

        {/* Filters */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            className="pl-9 h-11 rounded-xl border-border/50 bg-card hover:bg-card/50 focus:bg-card transition-colors max-w-md" 
            placeholder="Search your bots..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Bots Grid */}
        {filteredBots && filteredBots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBots.map((bot) => (
              <BotCard key={bot.id} bot={bot} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border/50 rounded-2xl bg-card/30">
            <div className="p-4 bg-muted rounded-full mb-4">
              <Bot className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No bots found</h3>
            <p className="text-muted-foreground max-w-sm mt-2 mb-6">
              {search ? "Try adjusting your search terms." : "Get started by creating your first AI chatbot."}
            </p>
            {!search && <CreateBotDialog />}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

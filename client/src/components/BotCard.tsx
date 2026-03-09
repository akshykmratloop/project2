import type { Bot } from "@shared/types";
import { Link } from "wouter";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MoreHorizontal, 
  MessageSquare, 
  Bot as BotIcon, 
  Trash2, 
  Edit,
  Settings,
  Globe,
  ArrowRight
} from "lucide-react";
import { SiWhatsapp, SiFacebook, SiInstagram, SiTelegram } from "react-icons/si";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteBot } from "@/hooks/use-bots";
import { useToast } from "@/hooks/use-toast";

interface BotCardProps {
  bot: Bot;
}

const channelIcons = [
  { key: "web", icon: Globe, color: "text-primary", label: "Web Chat" },
  { key: "whatsapp", icon: SiWhatsapp, color: "text-green-500", label: "WhatsApp" },
  { key: "messenger", icon: SiFacebook, color: "text-blue-500", label: "Messenger" },
  { key: "instagram", icon: SiInstagram, color: "text-pink-500", label: "Instagram" },
  { key: "telegram", icon: SiTelegram, color: "text-sky-500", label: "Telegram" },
];

const activityPoints = "0,6 4,4 8,7 12,3 16,5 20,2 24,4 28,1";

export function BotCard({ bot }: BotCardProps) {
  const { mutate: deleteBot, isPending } = useDeleteBot();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this bot?")) {
      deleteBot(bot.id, {
        onSuccess: () => {
          toast({ title: "Bot deleted", description: "The bot was successfully removed." });
        },
      });
    }
  };

  const hasChannels = (bot as any).hasMetaIntegration || (bot as any).hasXIntegration;

  return (
    <Card 
      className="group relative card-interactive border-border/50" 
      data-testid={`card-bot-${bot.id}`}
    >
      <div className="absolute top-0 left-0 w-full h-0.5 bg-[image:var(--gradient-brand)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-[image:var(--gradient-brand-soft)]">
              <BotIcon className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="font-display text-base truncate" data-testid={`text-bot-name-${bot.id}`}>
                {bot.name}
              </CardTitle>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Badge 
              variant="default" 
              className="text-[10px] px-1.5 py-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 no-default-hover-elevate no-default-active-elevate"
              data-testid={`badge-status-${bot.id}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 inline-block" />
              Active
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-muted-foreground"
                  data-testid={`button-bot-menu-${bot.id}`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem asChild>
                  <Link href={`/bot/${bot.id}/flow`} className="cursor-pointer" data-testid={`link-edit-flow-${bot.id}`}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Flow
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/bot/${bot.id}/settings`} className="cursor-pointer" data-testid={`link-bot-settings-${bot.id}`}>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-destructive focus:text-destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                  data-testid={`button-delete-bot-${bot.id}`}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardDescription className="line-clamp-2 mt-2 text-xs" data-testid={`text-bot-description-${bot.id}`}>
          {bot.description || "No description provided."}
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MessageSquare className="w-3.5 h-3.5" />
            <span data-testid={`text-messages-${bot.id}`}>0 messages</span>
          </div>
          <div className="h-5 w-16">
            <svg viewBox="0 0 28 8" className="w-full h-full" preserveAspectRatio="none">
              <polyline
                points={activityPoints}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.4"
              />
            </svg>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Channels</span>
          <div className="flex items-center gap-1.5">
            {hasChannels ? (
              <>
                {(bot as any).hasMetaIntegration && (
                  <SiFacebook className="w-3.5 h-3.5 text-blue-500" />
                )}
                {(bot as any).hasXIntegration && (
                  <Globe className="w-3.5 h-3.5 text-sky-500" />
                )}
              </>
            ) : (
              <span className="text-[10px] text-muted-foreground">None configured</span>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-2">
        <Link href={`/bot/${bot.id}/flow`} className="w-full">
          <Button 
            variant="outline" 
            className="w-full group/btn" 
            data-testid={`button-open-builder-${bot.id}`}
          >
            Open Builder
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-0.5" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

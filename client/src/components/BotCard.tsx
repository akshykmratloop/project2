import type { Bot } from "@shared/schema";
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
import { 
  MoreHorizontal, 
  MessageSquare, 
  Bot as BotIcon, 
  Trash2, 
  Edit,
  Settings,
  Facebook,
  Twitter 
} from "lucide-react";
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

  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-border/50 bg-gradient-to-b from-card to-card/50">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary mb-4 w-fit">
            <BotIcon className="w-6 h-6" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px]">
              <DropdownMenuItem asChild>
                <Link href={`/bot/${bot.id}/flow`} className="cursor-pointer">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Flow
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/bot/${bot.id}/settings`} className="cursor-pointer">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={handleDelete}
                disabled={isPending}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardTitle className="font-display text-xl">{bot.name}</CardTitle>
        <CardDescription className="line-clamp-2 mt-1.5 h-10">
          {bot.description || "No description provided."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex items-center text-xs text-muted-foreground space-x-4">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-2" />
            Active
          </div>
          <div className="flex items-center">
            <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
            0 messages
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-muted-foreground">Channels:</span>
          {(bot as any).hasMetaIntegration && <Facebook className="w-4 h-4 text-blue-600" />}
          {(bot as any).hasXIntegration && <Twitter className="w-4 h-4 text-sky-500" />}
          {!(bot as any).hasMetaIntegration && !(bot as any).hasXIntegration && (
            <span className="text-xs text-muted-foreground">None configured</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-2">
        <Link href={`/bot/${bot.id}/flow`} className="w-full">
          <Button variant="outline" className="w-full border-border/50 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-colors">
            Open Builder
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

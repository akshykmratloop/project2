import { Bot } from 'lucide-react';
import { CreateBotDialog } from '@/components/CreateBotDialog';

interface NoBotPromptProps {
  title?: string;
  description?: string;
}

export function NoBotPrompt({ 
  title = "Create a Bot First",
  description = "You need to create a bot before you can use this feature. Get started by creating your first AI chatbot."
}: NoBotPromptProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-4 bg-muted rounded-full mb-4">
        <Bot className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2" data-testid="text-no-bot-title">{title}</h3>
      <p className="text-muted-foreground max-w-md mb-6" data-testid="text-no-bot-description">
        {description}
      </p>
      <CreateBotDialog />
    </div>
  );
}

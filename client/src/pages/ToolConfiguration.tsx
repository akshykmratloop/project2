import { useParams, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import QRCodeGenerator from '@/components/tools/QRCodeGenerator';
import EntryPointLinks from '@/components/tools/EntryPointLinks';
import WebhooksManager from '@/components/tools/WebhooksManager';
import TagsManager from '@/components/tools/TagsManager';
import CustomFieldsManager from '@/components/tools/CustomFieldsManager';
import TriggersManager from '@/components/tools/TriggersManager';
import DripCampaignsManager from '@/components/tools/DripCampaignsManager';
import MagicLinksManager from '@/components/tools/MagicLinksManager';

const toolComponents: Record<string, React.ComponentType> = {
  'qr-generator': QRCodeGenerator,
  'entry-points': EntryPointLinks,
  'webhooks': WebhooksManager,
  'tags-manager': TagsManager,
  'custom-fields': CustomFieldsManager,
  'triggers-actions': TriggersManager,
  'drip-campaigns': DripCampaignsManager,
  'magic-links': MagicLinksManager,
};

const toolNames: Record<string, string> = {
  'qr-generator': 'QR Code Generator',
  'entry-points': 'Entry Point Links',
  'webhooks': 'Webhooks',
  'tags-manager': 'Tags Manager',
  'custom-fields': 'Custom Fields',
  'triggers-actions': 'Triggers & Actions',
  'drip-campaigns': 'Drip Campaigns',
  'magic-links': 'Magic Links',
};

export default function ToolConfiguration() {
  const { toolId } = useParams<{ toolId: string }>();
  
  const ToolComponent = toolId ? toolComponents[toolId] : null;
  const toolName = toolId ? toolNames[toolId] : 'Unknown Tool';

  if (!ToolComponent) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center gap-4">
            <Link href="/tools">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold">Tool Not Found</h1>
              <p className="text-muted-foreground">This tool configuration is not available yet.</p>
            </div>
          </div>
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              The tool "{toolId}" is coming soon. We're working on making it available.
            </p>
            <Link href="/tools">
              <Button>Back to Tools</Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Link href="/tools">
            <Button variant="ghost" size="icon" data-testid="button-back-to-tools">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold">{toolName}</h1>
            <p className="text-muted-foreground">Configure and manage your {toolName.toLowerCase()}</p>
          </div>
        </div>
        <ToolComponent />
      </div>
    </AppLayout>
  );
}

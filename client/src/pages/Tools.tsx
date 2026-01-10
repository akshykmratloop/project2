import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wrench, Link2, Webhook, FileJson, Code2, Database, ArrowRight } from 'lucide-react';

export default function Tools() {
  const tools = [
    {
      icon: <Webhook className="w-6 h-6" />,
      title: 'Webhooks',
      description: 'Connect external services and receive real-time updates',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: <Link2 className="w-6 h-6" />,
      title: 'API Access',
      description: 'Programmatic access to your bots and conversations',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      icon: <FileJson className="w-6 h-6" />,
      title: 'Data Export',
      description: 'Export your conversations and contact data',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: <Code2 className="w-6 h-6" />,
      title: 'Custom Code',
      description: 'Add custom JavaScript to your bot flows',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: <Database className="w-6 h-6" />,
      title: 'Custom Fields',
      description: 'Create custom data fields for contacts',
      color: 'from-cyan-500 to-blue-500',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Wrench className="w-6 h-6" />
            Tools
          </h1>
          <p className="text-muted-foreground">Advanced tools and integrations for power users</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <Card key={tool.title} className="hover-elevate transition-all cursor-pointer group">
              <CardHeader>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 text-white`}>
                  {tool.icon}
                </div>
                <CardTitle>{tool.title}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="ghost" className="w-full justify-between group-hover:bg-muted" data-testid={`button-${tool.title.toLowerCase().replace(' ', '-')}`}>
                  Open
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

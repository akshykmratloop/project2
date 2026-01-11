import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { Download, Copy, QrCode, Smartphone, Globe, MessageSquare, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import QRCode from 'qrcode';

interface Bot {
  id: number;
  name: string;
  webchatEnabled?: boolean;
  telegramEnabled?: boolean;
  telegramBotUsername?: string;
}

type QRType = 'url' | 'messenger' | 'whatsapp' | 'telegram' | 'webchat';

export default function QRCodeGenerator() {
  const { toast } = useToast();
  const [qrType, setQrType] = useState<QRType>('url');
  const [customUrl, setCustomUrl] = useState('');
  const [selectedBot, setSelectedBot] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrColor, setQrColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [qrSize, setQrSize] = useState('256');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const generateQRUrl = (): string => {
    const bot = bots?.find(b => b.id.toString() === selectedBot);
    const baseUrl = window.location.origin;
    
    switch (qrType) {
      case 'url':
        return customUrl || baseUrl;
      case 'messenger':
        return `https://m.me/${bot?.name || 'bot'}`;
      case 'whatsapp':
        return `https://wa.me/?text=Hi`;
      case 'telegram':
        return bot?.telegramBotUsername 
          ? `https://t.me/${bot.telegramBotUsername}`
          : 'https://t.me/';
      case 'webchat':
        return `${baseUrl}/chat/${bot?.id || ''}`;
      default:
        return baseUrl;
    }
  };

  const generateQR = async () => {
    const url = generateQRUrl();
    if (!url) {
      toast({ title: 'Please enter a URL', variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: parseInt(qrSize),
        margin: 2,
        color: {
          dark: qrColor,
          light: bgColor,
        },
        errorCorrectionLevel: 'H',
      });
      setQrDataUrl(dataUrl);
      toast({ title: 'QR Code generated successfully!' });
    } catch (error) {
      toast({ title: 'Failed to generate QR code', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `qrcode-${qrType}-${Date.now()}.png`;
    link.href = qrDataUrl;
    link.click();
    toast({ title: 'QR Code downloaded!' });
  };

  const copyQRUrl = async () => {
    const url = generateQRUrl();
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: 'URL copied to clipboard!' });
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    if (bots?.length && !selectedBot) {
      setSelectedBot(bots[0].id.toString());
    }
  }, [bots, selectedBot]);

  useEffect(() => {
    if (qrType === 'url' && customUrl) {
      generateQR();
    } else if (qrType !== 'url' && selectedBot) {
      generateQR();
    }
  }, [qrType, selectedBot, qrColor, bgColor, qrSize]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            Generate QR Code
          </CardTitle>
          <CardDescription>
            Create QR codes for your bot entry points, websites, or custom URLs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs value={qrType} onValueChange={(v) => setQrType(v as QRType)}>
            <TabsList className="grid grid-cols-5 w-full">
              <TabsTrigger value="url" className="text-xs">
                <Globe className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="messenger" className="text-xs">
                <MessageSquare className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="whatsapp" className="text-xs">
                <Smartphone className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="telegram" className="text-xs">
                <MessageSquare className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="webchat" className="text-xs">
                <Globe className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="url" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="custom-url">Custom URL</Label>
                <Input
                  id="custom-url"
                  placeholder="https://example.com"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  data-testid="input-custom-url"
                />
              </div>
            </TabsContent>

            <TabsContent value="messenger" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Select Bot</Label>
                <Select value={selectedBot} onValueChange={setSelectedBot}>
                  <SelectTrigger data-testid="select-bot-messenger">
                    <SelectValue placeholder="Select a bot" />
                  </SelectTrigger>
                  <SelectContent>
                    {bots?.map(bot => (
                      <SelectItem key={bot.id} value={bot.id.toString()}>
                        {bot.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Creates a link to open Messenger conversation with your bot
                </p>
              </div>
            </TabsContent>

            <TabsContent value="whatsapp" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Select Bot</Label>
                <Select value={selectedBot} onValueChange={setSelectedBot}>
                  <SelectTrigger data-testid="select-bot-whatsapp">
                    <SelectValue placeholder="Select a bot" />
                  </SelectTrigger>
                  <SelectContent>
                    {bots?.map(bot => (
                      <SelectItem key={bot.id} value={bot.id.toString()}>
                        {bot.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Creates a WhatsApp click-to-chat link
                </p>
              </div>
            </TabsContent>

            <TabsContent value="telegram" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Select Bot</Label>
                <Select value={selectedBot} onValueChange={setSelectedBot}>
                  <SelectTrigger data-testid="select-bot-telegram">
                    <SelectValue placeholder="Select a bot" />
                  </SelectTrigger>
                  <SelectContent>
                    {bots?.map(bot => (
                      <SelectItem key={bot.id} value={bot.id.toString()}>
                        {bot.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Creates a link to open Telegram conversation with your bot
                </p>
              </div>
            </TabsContent>

            <TabsContent value="webchat" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Select Bot</Label>
                <Select value={selectedBot} onValueChange={setSelectedBot}>
                  <SelectTrigger data-testid="select-bot-webchat">
                    <SelectValue placeholder="Select a bot" />
                  </SelectTrigger>
                  <SelectContent>
                    {bots?.map(bot => (
                      <SelectItem key={bot.id} value={bot.id.toString()}>
                        {bot.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Creates a link to your web chat widget
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qr-color">QR Color</Label>
              <div className="flex gap-2">
                <Input
                  id="qr-color"
                  type="color"
                  value={qrColor}
                  onChange={(e) => setQrColor(e.target.value)}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={qrColor}
                  onChange={(e) => setQrColor(e.target.value)}
                  className="flex-1"
                  data-testid="input-qr-color"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bg-color">Background</Label>
              <div className="flex gap-2">
                <Input
                  id="bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="flex-1"
                  data-testid="input-bg-color"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-size">Size</Label>
            <Select value={qrSize} onValueChange={setQrSize}>
              <SelectTrigger data-testid="select-qr-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="128">Small (128px)</SelectItem>
                <SelectItem value="256">Medium (256px)</SelectItem>
                <SelectItem value="512">Large (512px)</SelectItem>
                <SelectItem value="1024">Extra Large (1024px)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={generateQR} 
            className="w-full"
            disabled={isGenerating}
            data-testid="button-generate-qr"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4 mr-2" />
                Generate QR Code
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>
            Your generated QR code will appear here
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center min-h-[400px]">
          {qrDataUrl ? (
            <div className="space-y-6 text-center">
              <div className="p-4 bg-white rounded-xl shadow-lg inline-block">
                <img 
                  src={qrDataUrl} 
                  alt="Generated QR Code" 
                  className="max-w-full"
                  data-testid="img-qr-preview"
                />
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={downloadQR} data-testid="button-download-qr">
                  <Download className="w-4 h-4 mr-2" />
                  Download PNG
                </Button>
                <Button variant="outline" onClick={copyQRUrl} data-testid="button-copy-url">
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy URL
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground break-all max-w-xs">
                {generateQRUrl()}
              </p>
            </div>
          ) : (
            <div className="text-center text-muted-foreground">
              <QrCode className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p>Configure settings and click Generate to create your QR code</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

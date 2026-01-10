import { Node } from 'reactflow';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Plus, Trash2, Globe, Image, Video, FileText, Music, Link, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  CHANNEL_CONFIGS, 
  CHANNEL_LIST,
  TRIGGER_CONFIGS,
  ACTION_CONFIGS,
  MESSAGE_SUBTYPE_CONFIGS,
  ChannelType,
  MessageSubtype,
  TriggerType,
  ActionType,
  QuickReply,
  Button as ButtonType,
  getSupportedSubtypes,
  getTextLimit
} from '@/lib/flow-constants';

interface NodeInspectorProps {
  node: Node;
  onUpdate: (key: string, value: any) => void;
  onClose: () => void;
}

export function NodeInspector({ node, onUpdate, onClose }: NodeInspectorProps) {
  const channel = (node.data.channel as ChannelType) || 'omnichannel';
  const subtype = (node.data.subtype as MessageSubtype) || 'text';
  
  const updateChannelContent = (field: string, value: any) => {
    const currentContent = node.data.channelContent || {};
    const channelContent = currentContent[channel] || {};
    onUpdate('channelContent', {
      ...currentContent,
      [channel]: {
        ...channelContent,
        [field]: value
      }
    });
  };
  
  const getChannelContent = (field: string, defaultValue: any = '') => {
    return node.data.channelContent?.[channel]?.[field] ?? defaultValue;
  };

  return (
    <div className="w-96 border-l border-border bg-card shadow-xl z-20 absolute right-0 top-0 bottom-0 flex flex-col animate-fade-in">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-lg">Edit Node</h3>
          <p className="text-xs text-muted-foreground font-mono">{node.type}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-inspector">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {node.type === 'message' && (
            <MessageNodeInspector 
              node={node} 
              onUpdate={onUpdate}
              channel={channel}
              subtype={subtype}
              updateChannelContent={updateChannelContent}
              getChannelContent={getChannelContent}
            />
          )}

          {node.type === 'input' && (
            <InputNodeInspector node={node} onUpdate={onUpdate} channel={channel} />
          )}

          {node.type === 'ai' && (
            <AiNodeInspector node={node} onUpdate={onUpdate} channel={channel} />
          )}

          {node.type === 'condition' && (
            <ConditionNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'trigger' && (
            <TriggerNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'action' && (
            <ActionNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'delay' && (
            <DelayNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'http_request' && (
            <HttpRequestNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'split' && (
            <SplitNodeInspector node={node} onUpdate={onUpdate} />
          )}

          {node.type === 'go_to_flow' && (
            <GoToFlowNodeInspector node={node} onUpdate={onUpdate} />
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function ChannelSelector({ value, onChange }: { value: ChannelType; onChange: (v: ChannelType) => void }) {
  return (
    <div className="space-y-2">
      <Label>Channel</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ChannelType)}>
        <SelectTrigger data-testid="select-channel">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CHANNEL_LIST.map((ch) => {
            const Icon = ch.icon;
            return (
              <SelectItem key={ch.id} value={ch.id} data-testid={`channel-${ch.id}`}>
                <div className="flex items-center gap-2">
                  <Icon className={cn("w-4 h-4", ch.color)} />
                  <span>{ch.name}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

function SubtypeSelector({ channel, value, onChange }: { channel: ChannelType; value: MessageSubtype; onChange: (v: MessageSubtype) => void }) {
  const subtypes = getSupportedSubtypes(channel);
  const isValidSubtype = subtypes.includes(value);
  const effectiveValue = isValidSubtype ? value : subtypes[0];
  
  return (
    <div className="space-y-2">
      <Label>Message Type</Label>
      <Select value={effectiveValue} onValueChange={(v) => onChange(v as MessageSubtype)}>
        <SelectTrigger data-testid="select-subtype">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {subtypes.map((st) => {
            const config = MESSAGE_SUBTYPE_CONFIGS[st];
            const Icon = config.icon;
            return (
              <SelectItem key={st} value={st} data-testid={`subtype-${st}`}>
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span>{config.name}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">{MESSAGE_SUBTYPE_CONFIGS[effectiveValue]?.description}</p>
    </div>
  );
}

interface MessageNodeInspectorProps {
  node: Node;
  onUpdate: (key: string, value: any) => void;
  channel: ChannelType;
  subtype: MessageSubtype;
  updateChannelContent: (field: string, value: any) => void;
  getChannelContent: (field: string, defaultValue?: any) => any;
}

function MessageNodeInspector({ node, onUpdate, channel, subtype, updateChannelContent, getChannelContent }: MessageNodeInspectorProps) {
  const textLimit = getTextLimit(channel);
  const text = getChannelContent('text', '');
  const quickReplies: QuickReply[] = getChannelContent('quickReplies', []);
  const buttons: ButtonType[] = getChannelContent('buttons', []);
  
  const handleChannelChange = (newChannel: ChannelType) => {
    const supportedSubtypes = getSupportedSubtypes(newChannel);
    const currentSubtypeSupported = supportedSubtypes.includes(subtype);
    
    onUpdate('channel', newChannel);
    
    if (!currentSubtypeSupported) {
      onUpdate('subtype', supportedSubtypes[0] || 'text');
    }
  };
  
  const addQuickReply = () => {
    updateChannelContent('quickReplies', [...quickReplies, { title: '', payload: '' }]);
  };
  
  const updateQuickReply = (index: number, field: string, value: string) => {
    const updated = [...quickReplies];
    updated[index] = { ...updated[index], [field]: value };
    updateChannelContent('quickReplies', updated);
  };
  
  const removeQuickReply = (index: number) => {
    updateChannelContent('quickReplies', quickReplies.filter((_, i) => i !== index));
  };
  
  const addButton = () => {
    updateChannelContent('buttons', [...buttons, { type: 'postback', title: '', value: '' }]);
  };
  
  const updateButton = (index: number, field: string, value: string) => {
    const updated = [...buttons];
    updated[index] = { ...updated[index], [field]: value };
    updateChannelContent('buttons', updated);
  };
  
  const removeButton = (index: number) => {
    updateChannelContent('buttons', buttons.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <ChannelSelector value={channel} onChange={handleChannelChange} />
      <SubtypeSelector channel={channel} value={subtype} onChange={(v) => onUpdate('subtype', v)} />
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Message Text</Label>
          <span className={cn("text-xs", text.length > textLimit ? "text-red-500" : "text-muted-foreground")}>
            {text.length}/{textLimit}
          </span>
        </div>
        <Textarea 
          value={text} 
          onChange={(e) => {
            updateChannelContent('text', e.target.value);
            onUpdate('label', e.target.value);
          }}
          placeholder="Enter your message..."
          rows={4}
          data-testid="input-message-text"
        />
        {text.length > textLimit && (
          <p className="text-xs text-red-500">Message exceeds {channel} character limit</p>
        )}
      </div>

      {subtype === 'quick_replies' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Quick Replies (max 10)</Label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={addQuickReply}
              disabled={quickReplies.length >= 10}
              data-testid="button-add-quick-reply"
            >
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>
          {quickReplies.map((qr, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 space-y-2">
                <Input 
                  placeholder="Button title" 
                  value={qr.title}
                  onChange={(e) => updateQuickReply(i, 'title', e.target.value)}
                  maxLength={20}
                  data-testid={`input-qr-title-${i}`}
                />
                <Input 
                  placeholder="Payload (optional)"
                  value={qr.payload}
                  onChange={(e) => updateQuickReply(i, 'payload', e.target.value)}
                  className="text-xs font-mono"
                  data-testid={`input-qr-payload-${i}`}
                />
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => removeQuickReply(i)}
                data-testid={`button-remove-qr-${i}`}
              >
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {subtype === 'button_template' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Buttons (max 3)</Label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={addButton}
              disabled={buttons.length >= 3}
              data-testid="button-add-button"
            >
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>
          {buttons.map((btn, i) => (
            <div key={i} className="p-3 border rounded-lg space-y-2">
              <div className="flex gap-2">
                <Select value={btn.type} onValueChange={(v) => updateButton(i, 'type', v)}>
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="postback">Postback</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                  </SelectContent>
                </Select>
                <Input 
                  placeholder="Button title" 
                  value={btn.title}
                  onChange={(e) => updateButton(i, 'title', e.target.value)}
                  className="flex-1"
                  data-testid={`input-btn-title-${i}`}
                />
                <Button variant="ghost" size="icon" onClick={() => removeButton(i)}>
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
              <Input 
                placeholder={btn.type === 'url' ? 'https://...' : btn.type === 'phone' ? '+1234567890' : 'Payload'}
                value={btn.value}
                onChange={(e) => updateButton(i, 'value', e.target.value)}
                data-testid={`input-btn-value-${i}`}
              />
            </div>
          ))}
        </div>
      )}

      {subtype === 'attachment' && (
        <div className="space-y-3">
          <Label>Attachment Type</Label>
          <div className="flex gap-2">
            {['image', 'video', 'audio', 'file'].map((type) => {
              const icons = { image: Image, video: Video, audio: Music, file: FileText };
              const Icon = icons[type as keyof typeof icons];
              const selected = getChannelContent('attachmentType') === type;
              return (
                <Button
                  key={type}
                  variant={selected ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateChannelContent('attachmentType', type)}
                  data-testid={`button-attach-${type}`}
                >
                  <Icon className="w-4 h-4 mr-1" />
                  {type}
                </Button>
              );
            })}
          </div>
          <div className="space-y-2">
            <Label>URL</Label>
            <Input 
              placeholder="https://example.com/file.jpg"
              value={getChannelContent('attachmentUrl', '')}
              onChange={(e) => updateChannelContent('attachmentUrl', e.target.value)}
              data-testid="input-attachment-url"
            />
          </div>
        </div>
      )}

      {channel === 'whatsapp' && subtype === 'template_message' && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Template ID</Label>
            <Input 
              placeholder="template_name"
              value={getChannelContent('templateId', '')}
              onChange={(e) => updateChannelContent('templateId', e.target.value)}
              data-testid="input-template-id"
            />
            <p className="text-xs text-muted-foreground">
              Pre-approved WhatsApp template name
            </p>
          </div>
        </div>
      )}

      {channel === 'email' && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input 
              placeholder="Email subject line"
              value={getChannelContent('subject', '')}
              onChange={(e) => updateChannelContent('subject', e.target.value)}
              data-testid="input-email-subject"
            />
          </div>
          <div className="space-y-2">
            <Label>HTML Body</Label>
            <Textarea 
              placeholder="<html>...</html>"
              value={getChannelContent('htmlBody', '')}
              onChange={(e) => updateChannelContent('htmlBody', e.target.value)}
              rows={6}
              className="font-mono text-xs"
              data-testid="input-email-body"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function InputNodeInspector({ node, onUpdate, channel }: { node: Node; onUpdate: (key: string, value: any) => void; channel: ChannelType }) {
  return (
    <div className="space-y-6">
      <ChannelSelector value={channel} onChange={(v) => onUpdate('channel', v)} />
      
      <div className="space-y-2">
        <Label>Question</Label>
        <Textarea 
          value={node.data.question || ''} 
          onChange={(e) => onUpdate('question', e.target.value)}
          placeholder="What would you like to ask?"
          rows={3}
          data-testid="input-question"
        />
      </div>
      
      <div className="space-y-2">
        <Label>Save Response To Variable</Label>
        <Input 
          value={node.data.variable || ''} 
          onChange={(e) => onUpdate('variable', e.target.value)}
          placeholder="user_response"
          className="font-mono text-sm"
          data-testid="input-variable"
        />
        <p className="text-xs text-muted-foreground">
          Access later with @{node.data.variable || 'variable'}
        </p>
      </div>
      
      <div className="space-y-2">
        <Label>Validation Type</Label>
        <Select value={node.data.validationType || 'text'} onValueChange={(v) => onUpdate('validationType', v)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="text">Any Text</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="phone">Phone Number</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="date">Date</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function AiNodeInspector({ node, onUpdate, channel }: { node: Node; onUpdate: (key: string, value: any) => void; channel: ChannelType }) {
  return (
    <div className="space-y-6">
      <ChannelSelector value={channel} onChange={(v) => onUpdate('channel', v)} />
      
      <div className="space-y-2">
        <Label>AI Prompt / Instructions</Label>
        <Textarea 
          value={node.data.prompt || ''} 
          onChange={(e) => onUpdate('prompt', e.target.value)}
          placeholder="You are a helpful assistant. Answer the user's question about..."
          rows={6}
          data-testid="input-ai-prompt"
        />
        <p className="text-xs text-muted-foreground">
          The AI will use conversation context + this prompt to generate a reply.
        </p>
      </div>
      
      <div className="space-y-2">
        <Label>Model</Label>
        <Select value={node.data.model || 'gpt-4o'} onValueChange={(v) => onUpdate('model', v)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gpt-4o">GPT-4o</SelectItem>
            <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
            <SelectItem value="gpt-4">GPT-4</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <Label>Save Response</Label>
          <p className="text-xs text-muted-foreground">Store AI response in variable</p>
        </div>
        <Switch 
          checked={node.data.saveResponse || false}
          onCheckedChange={(v) => onUpdate('saveResponse', v)}
        />
      </div>
      
      {node.data.saveResponse && (
        <div className="space-y-2">
          <Label>Variable Name</Label>
          <Input 
            value={node.data.responseVariable || ''} 
            onChange={(e) => onUpdate('responseVariable', e.target.value)}
            placeholder="ai_response"
            className="font-mono text-sm"
          />
        </div>
      )}
    </div>
  );
}

function ConditionNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Variable to Check</Label>
        <Input 
          value={node.data.variable || ''} 
          onChange={(e) => onUpdate('variable', e.target.value)}
          placeholder="user_response"
          className="font-mono text-sm"
          data-testid="input-condition-variable"
        />
      </div>
      
      <div className="space-y-2">
        <Label>Operator</Label>
        <Select value={node.data.operator || 'equals'} onValueChange={(v) => onUpdate('operator', v)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="equals">Equals</SelectItem>
            <SelectItem value="not_equals">Not Equals</SelectItem>
            <SelectItem value="contains">Contains</SelectItem>
            <SelectItem value="starts_with">Starts With</SelectItem>
            <SelectItem value="ends_with">Ends With</SelectItem>
            <SelectItem value="greater_than">Greater Than</SelectItem>
            <SelectItem value="less_than">Less Than</SelectItem>
            <SelectItem value="is_set">Is Set</SelectItem>
            <SelectItem value="is_not_set">Is Not Set</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-2">
        <Label>Value</Label>
        <Input 
          value={node.data.value || ''} 
          onChange={(e) => onUpdate('value', e.target.value)}
          placeholder="Expected value"
          data-testid="input-condition-value"
        />
      </div>
    </div>
  );
}

function TriggerNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  const triggerType = node.data.triggerType as TriggerType | undefined;
  const keywords: string[] = node.data.keywords || [];
  
  const addKeyword = () => {
    onUpdate('keywords', [...keywords, '']);
  };
  
  const updateKeyword = (index: number, value: string) => {
    const updated = [...keywords];
    updated[index] = value;
    onUpdate('keywords', updated);
  };
  
  const removeKeyword = (index: number) => {
    onUpdate('keywords', keywords.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Trigger Type</Label>
        <Select value={triggerType || ''} onValueChange={(v) => onUpdate('triggerType', v)}>
          <SelectTrigger data-testid="select-trigger-type">
            <SelectValue placeholder="Select trigger..." />
          </SelectTrigger>
          <SelectContent>
            {Object.values(TRIGGER_CONFIGS).map((t) => (
              <SelectItem key={t.id} value={t.id}>
                <div className="flex items-center gap-2">
                  <t.icon className="w-4 h-4" />
                  {t.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {triggerType && (
          <p className="text-xs text-muted-foreground">{TRIGGER_CONFIGS[triggerType]?.description}</p>
        )}
      </div>

      {triggerType === 'keyword' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Keywords</Label>
            <Button variant="outline" size="sm" onClick={addKeyword} data-testid="button-add-keyword">
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>
          {keywords.map((kw, i) => (
            <div key={i} className="flex gap-2">
              <Input 
                value={kw}
                onChange={(e) => updateKeyword(i, e.target.value)}
                placeholder="Enter keyword..."
                data-testid={`input-keyword-${i}`}
              />
              <Button variant="ghost" size="icon" onClick={() => removeKeyword(i)}>
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Flow triggers when message contains any of these keywords
          </p>
        </div>
      )}
    </div>
  );
}

function ActionNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  const actionType = node.data.actionType as ActionType | undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Action Type</Label>
        <Select value={actionType || ''} onValueChange={(v) => onUpdate('actionType', v)}>
          <SelectTrigger data-testid="select-action-type">
            <SelectValue placeholder="Select action..." />
          </SelectTrigger>
          <SelectContent>
            {Object.values(ACTION_CONFIGS).map((a) => (
              <SelectItem key={a.id} value={a.id}>
                <div className="flex items-center gap-2">
                  <a.icon className="w-4 h-4" />
                  {a.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {actionType && (
          <p className="text-xs text-muted-foreground">{ACTION_CONFIGS[actionType]?.description}</p>
        )}
      </div>

      {(actionType === 'set_tag' || actionType === 'remove_tag') && (
        <div className="space-y-2">
          <Label>Tag Name</Label>
          <Input 
            value={node.data.value || ''} 
            onChange={(e) => onUpdate('value', e.target.value)}
            placeholder="customer, vip, lead..."
            data-testid="input-tag-name"
          />
        </div>
      )}

      {actionType === 'set_custom_field' && (
        <>
          <div className="space-y-2">
            <Label>Field Name</Label>
            <Input 
              value={node.data.variable || ''} 
              onChange={(e) => onUpdate('variable', e.target.value)}
              placeholder="custom_field"
              className="font-mono text-sm"
              data-testid="input-field-name"
            />
          </div>
          <div className="space-y-2">
            <Label>Value</Label>
            <Input 
              value={node.data.value || ''} 
              onChange={(e) => onUpdate('value', e.target.value)}
              placeholder="Field value or @variable"
              data-testid="input-field-value"
            />
          </div>
        </>
      )}
    </div>
  );
}

function DelayNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  const minutes = node.data.delayMinutes || 0;
  
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label>Delay Duration</Label>
        
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant={minutes === 1 ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 1)}
          >
            1 min
          </Button>
          <Button
            variant={minutes === 5 ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 5)}
          >
            5 min
          </Button>
          <Button
            variant={minutes === 15 ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 15)}
          >
            15 min
          </Button>
          <Button
            variant={minutes === 60 ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 60)}
          >
            1 hour
          </Button>
          <Button
            variant={minutes === 1440 ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 1440)}
          >
            1 day
          </Button>
          <Button
            variant={![1, 5, 15, 60, 1440].includes(minutes) ? "default" : "outline"}
            size="sm"
            onClick={() => onUpdate('delayMinutes', 30)}
          >
            Custom
          </Button>
        </div>
        
        <div className="space-y-2">
          <Label>Minutes: {minutes}</Label>
          <Slider
            value={[minutes]}
            onValueChange={([v]) => onUpdate('delayMinutes', v)}
            min={0}
            max={10080}
            step={1}
          />
          <p className="text-xs text-muted-foreground">
            {minutes >= 1440 
              ? `${Math.floor(minutes / 1440)} day(s) ${Math.floor((minutes % 1440) / 60)}h ${minutes % 60}m`
              : minutes >= 60 
              ? `${Math.floor(minutes / 60)}h ${minutes % 60}m`
              : `${minutes} minute(s)`
            }
          </p>
        </div>
      </div>
    </div>
  );
}

function HttpRequestNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  const config = node.data.httpConfig || { method: 'GET', url: '', headers: {}, body: '' };
  
  const updateConfig = (field: string, value: any) => {
    onUpdate('httpConfig', { ...config, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <div className="w-28">
          <Label>Method</Label>
          <Select value={config.method} onValueChange={(v) => updateConfig('method', v)}>
            <SelectTrigger data-testid="select-http-method">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GET">GET</SelectItem>
              <SelectItem value="POST">POST</SelectItem>
              <SelectItem value="PUT">PUT</SelectItem>
              <SelectItem value="PATCH">PATCH</SelectItem>
              <SelectItem value="DELETE">DELETE</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <Label>URL</Label>
          <Input 
            value={config.url}
            onChange={(e) => updateConfig('url', e.target.value)}
            placeholder="https://api.example.com/endpoint"
            data-testid="input-http-url"
          />
        </div>
      </div>
      
      {['POST', 'PUT', 'PATCH'].includes(config.method) && (
        <div className="space-y-2">
          <Label>Request Body (JSON)</Label>
          <Textarea 
            value={config.body || ''}
            onChange={(e) => updateConfig('body', e.target.value)}
            placeholder='{"key": "value"}'
            rows={4}
            className="font-mono text-xs"
            data-testid="input-http-body"
          />
        </div>
      )}
      
      <div className="space-y-2">
        <Label>Save Response To Variable</Label>
        <Input 
          value={config.saveResponseTo || ''}
          onChange={(e) => updateConfig('saveResponseTo', e.target.value)}
          placeholder="api_response"
          className="font-mono text-sm"
          data-testid="input-http-save-to"
        />
      </div>
    </div>
  );
}

function SplitNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  const percentage = node.data.splitPercentage || 50;
  
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label>Split Percentage</Label>
        
        <div className="flex items-center justify-between text-sm">
          <div className="text-center">
            <span className="font-bold text-pink-600">Path A</span>
            <div className="text-2xl font-bold">{percentage}%</div>
          </div>
          <div className="text-center">
            <span className="font-bold text-violet-600">Path B</span>
            <div className="text-2xl font-bold">{100 - percentage}%</div>
          </div>
        </div>
        
        <Slider
          value={[percentage]}
          onValueChange={([v]) => onUpdate('splitPercentage', v)}
          min={0}
          max={100}
          step={5}
        />
        
        <p className="text-xs text-muted-foreground text-center">
          Randomly routes traffic between two paths for A/B testing
        </p>
      </div>
    </div>
  );
}

function GoToFlowNodeInspector({ node, onUpdate }: { node: Node; onUpdate: (key: string, value: any) => void }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Target Flow</Label>
        <Select value={node.data.targetFlowId?.toString() || ''} onValueChange={(v) => onUpdate('targetFlowId', parseInt(v))}>
          <SelectTrigger data-testid="select-target-flow">
            <SelectValue placeholder="Select flow..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Welcome Flow</SelectItem>
            <SelectItem value="2">Support Flow</SelectItem>
            <SelectItem value="3">Sales Flow</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Contact will continue in the selected flow
        </p>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <Label>Pass Variables</Label>
          <p className="text-xs text-muted-foreground">Carry over collected data</p>
        </div>
        <Switch 
          checked={node.data.passVariables || true}
          onCheckedChange={(v) => onUpdate('passVariables', v)}
        />
      </div>
    </div>
  );
}

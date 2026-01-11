import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import type { Bot, ChannelType, ContactStatus, EntityType, TagSource } from "@shared/schema";

// Helper to sanitize bot data - remove all credential fields and add status flags
function sanitizeBot(bot: Bot) {
  const { 
    metaPageToken, 
    metaVerifyToken, 
    xApiKey, 
    xApiSecret, 
    xAccessToken, 
    xAccessSecret, 
    ...safeBotData 
  } = bot;
  
  return {
    ...safeBotData,
    hasMetaIntegration: !!metaPageToken,
    hasXIntegration: !!xApiKey,
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Register AI Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);
  
  // Register Object Storage Routes
  registerObjectStorageRoutes(app);

  // Bot Routes - Protected by Auth
  app.get(api.bots.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims.sub;
    const bots = await storage.getBots(userId);
    res.json(bots.map(sanitizeBot));
  });

  app.post(api.bots.create.path, isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims.sub;
      const input = api.bots.create.input.parse(req.body);
      const bot = await storage.createBot(userId, input);
      res.status(201).json(sanitizeBot(bot));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.bots.get.path, isAuthenticated, async (req, res) => {
    const bot = await storage.getBot(Number(req.params.id));
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    // Check ownership
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
       return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(sanitizeBot(bot));
  });

  app.delete(api.bots.delete.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.id);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    // Check ownership
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
       return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteBot(botId);
    res.status(204).send();
  });

  app.patch(api.bots.update.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.id);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    // Check ownership
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
       return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.bots.update.input.parse(req.body);
      const updatedBot = await storage.updateBot(botId, input);
      res.json(sanitizeBot(updatedBot));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Flow Routes
  app.get(api.flows.get.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    // Check ownership
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
       return res.status(401).json({ message: 'Unauthorized' });
    }

    const flow = await storage.getFlow(botId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    res.json(flow);
  });

  app.put(api.flows.update.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    // Check ownership
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
       return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.flows.update.input.parse(req.body);
      const flow = await storage.updateFlow(botId, input);
      res.json(flow);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // List all flows for a bot
  app.get(api.flows.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flowsList = await storage.getFlowsByBot(botId);
    res.json(flowsList);
  });

  // Create a new flow
  app.post(api.flows.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.flows.create.input.parse(req.body);
      
      // Check for duplicate names in the same folder
      const flowName = input.name || 'Untitled Flow';
      const existingFlows = await storage.getFlowsByBot(botId);
      const duplicate = existingFlows.find(f => 
        f.name.toLowerCase() === flowName.toLowerCase() && 
        f.folderId === (input.folderId ?? null)
      );
      if (duplicate) {
        return res.status(409).json({ 
          message: 'A flow with this name already exists in this folder',
          field: 'name'
        });
      }
      
      const flow = await storage.createFlow({ ...input, botId });
      res.status(201).json(flow);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get specific flow by ID
  app.get('/api/bots/:botId/flows/:flowId', isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const flowId = Number(req.params.flowId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flow = await storage.getFlowById(flowId);
    if (!flow || flow.botId !== botId) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    res.json(flow);
  });

  // Update specific flow by ID
  app.put('/api/bots/:botId/flows/:flowId', isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const flowId = Number(req.params.flowId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flow = await storage.getFlowById(flowId);
    if (!flow || flow.botId !== botId) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    try {
      const input = api.flows.update.input.parse(req.body);
      
      // Check for duplicate names if name is being changed
      if (input.name && input.name !== flow.name) {
        const existingFlows = await storage.getFlowsByBot(botId);
        const targetFolderId = input.folderId !== undefined ? input.folderId : flow.folderId;
        const duplicate = existingFlows.find(f => 
          f.id !== flowId &&
          f.name.toLowerCase() === input.name!.toLowerCase() && 
          f.folderId === targetFolderId
        );
        if (duplicate) {
          return res.status(409).json({ 
            message: 'A flow with this name already exists in this folder',
            field: 'name'
          });
        }
      }
      
      const updated = await storage.updateFlowById(flowId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Update flow status (enable/disable)
  app.patch(api.flows.updateStatus.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.id);
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.updateStatus.input.parse(req.body);
    const updated = await storage.updateFlowStatus(flowId, input.isEnabled);
    res.json(updated);
  });

  // Move flow to folder
  app.patch(api.flows.moveToFolder.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.id);
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.moveToFolder.input.parse(req.body);
    
    // Check for duplicate names in target folder
    const existingFlows = await storage.getFlowsByBot(flow.botId);
    const duplicate = existingFlows.find(f => 
      f.id !== flowId &&
      f.name.toLowerCase() === flow.name.toLowerCase() && 
      f.folderId === input.folderId
    );
    if (duplicate) {
      return res.status(409).json({ 
        message: 'A flow with this name already exists in the target folder',
        field: 'folderId'
      });
    }
    
    const updated = await storage.moveFlowToFolder(flowId, input.folderId);
    res.json(updated);
  });

  // Duplicate flow
  app.post(api.flows.duplicate.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.id);
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const duplicated = await storage.duplicateFlow(flowId);
    res.status(201).json(duplicated);
  });

  // Rename flow
  app.patch(api.flows.rename.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.id);
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.rename.input.parse(req.body);
    
    // Check for duplicate names in the same folder
    if (input.name !== flow.name) {
      const existingFlows = await storage.getFlowsByBot(flow.botId);
      const duplicate = existingFlows.find(f => 
        f.id !== flowId &&
        f.name.toLowerCase() === input.name.toLowerCase() && 
        f.folderId === flow.folderId
      );
      if (duplicate) {
        return res.status(409).json({ 
          message: 'A flow with this name already exists in this folder',
          field: 'name'
        });
      }
    }
    
    const updated = await storage.updateFlow(flow.botId, { name: input.name });
    res.json(updated);
  });

  // Delete flow
  app.delete(api.flows.delete.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.id);
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    // For now, we don't actually delete - just disable
    await storage.updateFlowStatus(flowId, false);
    res.status(204).send();
  });

  // Reorder flows
  app.patch('/api/bots/:botId/flows/reorder', isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const { flowIds } = req.body as { flowIds: number[] };
    if (!Array.isArray(flowIds)) {
      return res.status(400).json({ message: 'flowIds must be an array' });
    }
    await storage.reorderFlows(flowIds);
    res.json({ success: true });
  });

  // ==========================================
  // FLOW FOLDERS ROUTES
  // ==========================================

  // List folders for a bot
  app.get(api.flowFolders.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const folders = await storage.getFlowFolders(botId);
    res.json(folders);
  });

  // Create folder
  app.post(api.flowFolders.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.flowFolders.create.input.parse(req.body);
      
      // Check for duplicate folder names
      const existingFolders = await storage.getFlowFolders(botId);
      const duplicate = existingFolders.find(f => 
        f.name.toLowerCase() === input.name.toLowerCase()
      );
      if (duplicate) {
        return res.status(409).json({ 
          message: 'A folder with this name already exists',
          field: 'name'
        });
      }
      
      const folder = await storage.createFlowFolder({ ...input, botId });
      res.status(201).json(folder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Update folder
  app.patch(api.flowFolders.update.path, isAuthenticated, async (req, res) => {
    const folderId = Number(req.params.id);
    const folder = await storage.getFlowFolder(folderId);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    const bot = await storage.getBot(folder.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flowFolders.update.input.parse(req.body);
    
    // Check for duplicate folder names if name is being changed
    if (input.name && input.name !== folder.name) {
      const existingFolders = await storage.getFlowFolders(folder.botId);
      const duplicate = existingFolders.find(f => 
        f.id !== folderId &&
        f.name.toLowerCase() === input.name!.toLowerCase()
      );
      if (duplicate) {
        return res.status(409).json({ 
          message: 'A folder with this name already exists',
          field: 'name'
        });
      }
    }
    
    const updated = await storage.updateFlowFolder(folderId, input);
    res.json(updated);
  });

  // Delete folder
  app.delete(api.flowFolders.delete.path, isAuthenticated, async (req, res) => {
    const folderId = Number(req.params.id);
    const folder = await storage.getFlowFolder(folderId);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    const bot = await storage.getBot(folder.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.deleteFlowFolder(folderId);
    res.status(204).send();
  });

  // Reorder folders
  app.patch('/api/bots/:botId/folders/reorder', isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const { folderIds } = req.body as { folderIds: number[] };
    if (!Array.isArray(folderIds)) {
      return res.status(400).json({ message: 'folderIds must be an array' });
    }
    await storage.reorderFolders(folderIds);
    res.json({ success: true });
  });

  // ==========================================
  // ERROR LOGS ROUTES
  // ==========================================

  // List error logs for a bot
  app.get(api.errorLogs.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const channel = req.query.channel as string | undefined;
    const flowId = req.query.flowId ? Number(req.query.flowId) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const offset = req.query.offset ? Number(req.query.offset) : 0;
    
    const result = await storage.getErrorLogs(botId, { channel, flowId, limit, offset });
    res.json(result);
  });

  // Get single error log
  app.get(api.errorLogs.get.path, isAuthenticated, async (req, res) => {
    const logId = Number(req.params.id);
    const log = await storage.getErrorLog(logId);
    if (!log) {
      return res.status(404).json({ message: 'Error log not found' });
    }
    const bot = await storage.getBot(log.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(log);
  });

  // Webhooks for Channels (Stubs)
  app.get("/api/webhooks/meta", (req, res) => {
    // Meta verification challenge
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
      // In a real app, verify against stored tokens
      if (mode === 'subscribe' && token === 'MY_VERIFY_TOKEN') {
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
    }
  });

  app.post("/api/webhooks/meta", (req, res) => {
    const body = req.body;
    // Process incoming messages
    if (body.object === 'page') {
      res.status(200).send('EVENT_RECEIVED');
    } else {
      res.sendStatus(404);
    }
  });

  // ==========================================
  // CONTACT ROUTES
  // ==========================================

  // List contacts for a bot
  app.get(api.contacts.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { query, channel, status, tags, subscribed, limit, offset } = req.query;
    
    const result = await storage.getContacts({
      botId,
      query: query as string | undefined,
      channel: channel as ChannelType | undefined,
      status: status as ContactStatus | undefined,
      tags: tags ? (tags as string).split(',') : undefined,
      subscribed: subscribed !== undefined ? subscribed === 'true' : undefined,
      limit: limit ? Number(limit) : 50,
      offset: offset ? Number(offset) : 0,
    });
    
    res.json(result);
  });

  // Get single contact
  app.get(api.contacts.get.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    // Check ownership via bot
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    res.json(contact);
  });

  // Create contact
  app.post(api.contacts.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact({ ...input, botId });
      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Update contact
  app.patch(api.contacts.update.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.contacts.update.input.parse(req.body);
      const updated = await storage.updateContact(req.params.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete contact
  app.delete(api.contacts.delete.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    await storage.deleteContact(req.params.id);
    res.status(204).send();
  });

  // Merge contacts
  app.post(api.contacts.merge.path, isAuthenticated, async (req, res) => {
    try {
      const { sourceContactId, targetContactId, mergeReason } = api.contacts.merge.input.parse(req.body);
      
      const sourceContact = await storage.getContact(sourceContactId);
      const targetContact = await storage.getContact(targetContactId);
      
      if (!sourceContact || !targetContact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Both contacts must belong to the same bot
      if (sourceContact.botId !== targetContact.botId) {
        return res.status(400).json({ message: 'Contacts must belong to the same bot' });
      }
      
      const bot = await storage.getBot(sourceContact.botId);
      if (!bot) {
        return res.status(404).json({ message: 'Bot not found' });
      }
      const user = req.user as any;
      if (bot.userId !== user.claims.sub) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const merged = await storage.mergeContacts(sourceContactId, targetContactId, user.claims.sub, mergeReason);
      res.json(merged);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get contact footprints
  app.get(api.contacts.footprints.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const footprints = await storage.getFootprints(req.params.id, limit);
    res.json(footprints);
  });

  // ==========================================
  // CONTACT IDENTITY ROUTES
  // ==========================================

  // List identities for a contact
  app.get(api.contactIdentities.list.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const identities = await storage.getContactIdentities(req.params.contactId);
    res.json(identities);
  });

  // Create identity for a contact
  app.post(api.contactIdentities.create.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.contactIdentities.create.input.parse(req.body);
      const identity = await storage.createContactIdentity({ ...input, contactId: req.params.contactId });
      res.status(201).json(identity);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Update identity
  app.patch(api.contactIdentities.update.path, isAuthenticated, async (req, res) => {
    const identity = await storage.getContactIdentityById(req.params.id);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Verify ownership through contact -> bot chain
    const contact = await storage.getContact(identity.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.contactIdentities.update.input.parse(req.body);
      const updated = await storage.updateContactIdentity(req.params.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete identity
  app.delete(api.contactIdentities.delete.path, isAuthenticated, async (req, res) => {
    const identity = await storage.getContactIdentityById(req.params.id);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Verify ownership through contact -> bot chain
    const contact = await storage.getContact(identity.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    await storage.deleteContactIdentity(req.params.id);
    res.status(204).send();
  });

  // Link identity to different contact
  app.post(api.contactIdentities.link.path, isAuthenticated, async (req, res) => {
    const identity = await storage.getContactIdentityById(req.params.id);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    
    // Verify ownership through contact -> bot chain
    const contact = await storage.getContact(identity.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const { contactId: targetContactId } = api.contactIdentities.link.input.parse(req.body);
      
      // Verify target contact is owned by the same user
      const targetContact = await storage.getContact(targetContactId);
      if (!targetContact) {
        return res.status(404).json({ message: 'Target contact not found' });
      }
      const targetBot = await storage.getBot(targetContact.botId);
      if (!targetBot || targetBot.userId !== user.claims.sub) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const updated = await storage.linkIdentityToContact(req.params.id, targetContactId);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // ==========================================
  // TAG ROUTES
  // ==========================================

  // List tags for a bot
  app.get(api.tags.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Seed system tags if needed
    await storage.seedSystemTagsAndFields(botId);
    
    const tags = await storage.getTags(botId);
    res.json(tags);
  });

  // Create tag
  app.post(api.tags.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.tags.create.input.parse(req.body);
      const tag = await storage.createTag({ ...input, botId });
      res.status(201).json(tag);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get tag
  app.get(api.tags.get.path, isAuthenticated, async (req, res) => {
    const tag = await storage.getTag(Number(req.params.id));
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(tag);
  });

  // Update tag
  app.patch(api.tags.update.path, isAuthenticated, async (req, res) => {
    const tag = await storage.getTag(Number(req.params.id));
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.tags.update.input.parse(req.body);
      const updated = await storage.updateTag(tag.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete tag
  app.delete(api.tags.delete.path, isAuthenticated, async (req, res) => {
    const tag = await storage.getTag(Number(req.params.id));
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    if (tag.isSystem) {
      return res.status(400).json({ message: 'Cannot delete system tags' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteTag(tag.id);
    res.status(204).send();
  });

  // Assign tag
  app.post(api.tags.assign.path, isAuthenticated, async (req, res) => {
    const tag = await storage.getTag(Number(req.params.id));
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.tags.assign.input.parse(req.body);
      const assignment = await storage.assignTag(
        tag.id, 
        input.entityType as EntityType, 
        input.entityId, 
        input.source as TagSource || 'manual',
        user.claims.sub
      );
      res.json(assignment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Unassign tag
  app.delete(api.tags.unassign.path, isAuthenticated, async (req, res) => {
    const tag = await storage.getTag(Number(req.params.id));
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.tags.unassign.input.parse(req.body);
      await storage.removeTagAssignment(tag.id, input.entityType as EntityType, input.entityId);
      res.status(204).send();
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get tag assignments for an entity (with ownership validation)
  app.get(api.tags.getAssignments.path, isAuthenticated, async (req, res) => {
    const { entityType, entityId } = req.params;
    const user = req.user as any;
    const userId = user.claims.sub;
    
    // Validate entity type is supported (currently contact and flow)
    const validEntityTypes = ['contact', 'flow'];
    if (!validEntityTypes.includes(entityType)) {
      return res.status(400).json({ message: 'Invalid entity type' });
    }
    
    // Validate ownership based on entity type
    if (entityType === 'contact') {
      const contact = await storage.getContact(entityId);
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      const bot = await storage.getBot(contact.botId);
      if (!bot || bot.userId !== userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
    } else if (entityType === 'flow') {
      const flow = await storage.getFlowById(Number(entityId));
      if (!flow) {
        return res.status(404).json({ message: 'Flow not found' });
      }
      const bot = await storage.getBot(flow.botId);
      if (!bot || bot.userId !== userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
    }
    
    const assignments = await storage.getTagAssignments(entityType as EntityType, entityId);
    res.json(assignments);
  });

  // ==========================================
  // CUSTOM FIELD ROUTES
  // ==========================================

  // List field definitions for a bot
  app.get(api.customFields.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Seed system fields if needed
    await storage.seedSystemTagsAndFields(botId);
    
    const fields = await storage.getFieldDefinitions(botId);
    res.json(fields);
  });

  // Create field definition
  app.post(api.customFields.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.customFields.create.input.parse(req.body);
      const field = await storage.createFieldDefinition({ ...input, botId });
      res.status(201).json(field);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get field definition
  app.get(api.customFields.get.path, isAuthenticated, async (req, res) => {
    const field = await storage.getFieldDefinition(Number(req.params.id));
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }
    const bot = await storage.getBot(field.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(field);
  });

  // Update field definition
  app.patch(api.customFields.update.path, isAuthenticated, async (req, res) => {
    const field = await storage.getFieldDefinition(Number(req.params.id));
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }
    const bot = await storage.getBot(field.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.customFields.update.input.parse(req.body);
      const updated = await storage.updateFieldDefinition(field.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete field definition
  app.delete(api.customFields.delete.path, isAuthenticated, async (req, res) => {
    const field = await storage.getFieldDefinition(Number(req.params.id));
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }
    if (field.isSystem) {
      return res.status(400).json({ message: 'Cannot delete system fields' });
    }
    const bot = await storage.getBot(field.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteFieldDefinition(field.id);
    res.status(204).send();
  });

  // Get contact field values
  app.get(api.customFields.getContactValues.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const values = await storage.getFieldValues(req.params.contactId);
    res.json(values);
  });

  // Set contact field value
  app.put(api.customFields.setContactValue.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.customFields.setContactValue.input.parse(req.body);
      const value = await storage.setFieldValue(
        Number(req.params.fieldId),
        req.params.contactId,
        input.value,
        'manual',
        user.claims.sub
      );
      res.json(value);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Clear contact field value
  app.delete(api.customFields.clearContactValue.path, isAuthenticated, async (req, res) => {
    const contact = await storage.getContact(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.clearFieldValue(Number(req.params.fieldId), req.params.contactId);
    res.status(204).send();
  });

  // ==========================================
  // BEHAVIOR RULES ROUTES
  // ==========================================

  // List rules for a bot
  app.get(api.behaviorRules.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const rules = await storage.getBehaviorRules(botId);
    res.json(rules);
  });

  // Create rule
  app.post(api.behaviorRules.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.behaviorRules.create.input.parse(req.body);
      const rule = await storage.createBehaviorRule({ ...input, botId });
      res.status(201).json(rule);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get rule
  app.get(api.behaviorRules.get.path, isAuthenticated, async (req, res) => {
    const rule = await storage.getBehaviorRule(Number(req.params.id));
    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }
    const bot = await storage.getBot(rule.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(rule);
  });

  // Update rule
  app.patch(api.behaviorRules.update.path, isAuthenticated, async (req, res) => {
    const rule = await storage.getBehaviorRule(Number(req.params.id));
    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }
    const bot = await storage.getBot(rule.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.behaviorRules.update.input.parse(req.body);
      const updated = await storage.updateBehaviorRule(rule.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete rule
  app.delete(api.behaviorRules.delete.path, isAuthenticated, async (req, res) => {
    const rule = await storage.getBehaviorRule(Number(req.params.id));
    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }
    const bot = await storage.getBot(rule.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteBehaviorRule(rule.id);
    res.status(204).send();
  });

  // ==========================================
  // WEBHOOKS ROUTES
  // ==========================================

  // List webhooks
  app.get(api.webhooks.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const webhooks = await storage.getWebhooks(botId);
    res.json(webhooks);
  });

  // Create webhook
  app.post(api.webhooks.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.webhooks.create.input.parse(req.body);
      const webhook = await storage.createWebhook({ ...input, botId });
      res.status(201).json(webhook);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get webhook
  app.get(api.webhooks.get.path, isAuthenticated, async (req, res) => {
    const webhook = await storage.getWebhook(Number(req.params.id));
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }
    const bot = await storage.getBot(webhook.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(webhook);
  });

  // Update webhook
  app.patch(api.webhooks.update.path, isAuthenticated, async (req, res) => {
    const webhook = await storage.getWebhook(Number(req.params.id));
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }
    const bot = await storage.getBot(webhook.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.webhooks.update.input.parse(req.body);
      const updated = await storage.updateWebhook(webhook.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete webhook
  app.delete(api.webhooks.delete.path, isAuthenticated, async (req, res) => {
    const webhook = await storage.getWebhook(Number(req.params.id));
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }
    const bot = await storage.getBot(webhook.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteWebhook(webhook.id);
    res.status(204).send();
  });

  // ==========================================
  // ENTRY POINTS ROUTES
  // ==========================================

  // List entry points
  app.get(api.entryPoints.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const entryPoints = await storage.getEntryPoints(botId);
    res.json(entryPoints);
  });

  // Create entry point
  app.post(api.entryPoints.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.entryPoints.create.input.parse(req.body);
      const entryPoint = await storage.createEntryPoint({ ...input, botId });
      res.status(201).json(entryPoint);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get entry point
  app.get(api.entryPoints.get.path, isAuthenticated, async (req, res) => {
    const entryPoint = await storage.getEntryPoint(Number(req.params.id));
    if (!entryPoint) {
      return res.status(404).json({ message: 'Entry point not found' });
    }
    const bot = await storage.getBot(entryPoint.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(entryPoint);
  });

  // Update entry point
  app.patch(api.entryPoints.update.path, isAuthenticated, async (req, res) => {
    const entryPoint = await storage.getEntryPoint(Number(req.params.id));
    if (!entryPoint) {
      return res.status(404).json({ message: 'Entry point not found' });
    }
    const bot = await storage.getBot(entryPoint.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const input = api.entryPoints.update.input.parse(req.body);
      const updated = await storage.updateEntryPoint(entryPoint.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete entry point
  app.delete(api.entryPoints.delete.path, isAuthenticated, async (req, res) => {
    const entryPoint = await storage.getEntryPoint(Number(req.params.id));
    if (!entryPoint) {
      return res.status(404).json({ message: 'Entry point not found' });
    }
    const bot = await storage.getBot(entryPoint.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteEntryPoint(entryPoint.id);
    res.status(204).send();
  });

  // ==========================================
  // TRIGGERS ROUTES
  // ==========================================

  app.get(api.triggers.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const triggers = await storage.getTriggers(botId);
    res.json(triggers);
  });

  app.post(api.triggers.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.triggers.create.input.parse(req.body);
      const trigger = await storage.createTrigger({ ...input, botId });
      res.status(201).json(trigger);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.triggers.get.path, isAuthenticated, async (req, res) => {
    const trigger = await storage.getTrigger(Number(req.params.id));
    if (!trigger) return res.status(404).json({ message: 'Trigger not found' });
    const bot = await storage.getBot(trigger.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(trigger);
  });

  app.patch(api.triggers.update.path, isAuthenticated, async (req, res) => {
    const trigger = await storage.getTrigger(Number(req.params.id));
    if (!trigger) return res.status(404).json({ message: 'Trigger not found' });
    const bot = await storage.getBot(trigger.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.triggers.update.input.parse(req.body);
      const updated = await storage.updateTrigger(trigger.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.triggers.delete.path, isAuthenticated, async (req, res) => {
    const trigger = await storage.getTrigger(Number(req.params.id));
    if (!trigger) return res.status(404).json({ message: 'Trigger not found' });
    const bot = await storage.getBot(trigger.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteTrigger(trigger.id);
    res.status(204).send();
  });

  // ==========================================
  // DRIP CAMPAIGNS ROUTES
  // ==========================================

  app.get(api.dripCampaigns.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const campaigns = await storage.getDripCampaigns(botId);
    res.json(campaigns);
  });

  app.post(api.dripCampaigns.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.dripCampaigns.create.input.parse(req.body);
      const campaign = await storage.createDripCampaign({ ...input, botId });
      res.status(201).json(campaign);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.dripCampaigns.get.path, isAuthenticated, async (req, res) => {
    const campaign = await storage.getDripCampaign(Number(req.params.id));
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    const bot = await storage.getBot(campaign.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(campaign);
  });

  app.patch(api.dripCampaigns.update.path, isAuthenticated, async (req, res) => {
    const campaign = await storage.getDripCampaign(Number(req.params.id));
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    const bot = await storage.getBot(campaign.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.dripCampaigns.update.input.parse(req.body);
      const updated = await storage.updateDripCampaign(campaign.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.dripCampaigns.delete.path, isAuthenticated, async (req, res) => {
    const campaign = await storage.getDripCampaign(Number(req.params.id));
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    const bot = await storage.getBot(campaign.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteDripCampaign(campaign.id);
    res.status(204).send();
  });

  // ==========================================
  // MAGIC LINKS ROUTES
  // ==========================================

  app.get(api.magicLinks.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const links = await storage.getMagicLinks(botId);
    res.json(links);
  });

  app.post(api.magicLinks.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.magicLinks.create.input.parse(req.body);
      const link = await storage.createMagicLink({ ...input, botId });
      res.status(201).json(link);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.magicLinks.get.path, isAuthenticated, async (req, res) => {
    const link = await storage.getMagicLink(Number(req.params.id));
    if (!link) return res.status(404).json({ message: 'Magic link not found' });
    const bot = await storage.getBot(link.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(link);
  });

  app.patch(api.magicLinks.update.path, isAuthenticated, async (req, res) => {
    const link = await storage.getMagicLink(Number(req.params.id));
    if (!link) return res.status(404).json({ message: 'Magic link not found' });
    const bot = await storage.getBot(link.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.magicLinks.update.input.parse(req.body);
      const updated = await storage.updateMagicLink(link.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.magicLinks.delete.path, isAuthenticated, async (req, res) => {
    const link = await storage.getMagicLink(Number(req.params.id));
    if (!link) return res.status(404).json({ message: 'Magic link not found' });
    const bot = await storage.getBot(link.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteMagicLink(link.id);
    res.status(204).send();
  });

  // ==========================================
  // AUDIENCE SEGMENTS ROUTES
  // ==========================================

  app.get(api.audienceSegments.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const segments = await storage.getSegments(botId);
    res.json(segments);
  });

  app.post(api.audienceSegments.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.audienceSegments.create.input.parse(req.body);
      const segment = await storage.createSegment({ ...input, botId });
      res.status(201).json(segment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.audienceSegments.get.path, isAuthenticated, async (req, res) => {
    const segment = await storage.getSegment(Number(req.params.id));
    if (!segment) return res.status(404).json({ message: 'Segment not found' });
    const bot = await storage.getBot(segment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(segment);
  });

  app.patch(api.audienceSegments.update.path, isAuthenticated, async (req, res) => {
    const segment = await storage.getSegment(Number(req.params.id));
    if (!segment) return res.status(404).json({ message: 'Segment not found' });
    const bot = await storage.getBot(segment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.audienceSegments.update.input.parse(req.body);
      const updated = await storage.updateSegment(segment.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.audienceSegments.delete.path, isAuthenticated, async (req, res) => {
    const segment = await storage.getSegment(Number(req.params.id));
    if (!segment) return res.status(404).json({ message: 'Segment not found' });
    const bot = await storage.getBot(segment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteSegment(segment.id);
    res.status(204).send();
  });

  // ==========================================
  // POLLS ROUTES
  // ==========================================

  app.get(api.polls.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const pollsList = await storage.getPolls(botId);
    res.json(pollsList);
  });

  app.post(api.polls.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.polls.create.input.parse(req.body);
      const poll = await storage.createPoll({ ...input, botId });
      res.status(201).json(poll);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.polls.get.path, isAuthenticated, async (req, res) => {
    const poll = await storage.getPoll(Number(req.params.id));
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    const bot = await storage.getBot(poll.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(poll);
  });

  app.patch(api.polls.update.path, isAuthenticated, async (req, res) => {
    const poll = await storage.getPoll(Number(req.params.id));
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    const bot = await storage.getBot(poll.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.polls.update.input.parse(req.body);
      const updated = await storage.updatePoll(poll.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.polls.delete.path, isAuthenticated, async (req, res) => {
    const poll = await storage.getPoll(Number(req.params.id));
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    const bot = await storage.getBot(poll.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deletePoll(poll.id);
    res.status(204).send();
  });

  // ==========================================
  // SURVEYS ROUTES
  // ==========================================

  app.get(api.surveys.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const surveysList = await storage.getSurveys(botId);
    res.json(surveysList);
  });

  app.post(api.surveys.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.surveys.create.input.parse(req.body);
      const survey = await storage.createSurvey({ ...input, botId });
      res.status(201).json(survey);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.surveys.get.path, isAuthenticated, async (req, res) => {
    const survey = await storage.getSurvey(Number(req.params.id));
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    const bot = await storage.getBot(survey.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(survey);
  });

  app.patch(api.surveys.update.path, isAuthenticated, async (req, res) => {
    const survey = await storage.getSurvey(Number(req.params.id));
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    const bot = await storage.getBot(survey.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.surveys.update.input.parse(req.body);
      const updated = await storage.updateSurvey(survey.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.surveys.delete.path, isAuthenticated, async (req, res) => {
    const survey = await storage.getSurvey(Number(req.params.id));
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    const bot = await storage.getBot(survey.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteSurvey(survey.id);
    res.status(204).send();
  });

  // ==========================================
  // A/B TESTS ROUTES
  // ==========================================

  app.get(api.abTests.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const tests = await storage.getAbTests(botId);
    res.json(tests);
  });

  app.post(api.abTests.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.abTests.create.input.parse(req.body);
      const test = await storage.createAbTest({ ...input, botId });
      res.status(201).json(test);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.abTests.get.path, isAuthenticated, async (req, res) => {
    const test = await storage.getAbTest(Number(req.params.id));
    if (!test) return res.status(404).json({ message: 'A/B test not found' });
    const bot = await storage.getBot(test.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(test);
  });

  app.patch(api.abTests.update.path, isAuthenticated, async (req, res) => {
    const test = await storage.getAbTest(Number(req.params.id));
    if (!test) return res.status(404).json({ message: 'A/B test not found' });
    const bot = await storage.getBot(test.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.abTests.update.input.parse(req.body);
      const updated = await storage.updateAbTest(test.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.abTests.delete.path, isAuthenticated, async (req, res) => {
    const test = await storage.getAbTest(Number(req.params.id));
    if (!test) return res.status(404).json({ message: 'A/B test not found' });
    const bot = await storage.getBot(test.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteAbTest(test.id);
    res.status(204).send();
  });

  // ==========================================
  // BROADCASTS ROUTES
  // ==========================================

  app.get(api.broadcasts.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const broadcastsList = await storage.getBroadcasts(botId);
    res.json(broadcastsList);
  });

  app.post(api.broadcasts.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.broadcasts.create.input.parse(req.body);
      const broadcast = await storage.createBroadcast({ ...input, botId });
      res.status(201).json(broadcast);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.broadcasts.get.path, isAuthenticated, async (req, res) => {
    const broadcast = await storage.getBroadcast(Number(req.params.id));
    if (!broadcast) return res.status(404).json({ message: 'Broadcast not found' });
    const bot = await storage.getBot(broadcast.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(broadcast);
  });

  app.patch(api.broadcasts.update.path, isAuthenticated, async (req, res) => {
    const broadcast = await storage.getBroadcast(Number(req.params.id));
    if (!broadcast) return res.status(404).json({ message: 'Broadcast not found' });
    const bot = await storage.getBot(broadcast.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.broadcasts.update.input.parse(req.body);
      const updated = await storage.updateBroadcast(broadcast.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.broadcasts.delete.path, isAuthenticated, async (req, res) => {
    const broadcast = await storage.getBroadcast(Number(req.params.id));
    if (!broadcast) return res.status(404).json({ message: 'Broadcast not found' });
    const bot = await storage.getBot(broadcast.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteBroadcast(broadcast.id);
    res.status(204).send();
  });

  // ==========================================
  // APPOINTMENTS ROUTES
  // ==========================================

  app.get(api.appointments.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const appointmentsList = await storage.getAppointments(botId);
    res.json(appointmentsList);
  });

  app.post(api.appointments.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.appointments.create.input.parse(req.body);
      const appointment = await storage.createAppointment({ ...input, botId });
      res.status(201).json(appointment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.appointments.get.path, isAuthenticated, async (req, res) => {
    const appointment = await storage.getAppointment(Number(req.params.id));
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    const bot = await storage.getBot(appointment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(appointment);
  });

  app.patch(api.appointments.update.path, isAuthenticated, async (req, res) => {
    const appointment = await storage.getAppointment(Number(req.params.id));
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    const bot = await storage.getBot(appointment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.appointments.update.input.parse(req.body);
      const updated = await storage.updateAppointment(appointment.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.appointments.delete.path, isAuthenticated, async (req, res) => {
    const appointment = await storage.getAppointment(Number(req.params.id));
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    const bot = await storage.getBot(appointment.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteAppointment(appointment.id);
    res.status(204).send();
  });

  // ==========================================
  // KEYWORDS ROUTES
  // ==========================================

  app.get(api.keywords.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const keywordsList = await storage.getKeywords(botId);
    res.json(keywordsList);
  });

  app.post(api.keywords.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.keywords.create.input.parse(req.body);
      const keyword = await storage.createKeyword({ ...input, botId });
      res.status(201).json(keyword);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.keywords.get.path, isAuthenticated, async (req, res) => {
    const keyword = await storage.getKeyword(Number(req.params.id));
    if (!keyword) return res.status(404).json({ message: 'Keyword not found' });
    const bot = await storage.getBot(keyword.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(keyword);
  });

  app.patch(api.keywords.update.path, isAuthenticated, async (req, res) => {
    const keyword = await storage.getKeyword(Number(req.params.id));
    if (!keyword) return res.status(404).json({ message: 'Keyword not found' });
    const bot = await storage.getBot(keyword.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.keywords.update.input.parse(req.body);
      const updated = await storage.updateKeyword(keyword.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.keywords.delete.path, isAuthenticated, async (req, res) => {
    const keyword = await storage.getKeyword(Number(req.params.id));
    if (!keyword) return res.status(404).json({ message: 'Keyword not found' });
    const bot = await storage.getBot(keyword.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteKeyword(keyword.id);
    res.status(204).send();
  });

  // ==========================================
  // LIVE CHAT SESSIONS ROUTES
  // ==========================================

  app.get(api.liveChatSessions.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const sessions = await storage.getLiveChatSessions(botId);
    res.json(sessions);
  });

  app.post(api.liveChatSessions.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.liveChatSessions.create.input.parse(req.body);
      const session = await storage.createLiveChatSession({ ...input, botId });
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.liveChatSessions.update.path, isAuthenticated, async (req, res) => {
    const session = await storage.getLiveChatSession(Number(req.params.id));
    if (!session) return res.status(404).json({ message: 'Live chat session not found' });
    const bot = await storage.getBot(session.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.liveChatSessions.update.input.parse(req.body);
      const updated = await storage.updateLiveChatSession(session.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // ==========================================
  // COMMENT AUTOMATION ROUTES
  // ==========================================

  app.get(api.commentAutomation.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const automations = await storage.getCommentAutomations(botId);
    res.json(automations);
  });

  app.post(api.commentAutomation.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.commentAutomation.create.input.parse(req.body);
      const automation = await storage.createCommentAutomation({ ...input, botId });
      res.status(201).json(automation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.commentAutomation.get.path, isAuthenticated, async (req, res) => {
    const automation = await storage.getCommentAutomation(Number(req.params.id));
    if (!automation) return res.status(404).json({ message: 'Comment automation not found' });
    const bot = await storage.getBot(automation.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(automation);
  });

  app.patch(api.commentAutomation.update.path, isAuthenticated, async (req, res) => {
    const automation = await storage.getCommentAutomation(Number(req.params.id));
    if (!automation) return res.status(404).json({ message: 'Comment automation not found' });
    const bot = await storage.getBot(automation.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.commentAutomation.update.input.parse(req.body);
      const updated = await storage.updateCommentAutomation(automation.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.commentAutomation.delete.path, isAuthenticated, async (req, res) => {
    const automation = await storage.getCommentAutomation(Number(req.params.id));
    if (!automation) return res.status(404).json({ message: 'Comment automation not found' });
    const bot = await storage.getBot(automation.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteCommentAutomation(automation.id);
    res.status(204).send();
  });

  // ==========================================
  // JSON API CONFIGS ROUTES
  // ==========================================

  app.get(api.jsonApiConfigs.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const configs = await storage.getJsonApiConfigs(botId);
    res.json(configs);
  });

  app.post(api.jsonApiConfigs.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.jsonApiConfigs.create.input.parse(req.body);
      const config = await storage.createJsonApiConfig({ ...input, botId });
      res.status(201).json(config);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.jsonApiConfigs.get.path, isAuthenticated, async (req, res) => {
    const config = await storage.getJsonApiConfig(Number(req.params.id));
    if (!config) return res.status(404).json({ message: 'JSON API config not found' });
    const bot = await storage.getBot(config.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    res.json(config);
  });

  app.patch(api.jsonApiConfigs.update.path, isAuthenticated, async (req, res) => {
    const config = await storage.getJsonApiConfig(Number(req.params.id));
    if (!config) return res.status(404).json({ message: 'JSON API config not found' });
    const bot = await storage.getBot(config.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.jsonApiConfigs.update.input.parse(req.body);
      const updated = await storage.updateJsonApiConfig(config.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.jsonApiConfigs.delete.path, isAuthenticated, async (req, res) => {
    const config = await storage.getJsonApiConfig(Number(req.params.id));
    if (!config) return res.status(404).json({ message: 'JSON API config not found' });
    const bot = await storage.getBot(config.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteJsonApiConfig(config.id);
    res.status(204).send();
  });

  // ==========================================
  // BOT NOTES ROUTES
  // ==========================================

  app.get(api.botNotes.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const notes = await storage.getBotNotes(botId);
    res.json(notes);
  });

  app.post(api.botNotes.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.botNotes.create.input.parse(req.body);
      const note = await storage.createBotNote({ ...input, botId, createdBy: user.claims.sub });
      res.status(201).json(note);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.botNotes.delete.path, isAuthenticated, async (req, res) => {
    const note = await storage.getBotNote(Number(req.params.id));
    if (!note) return res.status(404).json({ message: 'Note not found' });
    const bot = await storage.getBot(note.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteBotNote(note.id);
    res.status(204).send();
  });

  // ==========================================
  // FLOW VERSIONS ROUTES
  // ==========================================

  app.get(api.flowVersions.list.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.flowId);
    const flow = await storage.getFlowById(flowId);
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    const bot = await storage.getBot(flow.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const versions = await storage.getFlowVersions(flowId);
    res.json(versions);
  });

  app.post(api.flowVersions.create.path, isAuthenticated, async (req, res) => {
    const flowId = Number(req.params.flowId);
    const flow = await storage.getFlowById(flowId);
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    const bot = await storage.getBot(flow.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.flowVersions.create.input.parse(req.body);
      const version = await storage.createFlowVersion({ ...input, flowId, publishedBy: user.claims.sub });
      res.status(201).json(version);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // ==========================================
  // FLOW TEMPLATES ROUTES
  // ==========================================

  app.get(api.flowTemplates.list.path, isAuthenticated, async (req, res) => {
    const templates = await storage.getFlowTemplates();
    res.json(templates);
  });

  app.post(api.flowTemplates.create.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    try {
      const input = api.flowTemplates.create.input.parse(req.body);
      const template = await storage.createFlowTemplate({ ...input, createdBy: user.claims.sub });
      res.status(201).json(template);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.post(api.flowTemplates.use.path, isAuthenticated, async (req, res) => {
    const templateId = Number(req.params.id);
    const template = await storage.getFlowTemplate(templateId);
    if (!template) return res.status(404).json({ message: 'Flow template not found' });
    
    const user = req.user as any;
    const { botId, name } = api.flowTemplates.use.input.parse(req.body);
    
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    const flow = await storage.useFlowTemplate(templateId, botId, name || template.name);
    res.status(201).json(flow);
  });

  // ==========================================
  // NOTIFICATIONS ROUTES
  // ==========================================

  app.get(api.notifications.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const notificationsList = await storage.getNotifications(user.claims.sub);
    res.json(notificationsList);
  });

  app.patch(api.notifications.markRead.path, isAuthenticated, async (req, res) => {
    const notification = await storage.getNotification(Number(req.params.id));
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    const user = req.user as any;
    if (notification.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    const updated = await storage.markNotificationRead(notification.id);
    res.json(updated);
  });

  // ==========================================
  // SMART DELAYS ROUTES
  // ==========================================

  app.get(api.smartDelays.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const delays = await storage.getSmartDelays(botId);
    res.json(delays);
  });

  app.post(api.smartDelays.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.smartDelays.create.input.parse(req.body);
      const delay = await storage.createSmartDelay({ ...input, botId });
      res.status(201).json(delay);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.smartDelays.delete.path, isAuthenticated, async (req, res) => {
    const delay = await storage.getSmartDelay(Number(req.params.id));
    if (!delay) return res.status(404).json({ message: 'Smart delay not found' });
    const bot = await storage.getBot(delay.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteSmartDelay(delay.id);
    res.status(204).send();
  });

  // ==========================================
  // RANDOM GENERATORS ROUTES
  // ==========================================

  app.get(api.randomGenerators.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const generators = await storage.getRandomGenerators(botId);
    res.json(generators);
  });

  app.post(api.randomGenerators.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.randomGenerators.create.input.parse(req.body);
      const generator = await storage.createRandomGenerator({ ...input, botId });
      res.status(201).json(generator);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.randomGenerators.delete.path, isAuthenticated, async (req, res) => {
    const generator = await storage.getRandomGenerator(Number(req.params.id));
    if (!generator) return res.status(404).json({ message: 'Random generator not found' });
    const bot = await storage.getBot(generator.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteRandomGenerator(generator.id);
    res.status(204).send();
  });

  // ==========================================
  // DATA EXPORTS ROUTES
  // ==========================================

  app.get(api.dataExports.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const exports = await storage.getDataExports(botId);
    res.json(exports);
  });

  app.post(api.dataExports.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.dataExports.create.input.parse(req.body);
      const dataExport = await storage.createDataExport({ ...input, botId, userId: user.claims.sub });
      res.status(201).json(dataExport);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.dataExports.update.path, isAuthenticated, async (req, res) => {
    const exportId = Number(req.params.id);
    const user = req.user as any;
    
    const existing = await storage.getDataExport(exportId);
    if (!existing) return res.status(404).json({ message: 'Data export not found' });
    
    const bot = await storage.getBot(existing.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.dataExports.update.input.parse(req.body);
      const updated = await storage.updateDataExport(exportId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // ==========================================
  // BULK IMPORTS ROUTES
  // ==========================================

  app.get(api.bulkImports.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const imports = await storage.getBulkImports(botId);
    res.json(imports);
  });

  app.post(api.bulkImports.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.bulkImports.create.input.parse(req.body);
      const bulkImport = await storage.createBulkImport({ ...input, botId, userId: user.claims.sub });
      res.status(201).json(bulkImport);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.bulkImports.update.path, isAuthenticated, async (req, res) => {
    const importId = Number(req.params.id);
    const user = req.user as any;
    
    const existing = await storage.getBulkImport(importId);
    if (!existing) return res.status(404).json({ message: 'Bulk import not found' });
    
    const bot = await storage.getBot(existing.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.bulkImports.update.input.parse(req.body);
      const updated = await storage.updateBulkImport(importId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // ==========================================
  // UTM CAMPAIGNS ROUTES
  // ==========================================

  app.get(api.utmCampaigns.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const campaigns = await storage.getUtmCampaigns(botId);
    res.json(campaigns);
  });

  app.post(api.utmCampaigns.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.utmCampaigns.create.input.parse(req.body);
      const campaign = await storage.createUtmCampaign({ ...input, botId });
      res.status(201).json(campaign);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.utmCampaigns.delete.path, isAuthenticated, async (req, res) => {
    const campaignId = Number(req.params.id);
    const user = req.user as any;
    
    const existing = await storage.getUtmCampaign(campaignId);
    if (!existing) return res.status(404).json({ message: 'UTM campaign not found' });
    
    const bot = await storage.getBot(existing.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    await storage.deleteUtmCampaign(campaignId);
    res.status(204).send();
  });

  // ==========================================
  // GDPR REQUESTS ROUTES
  // ==========================================

  app.get(api.gdprRequests.list.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });
    
    const requests = await storage.getGdprRequests(botId);
    res.json(requests);
  });

  app.post(api.gdprRequests.create.path, isAuthenticated, async (req, res) => {
    const botId = Number(req.params.botId);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    const user = req.user as any;
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.gdprRequests.create.input.parse(req.body);
      const request = await storage.createGdprRequest({ ...input, botId, requestedBy: user.claims.sub });
      res.status(201).json(request);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.gdprRequests.update.path, isAuthenticated, async (req, res) => {
    const requestId = Number(req.params.id);
    const user = req.user as any;
    
    const existing = await storage.getGdprRequest(requestId);
    if (!existing) return res.status(404).json({ message: 'GDPR request not found' });
    
    const bot = await storage.getBot(existing.botId);
    if (!bot) return res.status(404).json({ message: 'Bot not found' });
    if (bot.userId !== user.claims.sub) return res.status(401).json({ message: 'Unauthorized' });

    try {
      const input = api.gdprRequests.update.input.parse(req.body);
      const updated = await storage.updateGdprRequest(requestId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  return httpServer;
}

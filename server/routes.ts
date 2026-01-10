import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import type { Bot, ChannelType, ContactStatus } from "@shared/schema";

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

  return httpServer;
}

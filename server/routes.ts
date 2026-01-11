import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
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
    
    // Validate entity type is supported
    const validEntityTypes = ['contact', 'conversation', 'flow', 'message'];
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
    } else if (entityType === 'conversation') {
      const conversation = await storage.getConversation(Number(entityId));
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      const bot = await storage.getBot(conversation.botId);
      if (!bot || bot.userId !== userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
    } else if (entityType === 'flow') {
      const flow = await storage.getFlow(Number(entityId));
      if (!flow) {
        return res.status(404).json({ message: 'Flow not found' });
      }
      const bot = await storage.getBot(flow.botId);
      if (!bot || bot.userId !== userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
    } else if (entityType === 'message') {
      const message = await storage.getMessage(Number(entityId));
      if (!message) {
        return res.status(404).json({ message: 'Message not found' });
      }
      const conversation = await storage.getConversation(message.conversationId);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
      const bot = await storage.getBot(conversation.botId);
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

  return httpServer;
}

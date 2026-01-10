import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import type { Bot } from "@shared/schema";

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

  return httpServer;
}

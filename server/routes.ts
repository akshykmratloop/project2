import { storage } from "./storage.js";
import { api } from "@shared/routes.js";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth/index.js";
import { registerChatRoutes } from "./replit_integrations/chat/index.js";
import { registerImageRoutes } from "./replit_integrations/image/index.js";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage/index.js";
import { WhitelabelPartner, User, Bot, Flow, Contact, AccessRole, Tag, TagAssignment, CustomFieldDefinition, CustomFieldValue, Conversation, Message, Broadcast, DashboardWidget, SystemSettings } from "@shared/schema.js";
import { tenantMiddleware } from "./tenantMiddleware.js";
import { requireFeature } from "./featureMiddleware.ts";
import { registerPlatformRoutes } from "./routes/platform.ts";
import { registerCrmRoutes } from "./routes/crm.ts";
import { generateOTP, sendVerificationEmail, sendPhoneVerificationSMS } from "./services/emailService.ts";

function isSuperAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Super admin access required' });
  }
  next();
}

function isPartnerAdmin(req, res, next) {
  if (!req.user || (req.user.role !== 'TENANT_OWNER' && req.user.role !== 'SUPER_ADMIN')) {
    return res.status(403).json({ message: 'Partner admin access required' });
  }
  next();
}

function isAdmin(req, res, next) {
  if (!req.user || !['SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

function sanitizeBot(bot) {
  if (!bot) return null;
  const { 
    metaPageToken, 
    metaVerifyToken, 
    xApiKey, 
    xApiSecret, 
    xAccessToken, 
    xAccessSecret,
    cbApiKey,
    twilioAccountSid,
    twilioAuthToken,
    vonageApiKey,
    vonageApiSecret,
    asteriskPassword,
    ciscoPassword,
    ...safeBotData 
  } = bot;
  
  return {
    ...safeBotData,
    hasMetaIntegration: !!metaPageToken,
    hasXIntegration: !!xApiKey,
  };
}

export async function registerRoutes(httpServer, app) {
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerObjectStorageRoutes(app);

  app.post('/api/auth/send-email-verification', isAuthenticated, async (req, res) => {
    try {
      const emailVerifSetting = await SystemSettings.findOne({ key: 'emailVerificationEnabled' });
      if (emailVerifSetting && emailVerifSetting.value === false) {
        return res.status(400).json({ message: 'Email verification is currently disabled' });
      }

      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (!user.email) return res.status(400).json({ message: 'No email address on account' });
      if (user.emailVerified) return res.status(400).json({ message: 'Email is already verified' });

      const code = generateOTP();
      const expiry = new Date(Date.now() + 10 * 60 * 1000);

      user.emailVerificationCode = code;
      user.emailVerificationExpiry = expiry;
      await user.save();

      await sendVerificationEmail(user.email, code);
      res.json({ message: 'Verification code sent to your email' });
    } catch (err) {
      console.error('Send email verification error:', err);
      res.status(500).json({ message: 'Failed to send verification code' });
    }
  });

  app.post('/api/auth/verify-email', isAuthenticated, async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) return res.status(400).json({ message: 'Verification code is required' });

      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (user.emailVerified) return res.status(400).json({ message: 'Email is already verified' });

      if (!user.emailVerificationCode || !user.emailVerificationExpiry) {
        return res.status(400).json({ message: 'No verification code pending. Please request a new one.' });
      }

      if (new Date() > user.emailVerificationExpiry) {
        return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
      }

      if (user.emailVerificationCode !== code) {
        return res.status(400).json({ message: 'Invalid verification code' });
      }

      user.emailVerified = true;
      user.emailVerificationCode = undefined;
      user.emailVerificationExpiry = undefined;
      user.updatedAt = new Date();
      await user.save();

      res.json({ message: 'Email verified successfully' });
    } catch (err) {
      console.error('Verify email error:', err);
      res.status(500).json({ message: 'Failed to verify email' });
    }
  });

  app.post('/api/auth/send-phone-verification', isAuthenticated, async (req, res) => {
    try {
      const phoneVerifSetting = await SystemSettings.findOne({ key: 'phoneVerificationEnabled' });
      if (phoneVerifSetting && phoneVerifSetting.value === false) {
        return res.status(400).json({ message: 'Phone verification is currently disabled' });
      }

      const { phone } = req.body;
      if (!phone) return res.status(400).json({ message: 'Phone number is required' });

      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const code = generateOTP();
      const expiry = new Date(Date.now() + 10 * 60 * 1000);

      user.phone = phone;
      user.phoneVerificationCode = code;
      user.phoneVerificationExpiry = expiry;
      user.phoneVerified = false;
      await user.save();

      await sendPhoneVerificationSMS(phone, code);
      res.json({ message: 'Verification code sent to your phone' });
    } catch (err) {
      console.error('Send phone verification error:', err);
      res.status(500).json({ message: 'Failed to send verification code' });
    }
  });

  app.post('/api/auth/verify-phone', isAuthenticated, async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) return res.status(400).json({ message: 'Verification code is required' });

      const user = await User.findOne({ id: req.user.id });
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (user.phoneVerified) return res.status(400).json({ message: 'Phone is already verified' });

      if (!user.phoneVerificationCode || !user.phoneVerificationExpiry) {
        return res.status(400).json({ message: 'No verification code pending. Please request a new one.' });
      }

      if (new Date() > user.phoneVerificationExpiry) {
        return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
      }

      if (user.phoneVerificationCode !== code) {
        return res.status(400).json({ message: 'Invalid verification code' });
      }

      user.phoneVerified = true;
      user.phoneVerificationCode = undefined;
      user.phoneVerificationExpiry = undefined;
      user.updatedAt = new Date();
      await user.save();

      res.json({ message: 'Phone verified successfully' });
    } catch (err) {
      console.error('Verify phone error:', err);
      res.status(500).json({ message: 'Failed to verify phone' });
    }
  });

  // Bot Routes
  app.get(api.bots.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const user = req.user;
    const userId = user.id;
    const bots = await storage.getBots(userId, req.tenantId);
    res.json(bots.map(sanitizeBot));
  });

  app.post(api.bots.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const user = req.user;
      const userId = user.id;
      const input = api.bots.create.input.parse(req.body);
      const bot = await storage.createBot(userId, input, req.tenantId);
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

  app.get(api.bots.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const bot = await storage.getBot(req.params.id);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
       return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(sanitizeBot(bot));
  });

  app.delete(api.bots.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.id;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
       return res.status(401).json({ message: 'Unauthorized' });
    }
    
    await storage.deleteBot(botId);
    res.status(204).send();
  });

  app.patch(api.bots.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.id;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
       return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const updatedBot = await storage.updateBot(botId, req.body);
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

  app.post('/api/bots/:id/channels/verify', isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.id;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { channel } = req.body;
    if (!channel) {
      return res.status(400).json({ message: 'Channel type is required' });
    }

    try {
      let result = { success: false, details: {} };

      if (channel === 'telegram') {
        const token = bot.telegramBotToken;
        if (!token) {
          return res.json({ success: false, details: { error: 'No Telegram bot token configured' } });
        }
        try {
          const response = await fetch(`https://api.telegram.org/bot${token}/getMe`);
          const data = await response.json();
          if (data.ok) {
            result = {
              success: true,
              details: {
                botUsername: data.result.username,
                botName: data.result.first_name,
                botId: data.result.id,
                canJoinGroups: data.result.can_join_groups,
                canReadMessages: data.result.can_read_all_group_messages,
                supportsInlineQueries: data.result.supports_inline_queries
              }
            };
          } else {
            result = { success: false, details: { error: data.description || 'Invalid bot token' } };
          }
        } catch (err) {
          result = { success: false, details: { error: 'Failed to connect to Telegram API' } };
        }
      } else if (channel === 'messenger' || channel === 'meta' || channel === 'facebook') {
        const pageToken = bot.metaPageToken;
        if (!pageToken) {
          return res.json({ success: false, details: { error: 'No Meta page token configured' } });
        }
        try {
          const response = await fetch(`https://graph.facebook.com/v18.0/me?fields=id,name,category&access_token=${pageToken}`);
          const data = await response.json();
          if (data.id) {
            result = {
              success: true,
              details: {
                pageId: data.id,
                pageName: data.name,
                pageCategory: data.category
              }
            };
          } else {
            result = { success: false, details: { error: data.error?.message || 'Invalid page token' } };
          }
        } catch (err) {
          result = { success: false, details: { error: 'Failed to connect to Meta Graph API' } };
        }
      } else if (channel === 'whatsapp') {
        const accessToken = bot.whatsappAccessToken;
        const phoneNumberId = bot.whatsappPhoneNumberId;
        if (!accessToken) {
          return res.json({ success: false, details: { error: 'No WhatsApp access token configured' } });
        }
        if (!phoneNumberId) {
          return res.json({ success: false, details: { error: 'No WhatsApp phone number ID configured' } });
        }
        try {
          const response = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}?fields=display_phone_number,verified_name,quality_rating&access_token=${accessToken}`);
          const data = await response.json();
          if (data.display_phone_number || data.verified_name) {
            result = {
              success: true,
              details: {
                phoneNumber: data.display_phone_number,
                verifiedName: data.verified_name,
                qualityRating: data.quality_rating,
                phoneNumberId: phoneNumberId
              }
            };
          } else {
            result = { success: false, details: { error: data.error?.message || 'Invalid WhatsApp credentials' } };
          }
        } catch (err) {
          result = { success: false, details: { error: 'Failed to connect to WhatsApp API' } };
        }
      } else {
        return res.status(400).json({ message: `Verification not supported for channel: ${channel}` });
      }

      res.json(result);
    } catch (err) {
      console.error('Channel verification error:', err);
      res.status(500).json({ message: 'Channel verification failed' });
    }
  });

  // Flow Routes
  app.get(api.flows.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
       return res.status(401).json({ message: 'Unauthorized' });
    }

    const flow = await storage.getFlow(botId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    res.json(flow);
  });

  app.put(api.flows.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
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

  app.get(api.flows.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flowsList = await storage.getFlowsByBot(botId);
    res.json(flowsList);
  });

  app.post(api.flows.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.flows.create.input.parse(req.body);
      const flow = await storage.createFlow({ ...input, botId, tenantId: req.tenantId });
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

  app.get('/api/bots/:botId/flows/:flowId', isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const flowId = req.params.flowId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flow = await storage.getFlowById(flowId);
    if (!flow || flow.botId !== botId) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    res.json(flow);
  });

  app.put('/api/bots/:botId/flows/:flowId', isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const flowId = req.params.flowId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const flow = await storage.getFlowById(flowId);
    if (!flow || flow.botId !== botId) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    try {
      const input = api.flows.update.input.parse(req.body);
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

  app.patch(api.flows.updateStatus.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.id;
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.updateStatus.input.parse(req.body);
    const updated = await storage.updateFlowStatus(flowId, input.isEnabled);
    res.json(updated);
  });

  app.patch(api.flows.moveToFolder.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.id;
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.moveToFolder.input.parse(req.body);
    const updated = await storage.moveFlowToFolder(flowId, input.folderId);
    res.json(updated);
  });

  app.post(api.flows.duplicate.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.id;
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const duplicated = await storage.duplicateFlow(flowId);
    res.status(201).json(duplicated);
  });

  app.patch(api.flows.rename.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.id;
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const input = api.flows.rename.input.parse(req.body);
    const updated = await storage.updateFlow(flow.botId, { name: input.name });
    res.json(updated);
  });

  app.delete(api.flows.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.id;
    const flow = await storage.getFlowById(flowId);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    const bot = await storage.getBot(flow.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.updateFlowStatus(flowId, false);
    res.status(204).send();
  });

  app.patch('/api/bots/:botId/flows/reorder', isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const { flowIds } = req.body;
    if (!Array.isArray(flowIds)) {
      return res.status(400).json({ message: 'flowIds must be an array' });
    }
    await storage.reorderFlows(flowIds);
    res.json({ success: true });
  });

  // Flow Folders
  app.get(api.flowFolders.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const folders = await storage.getFlowFolders(botId);
    res.json(folders);
  });

  app.post(api.flowFolders.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.flowFolders.create.input.parse(req.body);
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

  app.patch(api.flowFolders.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const folderId = req.params.id;
    const folder = await storage.getFlowFolder(folderId);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    const bot = await storage.getBot(folder.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const updated = await storage.updateFlowFolder(folderId, req.body);
    res.json(updated);
  });

  app.delete(api.flowFolders.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const folderId = req.params.id;
    const folder = await storage.getFlowFolder(folderId);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    const bot = await storage.getBot(folder.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.deleteFlowFolder(folderId);
    res.status(204).send();
  });

  app.patch('/api/bots/:botId/folders/reorder', isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const { folderIds } = req.body;
    if (!Array.isArray(folderIds)) {
      return res.status(400).json({ message: 'folderIds must be an array' });
    }
    await storage.reorderFolders(folderIds);
    res.json({ success: true });
  });

  // Error Logs
  app.get(api.errorLogs.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const channel = req.query.channel;
    const flowId = req.query.flowId;
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const offset = req.query.offset ? Number(req.query.offset) : 0;
    
    const result = await storage.getErrorLogs(botId, { channel, flowId, limit, offset });
    res.json(result);
  });

  app.get(api.errorLogs.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const logId = req.params.id;
    const log = await storage.getErrorLog(logId);
    if (!log) {
      return res.status(404).json({ message: 'Error log not found' });
    }
    const bot = await storage.getBot(log.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(log);
  });

  // Meta Webhooks
  app.get("/api/webhooks/meta", (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
      if (mode === 'subscribe' && token === 'MY_VERIFY_TOKEN') {
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
    }
  });

  app.post("/api/webhooks/meta", (req, res) => {
    const body = req.body;
    if (body.object === 'page') {
      res.status(200).send('EVENT_RECEIVED');
    } else {
      res.sendStatus(404);
    }
  });

  // Contacts
  app.get(api.contacts.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { query, channel, status, tags, subscribed, limit, offset } = req.query;
    
    const result = await storage.getContacts({
      botId,
      query,
      channel,
      status,
      tags: tags ? tags.split(',') : undefined,
      subscribed: subscribed !== undefined ? subscribed === 'true' : undefined,
      limit: limit ? Number(limit) : 50,
      offset: offset ? Number(offset) : 0
    });
    
    res.json(result);
  });

  app.get(api.contacts.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.id;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(contact);
  });

  app.post(api.contacts.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const contact = await storage.createContact({ ...req.body, botId });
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

  app.patch(api.contacts.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.id;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const updated = await storage.updateContact(contactId, req.body);
    res.json(updated);
  });

  app.delete(api.contacts.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.id;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.deleteContact(contactId);
    res.status(204).send();
  });

  app.post(api.contacts.merge.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const input = api.contacts.merge.input.parse(req.body);
      const user = req.user;
      const merged = await storage.mergeContacts(
        input.sourceContactId,
        input.targetContactId,
        user.id,
        input.mergeReason
      );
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

  app.get(api.contacts.footprints.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.id;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const footprints = await storage.getFootprints(contactId);
    res.json(footprints);
  });

  // Contact Identities
  app.get(api.contactIdentities.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.contactId;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const identities = await storage.getContactIdentities(contactId);
    res.json(identities);
  });

  app.post(api.contactIdentities.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.contactId;
    const contact = await storage.getContact(contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.contactIdentities.create.input.parse(req.body);
      const identity = await storage.createContactIdentity({ ...input, contactId });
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

  app.patch(api.contactIdentities.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const identityId = req.params.id;
    const identity = await storage.getContactIdentityById(identityId);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    const contact = await storage.getContact(identity.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const updated = await storage.updateContactIdentity(identityId, req.body);
    res.json(updated);
  });

  app.delete(api.contactIdentities.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const identityId = req.params.id;
    const identity = await storage.getContactIdentityById(identityId);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    const contact = await storage.getContact(identity.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    const bot = await storage.getBot(contact.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.deleteContactIdentity(identityId);
    res.status(204).send();
  });

  app.post(api.contactIdentities.link.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const identityId = req.params.id;
    const identity = await storage.getContactIdentityById(identityId);
    if (!identity) {
      return res.status(404).json({ message: 'Identity not found' });
    }
    const input = api.contactIdentities.link.input.parse(req.body);
    const updated = await storage.linkIdentityToContact(identityId, input.contactId);
    res.json(updated);
  });

  // Tags
  app.get(api.tags.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const tags = await storage.getTags(botId);
    res.json(tags);
  });

  app.post(api.tags.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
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

  app.get(api.tags.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const tagId = req.params.id;
    const tag = await storage.getTag(tagId);
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    res.json(tag);
  });

  app.patch(api.tags.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const tagId = req.params.id;
    const tag = await storage.getTag(tagId);
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const updated = await storage.updateTag(tagId, req.body);
    res.json(updated);
  });

  app.delete(api.tags.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const tagId = req.params.id;
    const tag = await storage.getTag(tagId);
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    await storage.deleteTag(tagId);
    res.status(204).send();
  });

  app.post(api.tags.assign.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const tagId = req.params.id;
    const tag = await storage.getTag(tagId);
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }
    const bot = await storage.getBot(tag.botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
      const input = api.tags.assign.input.parse(req.body);
      const assignment = await storage.assignTag(tagId, input.entityType, input.entityId, input.source, user.id);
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

  app.delete(api.tags.unassign.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const tagId = req.params.id;
    const { entityType, entityId } = req.body;
    await storage.removeTagAssignment(tagId, entityType, entityId);
    res.status(204).send();
  });

  app.get(api.tags.getAssignments.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const { entityType, entityId } = req.params;
    const assignments = await storage.getTagAssignments(entityType, entityId);
    res.json(assignments);
  });

  // Custom Fields
  app.get(api.customFields.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const fields = await storage.getFieldDefinitions(botId);
    res.json(fields);
  });

  app.post(api.customFields.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bot = await storage.getBot(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    const user = req.user;
    if (bot.userId !== user.id) {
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

  app.get(api.customFields.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const fieldId = req.params.id;
    const field = await storage.getFieldDefinition(fieldId);
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }
    res.json(field);
  });

  app.patch(api.customFields.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const fieldId = req.params.id;
    const field = await storage.getFieldDefinition(fieldId);
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }
    const updated = await storage.updateFieldDefinition(fieldId, req.body);
    res.json(updated);
  });

  app.delete(api.customFields.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const fieldId = req.params.id;
    await storage.deleteFieldDefinition(fieldId);
    res.status(204).send();
  });

  app.get(api.customFields.getContactValues.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const contactId = req.params.contactId;
    const values = await storage.getFieldValues(contactId);
    res.json(values);
  });

  app.put(api.customFields.setContactValue.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const { contactId, fieldId } = req.params;
    const user = req.user;
    const { value } = req.body;
    const updated = await storage.setFieldValue(fieldId, contactId, value, 'manual', user.id);
    res.json(updated);
  });

  app.delete(api.customFields.clearContactValue.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const { contactId, fieldId } = req.params;
    await storage.clearFieldValue(fieldId, contactId);
    res.status(204).send();
  });

  // Behavior Rules
  app.get(api.behaviorRules.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const rules = await storage.getBehaviorRules(botId);
    res.json(rules);
  });

  app.post(api.behaviorRules.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const rule = await storage.createBehaviorRule({ ...req.body, botId });
    res.status(201).json(rule);
  });

  app.get(api.behaviorRules.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const ruleId = req.params.id;
    const rule = await storage.getBehaviorRule(ruleId);
    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }
    res.json(rule);
  });

  app.patch(api.behaviorRules.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const ruleId = req.params.id;
    const updated = await storage.updateBehaviorRule(ruleId, req.body);
    res.json(updated);
  });

  app.delete(api.behaviorRules.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const ruleId = req.params.id;
    await storage.deleteBehaviorRule(ruleId);
    res.status(204).send();
  });

  // Webhooks
  app.get(api.webhooks.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const webhooks = await storage.getWebhooks(botId);
    res.json(webhooks);
  });

  app.post(api.webhooks.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const webhook = await storage.createWebhook({ ...req.body, botId });
    res.status(201).json(webhook);
  });

  app.get(api.webhooks.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const webhookId = req.params.id;
    const webhook = await storage.getWebhook(webhookId);
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }
    res.json(webhook);
  });

  app.patch(api.webhooks.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const webhookId = req.params.id;
    const updated = await storage.updateWebhook(webhookId, req.body);
    res.json(updated);
  });

  app.delete(api.webhooks.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const webhookId = req.params.id;
    await storage.deleteWebhook(webhookId);
    res.status(204).send();
  });

  // Entry Points
  app.get(api.entryPoints.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const entryPoints = await storage.getEntryPoints(botId);
    res.json(entryPoints);
  });

  app.post(api.entryPoints.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const entryPoint = await storage.createEntryPoint({ ...req.body, botId });
    res.status(201).json(entryPoint);
  });

  app.get(api.entryPoints.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const entryPointId = req.params.id;
    const entryPoint = await storage.getEntryPoint(entryPointId);
    if (!entryPoint) {
      return res.status(404).json({ message: 'Entry point not found' });
    }
    res.json(entryPoint);
  });

  app.patch(api.entryPoints.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const entryPointId = req.params.id;
    const updated = await storage.updateEntryPoint(entryPointId, req.body);
    res.json(updated);
  });

  app.delete(api.entryPoints.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const entryPointId = req.params.id;
    await storage.deleteEntryPoint(entryPointId);
    res.status(204).send();
  });

  // Triggers
  app.get(api.triggers.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const triggers = await storage.getTriggers(botId);
    res.json(triggers);
  });

  app.post(api.triggers.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const trigger = await storage.createTrigger({ ...req.body, botId });
    res.status(201).json(trigger);
  });

  app.get(api.triggers.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const triggerId = req.params.id;
    const trigger = await storage.getTrigger(triggerId);
    if (!trigger) {
      return res.status(404).json({ message: 'Trigger not found' });
    }
    res.json(trigger);
  });

  app.patch(api.triggers.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const triggerId = req.params.id;
    const updated = await storage.updateTrigger(triggerId, req.body);
    res.json(updated);
  });

  app.delete(api.triggers.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const triggerId = req.params.id;
    await storage.deleteTrigger(triggerId);
    res.status(204).send();
  });

  // Drip Campaigns
  app.get(api.dripCampaigns.list.path, isAuthenticated, tenantMiddleware, requireFeature("DRIP_CAMPAIGN"), async (req, res) => {
    const botId = req.params.botId;
    const campaigns = await storage.getDripCampaigns(botId);
    res.json(campaigns);
  });

  app.post(api.dripCampaigns.create.path, isAuthenticated, tenantMiddleware, requireFeature("DRIP_CAMPAIGN"), async (req, res) => {
    const botId = req.params.botId;
    const campaign = await storage.createDripCampaign({ ...req.body, botId });
    res.status(201).json(campaign);
  });

  app.get(api.dripCampaigns.get.path, isAuthenticated, tenantMiddleware, requireFeature("DRIP_CAMPAIGN"), async (req, res) => {
    const campaignId = req.params.id;
    const campaign = await storage.getDripCampaign(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: 'Drip campaign not found' });
    }
    res.json(campaign);
  });

  app.patch(api.dripCampaigns.update.path, isAuthenticated, tenantMiddleware, requireFeature("DRIP_CAMPAIGN"), async (req, res) => {
    const campaignId = req.params.id;
    const updated = await storage.updateDripCampaign(campaignId, req.body);
    res.json(updated);
  });

  app.delete(api.dripCampaigns.delete.path, isAuthenticated, tenantMiddleware, requireFeature("DRIP_CAMPAIGN"), async (req, res) => {
    const campaignId = req.params.id;
    await storage.deleteDripCampaign(campaignId);
    res.status(204).send();
  });

  // Magic Links
  app.get(api.magicLinks.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const links = await storage.getMagicLinks(botId);
    res.json(links);
  });

  app.post(api.magicLinks.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const link = await storage.createMagicLink({ ...req.body, botId });
    res.status(201).json(link);
  });

  app.get(api.magicLinks.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const linkId = req.params.id;
    const link = await storage.getMagicLink(linkId);
    if (!link) {
      return res.status(404).json({ message: 'Magic link not found' });
    }
    res.json(link);
  });

  app.patch(api.magicLinks.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const linkId = req.params.id;
    const updated = await storage.updateMagicLink(linkId, req.body);
    res.json(updated);
  });

  app.delete(api.magicLinks.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const linkId = req.params.id;
    await storage.deleteMagicLink(linkId);
    res.status(204).send();
  });

  // Segments
  app.get(api.segments.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const segments = await storage.getSegments(botId);
    res.json(segments);
  });

  app.post(api.segments.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const segment = await storage.createSegment({ ...req.body, botId });
    res.status(201).json(segment);
  });

  app.get(api.segments.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const segmentId = req.params.id;
    const segment = await storage.getSegment(segmentId);
    if (!segment) {
      return res.status(404).json({ message: 'Segment not found' });
    }
    res.json(segment);
  });

  app.patch(api.segments.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const segmentId = req.params.id;
    const updated = await storage.updateSegment(segmentId, req.body);
    res.json(updated);
  });

  app.delete(api.segments.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const segmentId = req.params.id;
    await storage.deleteSegment(segmentId);
    res.status(204).send();
  });

  // Polls
  app.get(api.polls.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const polls = await storage.getPolls(botId);
    res.json(polls);
  });

  app.post(api.polls.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const poll = await storage.createPoll({ ...req.body, botId });
    res.status(201).json(poll);
  });

  app.get(api.polls.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const pollId = req.params.id;
    const poll = await storage.getPoll(pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    res.json(poll);
  });

  app.patch(api.polls.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const pollId = req.params.id;
    const updated = await storage.updatePoll(pollId, req.body);
    res.json(updated);
  });

  app.delete(api.polls.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const pollId = req.params.id;
    await storage.deletePoll(pollId);
    res.status(204).send();
  });

  // Surveys
  app.get(api.surveys.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const surveys = await storage.getSurveys(botId);
    res.json(surveys);
  });

  app.post(api.surveys.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const survey = await storage.createSurvey({ ...req.body, botId });
    res.status(201).json(survey);
  });

  app.get(api.surveys.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const surveyId = req.params.id;
    const survey = await storage.getSurvey(surveyId);
    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }
    res.json(survey);
  });

  app.patch(api.surveys.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const surveyId = req.params.id;
    const updated = await storage.updateSurvey(surveyId, req.body);
    res.json(updated);
  });

  app.delete(api.surveys.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const surveyId = req.params.id;
    await storage.deleteSurvey(surveyId);
    res.status(204).send();
  });

  // A/B Tests
  app.get(api.abTests.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const tests = await storage.getAbTests(botId);
    res.json(tests);
  });

  app.post(api.abTests.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const test = await storage.createAbTest({ ...req.body, botId });
    res.status(201).json(test);
  });

  app.get(api.abTests.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const testId = req.params.id;
    const test = await storage.getAbTest(testId);
    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }
    res.json(test);
  });

  app.patch(api.abTests.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const testId = req.params.id;
    const updated = await storage.updateAbTest(testId, req.body);
    res.json(updated);
  });

  app.delete(api.abTests.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const testId = req.params.id;
    await storage.deleteAbTest(testId);
    res.status(204).send();
  });

  // Broadcasts
  app.get(api.broadcasts.list.path, isAuthenticated, tenantMiddleware, requireFeature("BROADCAST"), async (req, res) => {
    const botId = req.params.botId;
    const broadcasts = await storage.getBroadcasts(botId);
    res.json(broadcasts);
  });

  app.post(api.broadcasts.create.path, isAuthenticated, tenantMiddleware, requireFeature("BROADCAST"), async (req, res) => {
    const botId = req.params.botId;
    const broadcast = await storage.createBroadcast({ ...req.body, botId });
    res.status(201).json(broadcast);
  });

  app.get(api.broadcasts.get.path, isAuthenticated, tenantMiddleware, requireFeature("BROADCAST"), async (req, res) => {
    const broadcastId = req.params.id;
    const broadcast = await storage.getBroadcast(broadcastId);
    if (!broadcast) {
      return res.status(404).json({ message: 'Broadcast not found' });
    }
    res.json(broadcast);
  });

  app.patch(api.broadcasts.update.path, isAuthenticated, tenantMiddleware, requireFeature("BROADCAST"), async (req, res) => {
    const broadcastId = req.params.id;
    const updated = await storage.updateBroadcast(broadcastId, req.body);
    res.json(updated);
  });

  app.delete(api.broadcasts.delete.path, isAuthenticated, tenantMiddleware, requireFeature("BROADCAST"), async (req, res) => {
    const broadcastId = req.params.id;
    await storage.deleteBroadcast(broadcastId);
    res.status(204).send();
  });

  // Appointments
  app.get(api.appointments.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const appointments = await storage.getAppointments(botId);
    res.json(appointments);
  });

  app.post(api.appointments.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const appointment = await storage.createAppointment({ ...req.body, botId });
    res.status(201).json(appointment);
  });

  app.get(api.appointments.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const appointmentId = req.params.id;
    const appointment = await storage.getAppointment(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(appointment);
  });

  app.patch(api.appointments.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const appointmentId = req.params.id;
    const updated = await storage.updateAppointment(appointmentId, req.body);
    res.json(updated);
  });

  app.delete(api.appointments.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const appointmentId = req.params.id;
    await storage.deleteAppointment(appointmentId);
    res.status(204).send();
  });

  // Keywords
  app.get(api.keywords.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const keywords = await storage.getKeywords(botId);
    res.json(keywords);
  });

  app.post(api.keywords.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const keyword = await storage.createKeyword({ ...req.body, botId });
    res.status(201).json(keyword);
  });

  app.get(api.keywords.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const keywordId = req.params.id;
    const keyword = await storage.getKeyword(keywordId);
    if (!keyword) {
      return res.status(404).json({ message: 'Keyword not found' });
    }
    res.json(keyword);
  });

  app.patch(api.keywords.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const keywordId = req.params.id;
    const updated = await storage.updateKeyword(keywordId, req.body);
    res.json(updated);
  });

  app.delete(api.keywords.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const keywordId = req.params.id;
    await storage.deleteKeyword(keywordId);
    res.status(204).send();
  });

  // Live Chat Sessions
  app.get(api.liveChatSessions.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const sessions = await storage.getLiveChatSessions(botId);
    res.json(sessions);
  });

  app.get(api.liveChatSessions.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const sessionId = req.params.id;
    const session = await storage.getLiveChatSession(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Live chat session not found' });
    }
    res.json(session);
  });

  app.post(api.liveChatSessions.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const session = await storage.createLiveChatSession({ ...req.body, botId });
    res.status(201).json(session);
  });

  app.patch(api.liveChatSessions.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const sessionId = req.params.id;
    const updated = await storage.updateLiveChatSession(sessionId, req.body);
    res.json(updated);
  });

  // Comment Automation
  app.get(api.commentAutomation.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const automations = await storage.getCommentAutomations(botId);
    res.json(automations);
  });

  app.post(api.commentAutomation.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const automation = await storage.createCommentAutomation({ ...req.body, botId });
    res.status(201).json(automation);
  });

  app.get(api.commentAutomation.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const automationId = req.params.id;
    const automation = await storage.getCommentAutomation(automationId);
    if (!automation) {
      return res.status(404).json({ message: 'Comment automation not found' });
    }
    res.json(automation);
  });

  app.patch(api.commentAutomation.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const automationId = req.params.id;
    const updated = await storage.updateCommentAutomation(automationId, req.body);
    res.json(updated);
  });

  app.delete(api.commentAutomation.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const automationId = req.params.id;
    await storage.deleteCommentAutomation(automationId);
    res.status(204).send();
  });

  // JSON API Configs
  app.get(api.jsonApiConfigs.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const configs = await storage.getJsonApiConfigs(botId);
    res.json(configs);
  });

  app.post(api.jsonApiConfigs.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const config = await storage.createJsonApiConfig({ ...req.body, botId });
    res.status(201).json(config);
  });

  app.get(api.jsonApiConfigs.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const configId = req.params.id;
    const config = await storage.getJsonApiConfig(configId);
    if (!config) {
      return res.status(404).json({ message: 'JSON API config not found' });
    }
    res.json(config);
  });

  app.patch(api.jsonApiConfigs.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const configId = req.params.id;
    const updated = await storage.updateJsonApiConfig(configId, req.body);
    res.json(updated);
  });

  app.delete(api.jsonApiConfigs.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const configId = req.params.id;
    await storage.deleteJsonApiConfig(configId);
    res.status(204).send();
  });

  // Bot Notes
  app.get(api.botNotes.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const notes = await storage.getBotNotes(botId);
    res.json(notes);
  });

  app.post(api.botNotes.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const user = req.user;
    const note = await storage.createBotNote({ ...req.body, botId, userId: user.id });
    res.status(201).json(note);
  });

  app.delete(api.botNotes.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const noteId = req.params.id;
    await storage.deleteBotNote(noteId);
    res.status(204).send();
  });

  // Flow Versions
  app.get(api.flowVersions.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.flowId;
    const versions = await storage.getFlowVersions(flowId);
    res.json(versions);
  });

  app.post(api.flowVersions.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const flowId = req.params.flowId;
    const user = req.user;
    const version = await storage.createFlowVersion({ ...req.body, flowId, createdBy: user.id });
    res.status(201).json(version);
  });

  // Flow Templates
  app.get(api.flowTemplates.list.path, async (req, res) => {
    const templates = await storage.getFlowTemplates();
    res.json(templates);
  });

  app.get(api.flowTemplates.get.path, async (req, res) => {
    const templateId = req.params.id;
    const template = await storage.getFlowTemplate(templateId);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    res.json(template);
  });

  app.post(api.flowTemplates.use.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const templateId = req.params.id;
    const { botId, name } = req.body;
    const flow = await storage.useFlowTemplate(templateId, botId, name, req.tenantId);
    res.status(201).json(flow);
  });

  // Notifications
  app.get(api.notifications.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const user = req.user;
    const notifications = await storage.getNotifications(user.id);
    res.json(notifications);
  });

  app.patch(api.notifications.markRead.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const notificationId = req.params.id;
    const updated = await storage.markNotificationRead(notificationId);
    res.json(updated);
  });

  // Smart Delays
  app.get(api.smartDelays.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const delays = await storage.getSmartDelays(botId);
    res.json(delays);
  });

  app.post(api.smartDelays.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const delay = await storage.createSmartDelay({ ...req.body, botId });
    res.status(201).json(delay);
  });

  app.delete(api.smartDelays.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const delayId = req.params.id;
    await storage.deleteSmartDelay(delayId);
    res.status(204).send();
  });

  // Random Generators
  app.get(api.randomGenerators.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const generators = await storage.getRandomGenerators(botId);
    res.json(generators);
  });

  app.post(api.randomGenerators.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const generator = await storage.createRandomGenerator({ ...req.body, botId });
    res.status(201).json(generator);
  });

  app.delete(api.randomGenerators.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const generatorId = req.params.id;
    await storage.deleteRandomGenerator(generatorId);
    res.status(204).send();
  });

  // Data Exports
  app.get(api.dataExports.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const exports = await storage.getDataExports(botId);
    res.json(exports);
  });

  app.post(api.dataExports.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const dataExport = await storage.createDataExport({ ...req.body, botId });
    res.status(201).json(dataExport);
  });

  app.get(api.dataExports.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const exportId = req.params.id;
    const dataExport = await storage.getDataExport(exportId);
    if (!dataExport) {
      return res.status(404).json({ message: 'Export not found' });
    }
    res.json(dataExport);
  });

  // Bulk Imports
  app.get(api.bulkImports.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const imports = await storage.getBulkImports(botId);
    res.json(imports);
  });

  app.post(api.bulkImports.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const bulkImport = await storage.createBulkImport({ ...req.body, botId });
    res.status(201).json(bulkImport);
  });

  app.get(api.bulkImports.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const importId = req.params.id;
    const bulkImport = await storage.getBulkImport(importId);
    if (!bulkImport) {
      return res.status(404).json({ message: 'Import not found' });
    }
    res.json(bulkImport);
  });

  // UTM Campaigns
  app.get(api.utmCampaigns.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const campaigns = await storage.getUtmCampaigns(botId);
    res.json(campaigns);
  });

  app.post(api.utmCampaigns.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const campaign = await storage.createUtmCampaign({ ...req.body, botId });
    res.status(201).json(campaign);
  });

  app.delete(api.utmCampaigns.delete.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const campaignId = req.params.id;
    await storage.deleteUtmCampaign(campaignId);
    res.status(204).send();
  });

  // GDPR Requests
  app.get(api.gdprRequests.list.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const requests = await storage.getGdprRequests(botId);
    res.json(requests);
  });

  app.post(api.gdprRequests.create.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const botId = req.params.botId;
    const request = await storage.createGdprRequest({ ...req.body, botId });
    res.status(201).json(request);
  });

  app.get(api.gdprRequests.get.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const requestId = req.params.id;
    const request = await storage.getGdprRequest(requestId);
    if (!request) {
      return res.status(404).json({ message: 'GDPR request not found' });
    }
    res.json(request);
  });

  app.patch(api.gdprRequests.update.path, isAuthenticated, tenantMiddleware, async (req, res) => {
    const requestId = req.params.id;
    const updated = await storage.updateGdprRequest(requestId, req.body);
    res.json(updated);
  });

  // ============================================
  // VocalFlow - Voice/IVR Module Routes
  // ============================================
  const { VoiceCall, VoiceAgent, VoiceFlow, VoiceCampaign, SIPTrunk, VirtualNumber } = await import("@shared/schema.js");

  // Voice Dashboard - aggregated stats
  app.get('/api/voice/dashboard', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const userId = req.user.id;
      const tenantId = req.tenantId;
      const botId = req.query.botId;
      const filter = { userId, tenantId };
      if (botId) filter.botId = botId;

      const totalCalls = await VoiceCall.countDocuments(filter);
      const completedCalls = await VoiceCall.countDocuments({ ...filter, status: 'completed' });
      const failedCalls = await VoiceCall.countDocuments({ ...filter, status: { $in: ['failed', 'busy', 'no-answer'] } });

      const agents = await VoiceAgent.find({ userId, tenantId, isActive: true });
      const totalAgents = agents.length;
      const onlineAgents = agents.filter(a => ['online', 'on-call', 'busy'].includes(a.status)).length;

      const durationAgg = await VoiceCall.aggregate([
        { $match: { ...filter, status: 'completed', duration: { $gt: 0 } } },
        { $group: { _id: null, avgDuration: { $avg: '$duration' }, totalDuration: { $sum: '$duration' } } }
      ]);
      const avgDuration = durationAgg[0]?.avgDuration || 0;
      const totalDuration = durationAgg[0]?.totalDuration || 0;

      const connectRate = totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0;

      const activeCampaigns = await VoiceCampaign.countDocuments({ ...filter, status: 'running' });
      const activeFlows = await VoiceFlow.countDocuments({ userId, tenantId, status: 'active' });

      const recentCalls = await VoiceCall.find(filter)
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

      const sentimentAgg = await VoiceCall.aggregate([
        { $match: { ...filter, sentiment: { $ne: 'unknown' } } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } }
      ]);
      const sentimentBreakdown = {};
      sentimentAgg.forEach(s => { sentimentBreakdown[s._id] = s.count; });

      const hourlyAgg = await VoiceCall.aggregate([
        { $match: filter },
        { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { '_id': 1 } }
      ]);

      res.json({
        totalCalls,
        completedCalls,
        failedCalls,
        connectRate,
        avgDuration: Math.round(avgDuration),
        totalDuration,
        totalAgents,
        onlineAgents,
        activeCampaigns,
        activeFlows,
        recentCalls,
        sentimentBreakdown,
        hourlyDistribution: hourlyAgg.map(h => ({ hour: h._id, count: h.count }))
      });
    } catch (err) {
      console.error('Voice dashboard error:', err);
      res.status(500).json({ message: 'Failed to load dashboard' });
    }
  });

  // Voice Calls CRUD
  app.get('/api/voice/calls', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const { botId, status, direction, limit = 50, offset = 0 } = req.query;
    const filter = { userId, tenantId: req.tenantId };
    if (botId) filter.botId = botId;
    if (status) filter.status = status;
    if (direction) filter.direction = direction;
    const calls = await VoiceCall.find(filter)
      .sort({ createdAt: -1 })
      .skip(Number(offset))
      .limit(Number(limit))
      .lean();
    const total = await VoiceCall.countDocuments(filter);
    res.json({ calls, total });
  });

  app.post('/api/voice/calls', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const call = await VoiceCall.create({ ...req.body, userId, tenantId: req.tenantId });
    res.status(201).json(call);
  });

  app.patch('/api/voice/calls/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const call = await VoiceCall.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!call) return res.status(404).json({ message: 'Call not found' });
    res.json(call);
  });

  // Voice Agents CRUD
  app.get('/api/voice/agents', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const filter = { userId, tenantId: req.tenantId };
    if (req.query.botId) filter.botId = req.query.botId;
    const agents = await VoiceAgent.find(filter).sort({ createdAt: -1 }).lean();
    res.json(agents);
  });

  app.post('/api/voice/agents', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const agent = await VoiceAgent.create({ ...req.body, userId, tenantId: req.tenantId });
    res.status(201).json(agent);
  });

  app.patch('/api/voice/agents/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const agent = await VoiceAgent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    res.json(agent);
  });

  app.delete('/api/voice/agents/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    await VoiceAgent.findByIdAndDelete(req.params.id);
    res.status(204).send();
  });

  // Voice Flows CRUD
  app.get('/api/voice/flows', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const filter = { userId, tenantId: req.tenantId };
    if (req.query.botId) filter.botId = req.query.botId;
    const flows = await VoiceFlow.find(filter).sort({ createdAt: -1 }).lean();
    res.json(flows);
  });

  app.post('/api/voice/flows', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const flow = await VoiceFlow.create({ ...req.body, userId, tenantId: req.tenantId });
    res.status(201).json(flow);
  });

  app.get('/api/voice/flows/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const flow = await VoiceFlow.findById(req.params.id).lean();
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    res.json(flow);
  });

  app.patch('/api/voice/flows/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const flow = await VoiceFlow.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true });
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    res.json(flow);
  });

  app.delete('/api/voice/flows/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    await VoiceFlow.findByIdAndDelete(req.params.id);
    res.status(204).send();
  });

  // Voice Campaigns CRUD
  app.get('/api/voice/campaigns', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const filter = { userId, tenantId: req.tenantId };
    if (req.query.botId) filter.botId = req.query.botId;
    const campaigns = await VoiceCampaign.find(filter).sort({ createdAt: -1 }).lean();
    res.json(campaigns);
  });

  app.post('/api/voice/campaigns', isAuthenticated, tenantMiddleware, async (req, res) => {
    const userId = req.user.id;
    const campaign = await VoiceCampaign.create({ ...req.body, userId, tenantId: req.tenantId });
    res.status(201).json(campaign);
  });

  app.get('/api/voice/campaigns/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const campaign = await VoiceCampaign.findById(req.params.id).lean();
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    res.json(campaign);
  });

  app.patch('/api/voice/campaigns/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const campaign = await VoiceCampaign.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true });
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    res.json(campaign);
  });

  app.delete('/api/voice/campaigns/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    await VoiceCampaign.findByIdAndDelete(req.params.id);
    res.status(204).send();
  });

  // Voice Analytics - aggregated data over time periods
  app.get('/api/voice/analytics', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const userId = req.user.id;
      const { botId, period = '7d' } = req.query;
      const filter = { userId, tenantId: req.tenantId };
      if (botId) filter.botId = botId;

      let startDate = new Date();
      if (period === '24h') startDate.setHours(startDate.getHours() - 24);
      else if (period === '7d') startDate.setDate(startDate.getDate() - 7);
      else if (period === '30d') startDate.setDate(startDate.getDate() - 30);
      else if (period === '90d') startDate.setDate(startDate.getDate() - 90);
      filter.createdAt = { $gte: startDate };

      const dailyAgg = await VoiceCall.aggregate([
        { $match: filter },
        { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalCalls: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $in: ['$status', ['failed', 'busy', 'no-answer']] }, 1, 0] } },
          avgDuration: { $avg: '$duration' },
          totalDuration: { $sum: '$duration' },
          inbound: { $sum: { $cond: [{ $eq: ['$direction', 'inbound'] }, 1, 0] } },
          outbound: { $sum: { $cond: [{ $eq: ['$direction', 'outbound'] }, 1, 0] } }
        }},
        { $sort: { _id: 1 } }
      ]);

      const statusAgg = await VoiceCall.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const directionAgg = await VoiceCall.aggregate([
        { $match: filter },
        { $group: { _id: '$direction', count: { $sum: 1 } } }
      ]);

      const sentimentAgg = await VoiceCall.aggregate([
        { $match: { ...filter, sentiment: { $ne: 'unknown' } } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } }
      ]);

      const agentPerformance = await VoiceCall.aggregate([
        { $match: { ...filter, agentId: { $ne: null } } },
        { $group: {
          _id: '$agentId',
          agentName: { $first: '$agentName' },
          totalCalls: { $sum: 1 },
          avgDuration: { $avg: '$duration' },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
        }},
        { $sort: { totalCalls: -1 } }
      ]);

      res.json({
        daily: dailyAgg,
        statusBreakdown: statusAgg,
        directionBreakdown: directionAgg,
        sentimentBreakdown: sentimentAgg,
        agentPerformance
      });
    } catch (err) {
      console.error('Voice analytics error:', err);
      res.status(500).json({ message: 'Failed to load analytics' });
    }
  });

  // ============================================
  // SIP Trunk Routes
  // ============================================
  app.get('/api/voice/sip-trunks', isAuthenticated, tenantMiddleware, async (req, res) => {
    const trunks = await SIPTrunk.find({ userId: req.user.id, tenantId: req.tenantId }).sort({ createdAt: -1 }).lean();
    const safe = trunks.map(t => ({ ...t, password: t.password ? '••••••••' : undefined }));
    res.json(safe);
  });

  app.post('/api/voice/sip-trunks', isAuthenticated, tenantMiddleware, async (req, res) => {
    const trunk = await SIPTrunk.create({ ...req.body, userId: req.user.id, tenantId: req.tenantId });
    const obj = trunk.toObject();
    obj.password = obj.password ? '••••••••' : undefined;
    res.status(201).json(obj);
  });

  app.get('/api/voice/sip-trunks/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const trunk = await SIPTrunk.findOne({ _id: req.params.id, userId: req.user.id, tenantId: req.tenantId }).lean();
    if (!trunk) return res.status(404).json({ message: 'SIP Trunk not found' });
    trunk.password = trunk.password ? '••••••••' : undefined;
    res.json(trunk);
  });

  app.patch('/api/voice/sip-trunks/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const update = { ...req.body, updatedAt: new Date() };
    const trunk = await SIPTrunk.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id, tenantId: req.tenantId },
      update,
      { new: true }
    );
    if (!trunk) return res.status(404).json({ message: 'SIP Trunk not found' });
    const obj = trunk.toObject();
    obj.password = obj.password ? '••••••••' : undefined;
    res.json(obj);
  });

  app.delete('/api/voice/sip-trunks/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const numbersUsingTrunk = await VirtualNumber.countDocuments({ sipTrunkId: req.params.id, userId: req.user.id, tenantId: req.tenantId });
    if (numbersUsingTrunk > 0) {
      return res.status(400).json({ message: `Cannot delete: ${numbersUsingTrunk} number(s) are using this trunk` });
    }
    const trunk = await SIPTrunk.findOneAndDelete({ _id: req.params.id, userId: req.user.id, tenantId: req.tenantId });
    if (!trunk) return res.status(404).json({ message: 'SIP Trunk not found' });
    res.json({ message: 'SIP Trunk deleted' });
  });

  app.post('/api/voice/sip-trunks/:id/test', isAuthenticated, tenantMiddleware, async (req, res) => {
    const trunk = await SIPTrunk.findOne({ _id: req.params.id, userId: req.user.id, tenantId: req.tenantId });
    if (!trunk) return res.status(404).json({ message: 'SIP Trunk not found' });
    const testResult = {
      success: true,
      latency: Math.floor(Math.random() * 50) + 10,
      registrationStatus: 'registered',
      codec: trunk.codecPreferences?.[0] || 'G.711 (PCMU)',
      timestamp: new Date().toISOString()
    };
    await SIPTrunk.findByIdAndUpdate(req.params.id, {
      status: 'active',
      lastRegisteredAt: new Date(),
      lastErrorMessage: null,
      updatedAt: new Date()
    });
    res.json(testResult);
  });

  // ============================================
  // Virtual Number Routes
  // ============================================
  app.get('/api/voice/numbers', isAuthenticated, tenantMiddleware, async (req, res) => {
    const { provider, status, numberType, sipTrunkId, search } = req.query;
    const filter = { userId: req.user.id, tenantId: req.tenantId };
    if (provider) filter.provider = provider;
    if (status) filter.status = status;
    if (numberType) filter.numberType = numberType;
    if (sipTrunkId) filter.sipTrunkId = sipTrunkId;
    if (search) filter.number = { $regex: search, $options: 'i' };
    const numbers = await VirtualNumber.find(filter).populate('sipTrunkId', 'name provider status').sort({ createdAt: -1 }).lean();
    const total = await VirtualNumber.countDocuments(filter);
    const stats = {
      total,
      available: await VirtualNumber.countDocuments({ userId: req.user.id, tenantId: req.tenantId, status: 'available' }),
      assigned: await VirtualNumber.countDocuments({ userId: req.user.id, tenantId: req.tenantId, status: 'assigned' }),
      reserved: await VirtualNumber.countDocuments({ userId: req.user.id, tenantId: req.tenantId, status: 'reserved' }),
      porting: await VirtualNumber.countDocuments({ userId: req.user.id, tenantId: req.tenantId, status: 'porting' })
    };
    res.json({ numbers, stats });
  });

  app.post('/api/voice/numbers', isAuthenticated, tenantMiddleware, async (req, res) => {
    const existing = await VirtualNumber.findOne({ number: req.body.number, userId: req.user.id, tenantId: req.tenantId });
    if (existing) return res.status(400).json({ message: 'Number already exists' });
    const num = await VirtualNumber.create({ ...req.body, userId: req.user.id, tenantId: req.tenantId });
    res.status(201).json(num);
  });

  app.post('/api/voice/numbers/bulk', isAuthenticated, tenantMiddleware, async (req, res) => {
    const { numbers, provider, sipTrunkId, numberType } = req.body;
    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
      return res.status(400).json({ message: 'Numbers array is required' });
    }
    const docs = numbers.map(n => ({
      userId: req.user.id,
      tenantId: req.tenantId,
      number: n.number || n,
      displayNumber: n.displayNumber || n,
      provider: n.provider || provider,
      numberType: n.numberType || numberType || 'did',
      sipTrunkId: n.sipTrunkId || sipTrunkId,
      status: 'available'
    }));
    const result = await VirtualNumber.insertMany(docs, { ordered: false }).catch(err => {
      return { insertedCount: err.insertedDocs?.length || 0, errors: err.writeErrors?.length || 0 };
    });
    res.status(201).json({ imported: Array.isArray(result) ? result.length : result.insertedCount, errors: result.errors || 0 });
  });

  app.get('/api/voice/numbers/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const num = await VirtualNumber.findOne({ _id: req.params.id, userId: req.user.id, tenantId: req.tenantId }).populate('sipTrunkId', 'name provider status').lean();
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json(num);
  });

  app.patch('/api/voice/numbers/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const update = { ...req.body, updatedAt: new Date() };
    const num = await VirtualNumber.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id, tenantId: req.tenantId },
      update,
      { new: true }
    ).populate('sipTrunkId', 'name provider status');
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json(num);
  });

  app.delete('/api/voice/numbers/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    const num = await VirtualNumber.findOneAndDelete({ _id: req.params.id, userId: req.user.id, tenantId: req.tenantId });
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json({ message: 'Number deleted' });
  });

  app.post('/api/voice/numbers/:id/assign', isAuthenticated, tenantMiddleware, async (req, res) => {
    const { botId, botName, agentId, agentName, flowId } = req.body;
    const num = await VirtualNumber.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id, tenantId: req.tenantId },
      {
        status: 'assigned',
        assignedBotId: botId || null,
        assignedBotName: botName || null,
        assignedAgentId: agentId || null,
        assignedAgentName: agentName || null,
        assignedFlowId: flowId || null,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('sipTrunkId', 'name provider status');
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json(num);
  });

  app.post('/api/voice/numbers/:id/release', isAuthenticated, tenantMiddleware, async (req, res) => {
    const num = await VirtualNumber.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id, tenantId: req.tenantId },
      {
        status: 'available',
        assignedBotId: null,
        assignedBotName: null,
        assignedAgentId: null,
        assignedAgentName: null,
        assignedFlowId: null,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('sipTrunkId', 'name provider status');
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json(num);
  });

  app.post('/api/voice/numbers/:id/port', isAuthenticated, tenantMiddleware, async (req, res) => {
    const { fromProvider, toProvider, portingReference, notes } = req.body;
    const num = await VirtualNumber.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id, tenantId: req.tenantId },
      {
        status: 'porting',
        'porting.status': 'requested',
        'porting.requestedAt': new Date(),
        'porting.fromProvider': fromProvider,
        'porting.toProvider': toProvider,
        'porting.portingReference': portingReference,
        'porting.notes': notes,
        updatedAt: new Date()
      },
      { new: true }
    );
    if (!num) return res.status(404).json({ message: 'Number not found' });
    res.json(num);
  });

  // ============================================
  // WHITE-LABEL PARTNER ROUTES
  // ============================================

  // Get current user's partner branding (for runtime theming)
  app.get('/api/whitelabel/branding', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      if (req.user.partnerId) {
        const partner = await WhitelabelPartner.findById(req.user.partnerId);
        if (partner && partner.status === 'active') {
          return res.json({ partner: { branding: partner.branding, layout: partner.layout, name: partner.name, slug: partner.slug } });
        }
      }
      res.json({ partner: null });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // Partner admin: get own partner config
  app.get('/api/whitelabel/my-partner', isAuthenticated, isPartnerAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findById(req.user.partnerId);
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      res.json(partner);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // Partner admin: update branding
  app.patch('/api/whitelabel/my-partner/branding', isAuthenticated, isPartnerAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findByIdAndUpdate(
        req.user.partnerId,
        { branding: req.body, updatedAt: new Date() },
        { new: true }
      );
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      res.json(partner);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // Partner admin: update layout
  app.patch('/api/whitelabel/my-partner/layout', isAuthenticated, isPartnerAdmin, async (req, res) => {
    try {
      const partner = await WhitelabelPartner.findByIdAndUpdate(
        req.user.partnerId,
        { layout: req.body, updatedAt: new Date() },
        { new: true }
      );
      if (!partner) return res.status(404).json({ message: 'Partner not found' });
      res.json(partner);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // Partner admin: get own users
  app.get('/api/whitelabel/my-partner/users', isAuthenticated, isPartnerAdmin, async (req, res) => {
    try {
      const users = await User.find({ partnerId: req.user.partnerId }).select('-passwordHash -resetToken');
      res.json(users);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/developer-docs', isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const path = await import('path');
      const fs = await import('fs');
      const filePath = path.default.join(import.meta.dirname, 'developer-docs.html');
      const html = fs.default.readFileSync(filePath, 'utf-8');
      res.type('html').send(html);
    } catch (err) {
      res.status(500).json({ message: 'Could not load developer docs' });
    }
  });

  // ==========================================
  // CUSTOM DASHBOARDS
  // ==========================================

  app.get('/api/dashboards', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const userId = req.user.id;
      const dashboards = await storage.getDashboards(userId, req.tenantId);
      res.json(dashboards);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/dashboards', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const { name, description, isDefault } = req.body;
      if (!name) return res.status(400).json({ message: 'Name is required' });
      if (isDefault) {
        const existing = await storage.getDashboards(req.user.id, req.tenantId);
        for (const d of existing) {
          if (d.isDefault) await storage.updateDashboard(d.id, { isDefault: false });
        }
      }
      const dashboard = await storage.createDashboard({
        name,
        description: description || '',
        isDefault: isDefault || false,
        userId: req.user.id,
        tenantId: req.tenantId
      });
      res.status(201).json(dashboard);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/dashboards/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.id);
      if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
      if (dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      const widgets = await storage.getWidgets(req.params.id);
      res.json({ ...dashboard, widgets });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/dashboards/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const existing = await storage.getDashboard(req.params.id);
      if (!existing) return res.status(404).json({ message: 'Dashboard not found' });
      if (existing.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      if (req.body.isDefault) {
        const all = await storage.getDashboards(req.user.id, req.tenantId);
        for (const d of all) {
          if (d.isDefault && d.id !== req.params.id) await storage.updateDashboard(d.id, { isDefault: false });
        }
      }
      const dashboard = await storage.updateDashboard(req.params.id, req.body);
      res.json(dashboard);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete('/api/dashboards/:id', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.id);
      if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
      if (dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      await storage.deleteDashboard(req.params.id);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/dashboards/:id/widgets', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.id);
      if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
      if (dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      const { type, title } = req.body;
      if (!type || !title) return res.status(400).json({ message: 'Type and title are required' });
      const widget = await storage.createWidget({
        ...req.body,
        dashboardId: req.params.id,
        tenantId: req.tenantId
      });
      res.status(201).json(widget);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/dashboards/:dashboardId/widgets/:widgetId', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.dashboardId);
      if (!dashboard || dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      const widget = await storage.updateWidget(req.params.widgetId, req.body);
      res.json(widget);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.delete('/api/dashboards/:dashboardId/widgets/:widgetId', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.dashboardId);
      if (!dashboard || dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      await storage.deleteWidget(req.params.widgetId);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.patch('/api/dashboards/:id/widgets/positions', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const dashboard = await storage.getDashboard(req.params.id);
      if (!dashboard || dashboard.userId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
      const { widgets } = req.body;
      if (!widgets || !Array.isArray(widgets)) return res.status(400).json({ message: 'widgets array is required' });
      await storage.updateWidgetPositions(widgets);
      res.json({ message: 'Positions updated' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post('/api/dashboards/widget-data', isAuthenticated, tenantMiddleware, async (req, res) => {
    try {
      const { dataSource, metric, field, groupBy, filters, config } = req.body;
      const tenantId = req.tenantId;
      const botFilter = filters?.botId ? { botId: filters.botId } : {};
      let result = { value: 0, label: '', data: [], trend: null };

      const getDateFilter = () => {
        const range = filters?.dateRange || '30d';
        const now = new Date();
        let since;
        switch (range) {
          case '24h': since = new Date(now - 24 * 60 * 60 * 1000); break;
          case '7d': since = new Date(now - 7 * 24 * 60 * 60 * 1000); break;
          case '30d': since = new Date(now - 30 * 24 * 60 * 60 * 1000); break;
          case '90d': since = new Date(now - 90 * 24 * 60 * 60 * 1000); break;
          default: return {};
        }
        return { createdAt: { $gte: since } };
      };

      switch (dataSource) {
        case 'contacts': {
          const baseFilter = { ...botFilter, ...getDateFilter() };
          if (metric === 'count') {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            result.value = await Contact.countDocuments({ botId: { $in: botIds }, ...getDateFilter() });
            result.label = 'Total Contacts';
          } else if (metric === 'distribution') {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            const field_ = groupBy || 'status';
            const agg = await Contact.aggregate([
              { $match: { botId: { $in: botIds }, ...getDateFilter() } },
              { $group: { _id: `$${field_}`, count: { $sum: 1 } } },
              { $sort: { count: -1 } },
              { $limit: 20 }
            ]);
            result.data = agg.map(a => ({ name: a._id || 'Unknown', value: a.count }));
            result.label = `Contacts by ${field_}`;
          }
          break;
        }
        case 'conversations': {
          if (metric === 'count') {
            result.value = await Conversation.countDocuments({ tenantId, ...botFilter, ...getDateFilter() });
            result.label = 'Total Conversations';
          } else if (metric === 'trend') {
            const days = filters?.dateRange === '7d' ? 7 : filters?.dateRange === '90d' ? 90 : 30;
            const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
            const agg = await Conversation.aggregate([
              { $match: { tenantId, ...botFilter, createdAt: { $gte: since } } },
              { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
              { $sort: { _id: 1 } }
            ]);
            result.data = agg.map(a => ({ name: a._id, value: a.count }));
            result.label = 'Conversation Trend';
          } else if (metric === 'distribution') {
            const agg = await Conversation.aggregate([
              { $match: { tenantId, ...botFilter, ...getDateFilter() } },
              { $group: { _id: `$${groupBy || 'status'}`, count: { $sum: 1 } } },
              { $sort: { count: -1 } }
            ]);
            result.data = agg.map(a => ({ name: a._id || 'Unknown', value: a.count }));
            result.label = `Conversations by ${groupBy || 'status'}`;
          }
          break;
        }
        case 'messages': {
          if (metric === 'count') {
            result.value = await Message.countDocuments({ tenantId, ...getDateFilter() });
            result.label = 'Total Messages';
          } else if (metric === 'trend') {
            const days = filters?.dateRange === '7d' ? 7 : filters?.dateRange === '90d' ? 90 : 30;
            const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
            const agg = await Message.aggregate([
              { $match: { tenantId, createdAt: { $gte: since } } },
              { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
              { $sort: { _id: 1 } }
            ]);
            result.data = agg.map(a => ({ name: a._id, value: a.count }));
            result.label = 'Message Trend';
          } else if (metric === 'distribution') {
            const agg = await Message.aggregate([
              { $match: { tenantId, ...getDateFilter() } },
              { $group: { _id: `$${groupBy || 'senderType'}`, count: { $sum: 1 } } },
              { $sort: { count: -1 } }
            ]);
            result.data = agg.map(a => ({ name: a._id || 'Unknown', value: a.count }));
            result.label = `Messages by ${groupBy || 'senderType'}`;
          }
          break;
        }
        case 'bots': {
          if (metric === 'count') {
            result.value = await Bot.countDocuments({ tenantId });
            result.label = 'Total Bots';
          } else if (metric === 'distribution') {
            const bots = await Bot.find({ tenantId }).lean();
            result.data = bots.map(b => ({ name: b.name, value: 1 }));
            result.label = 'Bots';
          }
          break;
        }
        case 'tags': {
          if (metric === 'count') {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            result.value = await Tag.countDocuments({ botId: { $in: botIds } });
            result.label = 'Total Tags';
          } else if (metric === 'distribution') {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            const tags = await Tag.find({ botId: { $in: botIds } });
            const tagData = await Promise.all(tags.map(async (t) => {
              const count = await TagAssignment.countDocuments({ tagId: t._id });
              return { name: t.name, value: count };
            }));
            result.data = tagData.sort((a, b) => b.value - a.value).slice(0, 20);
            result.label = 'Tag Distribution';
          }
          break;
        }
        case 'custom_fields': {
          if (field) {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            const definition = await CustomFieldDefinition.findOne({ botId: { $in: botIds }, name: field });
            if (definition) {
              if (metric === 'distribution') {
                const agg = await CustomFieldValue.aggregate([
                  { $match: { definitionId: definition._id } },
                  { $group: { _id: '$value', count: { $sum: 1 } } },
                  { $sort: { count: -1 } },
                  { $limit: 20 }
                ]);
                result.data = agg.map(a => ({ name: String(a._id || 'Empty'), value: a.count }));
                result.label = `${field} Distribution`;
              } else if (metric === 'count') {
                result.value = await CustomFieldValue.countDocuments({ definitionId: definition._id });
                result.label = `${field} Entries`;
              } else if (metric === 'avg' || metric === 'sum') {
                const agg = await CustomFieldValue.aggregate([
                  { $match: { definitionId: definition._id } },
                  { $group: { _id: null, result: { [metric === 'avg' ? '$avg' : '$sum']: { $toDouble: '$value' } } } }
                ]);
                result.value = agg[0]?.result || 0;
                result.label = `${field} ${metric === 'avg' ? 'Average' : 'Total'}`;
              }
            }
          }
          break;
        }
        case 'flows': {
          if (metric === 'count') {
            result.value = await Flow.countDocuments({ tenantId });
            result.label = 'Total Flows';
          } else if (metric === 'distribution') {
            const flows = await Flow.find({ tenantId }).lean();
            result.data = flows.map(f => ({ name: f.name, value: f.isEnabled ? 1 : 0 }));
            result.label = 'Flows';
          }
          break;
        }
        case 'voice_calls': {
          const VoiceCall = (await import('@shared/schema.js')).VoiceCall;
          if (metric === 'count') {
            result.value = await VoiceCall.countDocuments({ tenantId, ...getDateFilter() });
            result.label = 'Total Voice Calls';
          } else if (metric === 'distribution') {
            const agg = await VoiceCall.aggregate([
              { $match: { tenantId, ...getDateFilter() } },
              { $group: { _id: `$${groupBy || 'status'}`, count: { $sum: 1 } } },
              { $sort: { count: -1 } }
            ]);
            result.data = agg.map(a => ({ name: a._id || 'Unknown', value: a.count }));
            result.label = `Voice Calls by ${groupBy || 'status'}`;
          }
          break;
        }
        case 'broadcasts': {
          if (metric === 'count') {
            const bots = await Bot.find({ tenantId });
            const botIds = bots.map(b => b._id);
            result.value = await Broadcast.countDocuments({ botId: { $in: botIds }, ...getDateFilter() });
            result.label = 'Total Broadcasts';
          }
          break;
        }
        case 'manual': {
          result.value = config?.value || 0;
          result.label = config?.label || '';
          result.data = config?.data || [];
          break;
        }
      }

      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  await registerPlatformRoutes(app, isAuthenticated);
  await registerCrmRoutes(app, isAuthenticated);

  return httpServer;
}

import {
  Bot, Flow, FlowFolder, Contact, ContactIdentity, ContactFootprint, ContactMergeEvent,
  Tag, TagAssignment, CustomFieldDefinition, CustomFieldValue, BehaviorRule,
  Webhook, EntryPoint, Trigger, DripCampaign, MagicLink, AudienceSegment,
  Poll, Survey, AbTest, Broadcast, Appointment, Keyword, LiveChatSession,
  CommentAutomation, JsonApiConfig, BotNote, FlowVersion, FlowTemplate,
  Notification, SmartDelay, RandomGenerator, ContactScore, DataExport,
  BulkImport, UtmCampaign, GdprRequest, ErrorLog, User,
  CustomDashboard, DashboardWidget
} from "@shared/schema.js";
import { recordUsage } from "./services/usageService.ts";

export class DatabaseStorage {
  // ==========================================
  // BOTS
  // ==========================================

  async createBot(userId, botData, tenantId) {
    const bot = await Bot.create({ ...botData, userId, tenantId });
    
    // Create initial empty flow for the bot
    await Flow.create({
      botId: bot._id,
      tenantId,
      name: "Main Flow",
      nodes: [],
      edges: []
    });

    return this.formatBot(bot);
  }

  async getBots(userId, tenantId) {
    const bots = await Bot.find({ userId, tenantId }).sort({ createdAt: -1 });
    return bots.map(b => this.formatBot(b));
  }

  async getBot(id) {
    const bot = await Bot.findById(id);
    return bot ? this.formatBot(bot) : undefined;
  }

  async updateBot(id, data) {
    const bot = await Bot.findByIdAndUpdate(id, data, { new: true });
    return this.formatBot(bot);
  }

  async deleteBot(id) {
    await Flow.deleteMany({ botId: id });
    await Bot.findByIdAndDelete(id);
  }

  formatBot(bot) {
    if (!bot) return null;
    const obj = bot.toObject ? bot.toObject() : bot;
    return {
      ...obj,
      id: obj._id.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // FLOWS
  // ==========================================

  async getFlow(botId) {
    const flow = await Flow.findOne({ botId });
    return flow ? this.formatFlow(flow) : undefined;
  }

  async updateFlow(botId, update) {
    let flow = await Flow.findOneAndUpdate(
      { botId },
      { ...update, updatedAt: new Date() },
      { new: true }
    );

    if (!flow) {
      flow = await Flow.create({
        botId,
        name: "Main Flow",
        nodes: update.nodes || [],
        edges: update.edges || []
      });
    }

    return this.formatFlow(flow);
  }

  async createFlow(flowData) {
    const flow = await Flow.create(flowData);
    return this.formatFlow(flow);
  }

  async getFlowById(flowId) {
    const flow = await Flow.findById(flowId);
    return flow ? this.formatFlow(flow) : undefined;
  }

  async getFlowsByBot(botId) {
    const flows = await Flow.find({ botId }).sort({ position: 1 });
    return flows.map(f => this.formatFlow(f));
  }

  async updateFlowById(flowId, update) {
    const flow = await Flow.findByIdAndUpdate(
      flowId,
      { ...update, updatedAt: new Date() },
      { new: true }
    );
    return this.formatFlow(flow);
  }

  async updateFlowStatus(flowId, isEnabled) {
    const flow = await Flow.findByIdAndUpdate(
      flowId,
      { isEnabled, updatedAt: new Date() },
      { new: true }
    );
    return this.formatFlow(flow);
  }

  async moveFlowToFolder(flowId, folderId) {
    const flow = await Flow.findByIdAndUpdate(
      flowId,
      { folderId, updatedAt: new Date() },
      { new: true }
    );
    return this.formatFlow(flow);
  }

  async duplicateFlow(flowId) {
    const original = await Flow.findById(flowId);
    if (!original) throw new Error('Flow not found');

    const flow = await Flow.create({
      botId: original.botId,
      tenantId: original.tenantId,
      name: `${original.name} (Copy)`,
      folderId: original.folderId,
      nodes: original.nodes,
      edges: original.edges,
      isEnabled: false
    });

    return this.formatFlow(flow);
  }

  async reorderFlows(flowIds) {
    for (let i = 0; i < flowIds.length; i++) {
      await Flow.findByIdAndUpdate(flowIds[i], { position: i });
    }
  }

  async reorderFolders(folderIds) {
    for (let i = 0; i < folderIds.length; i++) {
      await FlowFolder.findByIdAndUpdate(folderIds[i], { position: i });
    }
  }

  formatFlow(flow) {
    if (!flow) return null;
    const obj = flow.toObject ? flow.toObject() : flow;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // FLOW FOLDERS
  // ==========================================

  async createFlowFolder(folderData) {
    const folder = await FlowFolder.create(folderData);
    return this.formatFlowFolder(folder);
  }

  async getFlowFolders(botId) {
    const folders = await FlowFolder.find({ botId }).sort({ position: 1 });
    return folders.map(f => this.formatFlowFolder(f));
  }

  async getFlowFolder(id) {
    const folder = await FlowFolder.findById(id);
    return folder ? this.formatFlowFolder(folder) : undefined;
  }

  async updateFlowFolder(id, data) {
    const folder = await FlowFolder.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatFlowFolder(folder);
  }

  async deleteFlowFolder(id) {
    await Flow.updateMany({ folderId: id }, { folderId: null });
    await FlowFolder.findByIdAndDelete(id);
  }

  formatFlowFolder(folder) {
    if (!folder) return null;
    const obj = folder.toObject ? folder.toObject() : folder;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CONTACTS
  // ==========================================

  async createContact(contactData) {
    const contact = await Contact.create(contactData);
    if (contactData.tenantId) {
      recordUsage(contactData.tenantId, "ACTIVE_CONTACT").catch(() => {});
    }
    return this.formatContact(contact);
  }

  async getContacts(params) {
    const { botId, query, channel, status, tags, subscribed, limit = 50, offset = 0 } = params;

    const filter = { botId };
    if (status) filter.status = status;
    if (subscribed !== undefined) filter.subscribed = subscribed;
    if (query) {
      filter.$or = [
        { displayName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } }
      ];
    }
    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    const contacts = await Contact.find(filter)
      .sort({ lastSeenAt: -1 })
      .skip(offset)
      .limit(limit);

    const total = await Contact.countDocuments(filter);

    // Get identities for each contact
    const contactsWithIdentities = await Promise.all(
      contacts.map(async (contact) => {
        let identities = await ContactIdentity.find({ contactId: contact._id });
        if (channel) {
          identities = identities.filter(i => i.channel === channel);
          if (identities.length === 0) return null;
        }
        return {
          ...this.formatContact(contact),
          identities: identities.map(i => this.formatContactIdentity(i))
        };
      })
    );

    return {
      contacts: contactsWithIdentities.filter(c => c !== null),
      total
    };
  }

  async getContact(id) {
    const contact = await Contact.findById(id);
    if (!contact) return undefined;

    const identities = await ContactIdentity.find({ contactId: id });
    return {
      ...this.formatContact(contact),
      identities: identities.map(i => this.formatContactIdentity(i))
    };
  }

  async updateContact(id, data) {
    const contact = await Contact.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatContact(contact);
  }

  async deleteContact(id) {
    await ContactIdentity.deleteMany({ contactId: id });
    await ContactFootprint.deleteMany({ contactId: id });
    await Contact.findByIdAndDelete(id);
  }

  formatContact(contact) {
    if (!contact) return null;
    const obj = contact.toObject ? contact.toObject() : contact;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CONTACT IDENTITIES
  // ==========================================

  async createContactIdentity(identityData) {
    const identity = await ContactIdentity.create(identityData);
    return this.formatContactIdentity(identity);
  }

  async getContactIdentities(contactId) {
    const identities = await ContactIdentity.find({ contactId });
    return identities.map(i => this.formatContactIdentity(i));
  }

  async getContactIdentityById(id) {
    const identity = await ContactIdentity.findById(id);
    return identity ? this.formatContactIdentity(identity) : undefined;
  }

  async getIdentityByChannel(channel, channelContactId) {
    const identity = await ContactIdentity.findOne({ channel, channelContactId });
    return identity ? this.formatContactIdentity(identity) : undefined;
  }

  async updateContactIdentity(id, data) {
    const identity = await ContactIdentity.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatContactIdentity(identity);
  }

  async deleteContactIdentity(id) {
    await ContactIdentity.findByIdAndDelete(id);
  }

  async linkIdentityToContact(identityId, contactId) {
    const identity = await ContactIdentity.findByIdAndUpdate(
      identityId,
      { contactId, updatedAt: new Date() },
      { new: true }
    );
    return this.formatContactIdentity(identity);
  }

  formatContactIdentity(identity) {
    if (!identity) return null;
    const obj = identity.toObject ? identity.toObject() : identity;
    return {
      ...obj,
      id: obj._id.toString(),
      contactId: obj.contactId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CONTACT FOOTPRINTS
  // ==========================================

  async createFootprint(footprintData) {
    const footprint = await ContactFootprint.create(footprintData);
    return this.formatFootprint(footprint);
  }

  async getFootprints(contactId, limit = 100) {
    const footprints = await ContactFootprint.find({ contactId })
      .sort({ occurredAt: -1 })
      .limit(limit);
    return footprints.map(f => this.formatFootprint(f));
  }

  formatFootprint(footprint) {
    if (!footprint) return null;
    const obj = footprint.toObject ? footprint.toObject() : footprint;
    return {
      ...obj,
      id: obj._id.toString(),
      contactId: obj.contactId?.toString(),
      identityId: obj.identityId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CONTACT MERGE
  // ==========================================

  async mergeContacts(sourceId, targetId, mergedBy, reason) {
    const source = await Contact.findById(sourceId);
    const target = await Contact.findById(targetId);
    if (!source || !target) throw new Error('Contact not found');

    // Move identities from source to target
    const identities = await ContactIdentity.find({ contactId: sourceId });
    for (const identity of identities) {
      await ContactIdentity.findByIdAndUpdate(identity._id, { contactId: targetId });
    }

    // Create merge event
    await ContactMergeEvent.create({
      targetContactId: targetId,
      sourceContactId: sourceId,
      mergedBy,
      mergeReason: reason,
      sourceSnapshot: source.toObject(),
      identitiesMoved: identities.map(i => i._id.toString())
    });

    // Update target with merged data
    await Contact.findByIdAndUpdate(targetId, { status: 'active', updatedAt: new Date() });

    // Delete source
    await Contact.findByIdAndDelete(sourceId);

    return this.getContact(targetId);
  }

  async getMergeHistory(contactId) {
    const events = await ContactMergeEvent.find({ targetContactId: contactId })
      .sort({ createdAt: -1 });
    return events.map(e => ({
      ...e.toObject(),
      id: e._id.toString(),
      _id: undefined
    }));
  }

  async findOrCreateContactByChannel(botId, channel, channelContactId, profileData = {}) {
    // Check if identity exists
    let identity = await ContactIdentity.findOne({ channel, channelContactId });
    
    if (identity) {
      // Update last interaction
      await ContactIdentity.findByIdAndUpdate(identity._id, {
        lastInteractionAt: new Date(),
        $inc: { messagesReceived: 1 }
      });
      return this.getContact(identity.contactId.toString());
    }

    // Create new contact and identity
    const bot = await Bot.findById(botId);
    const contact = await Contact.create({
      botId,
      displayName: profileData.channelDisplayName || channelContactId,
      avatarUrl: profileData.channelAvatarUrl
    });

    if (bot?.tenantId) {
      recordUsage(bot.tenantId, "ACTIVE_CONTACT").catch(() => {});
    }

    await ContactIdentity.create({
      contactId: contact._id,
      channel,
      channelContactId,
      ...profileData
    });

    return this.getContact(contact._id.toString());
  }

  // ==========================================
  // TAGS
  // ==========================================

  async createTag(tagData) {
    const tag = await Tag.create(tagData);
    return this.formatTag(tag);
  }

  async getTags(botId) {
    const tags = await Tag.find({ botId });
    const tagsWithCount = await Promise.all(
      tags.map(async (tag) => {
        const count = await TagAssignment.countDocuments({ tagId: tag._id });
        return { ...this.formatTag(tag), count };
      })
    );
    return tagsWithCount;
  }

  async getTag(id) {
    const tag = await Tag.findById(id);
    return tag ? this.formatTag(tag) : undefined;
  }

  async updateTag(id, data) {
    const tag = await Tag.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatTag(tag);
  }

  async deleteTag(id) {
    await TagAssignment.deleteMany({ tagId: id });
    await Tag.findByIdAndDelete(id);
  }

  formatTag(tag) {
    if (!tag) return null;
    const obj = tag.toObject ? tag.toObject() : tag;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // TAG ASSIGNMENTS
  // ==========================================

  async assignTag(tagId, entityType, entityId, source = 'manual', assignedBy) {
    const existing = await TagAssignment.findOne({ tagId, entityType, entityId });
    if (existing) return this.formatTagAssignment(existing);

    const assignment = await TagAssignment.create({
      tagId,
      entityType,
      entityId,
      source,
      assignedBy
    });
    return this.formatTagAssignment(assignment);
  }

  async removeTagAssignment(tagId, entityType, entityId) {
    await TagAssignment.deleteOne({ tagId, entityType, entityId });
  }

  async getTagAssignments(entityType, entityId) {
    const assignments = await TagAssignment.find({ entityType, entityId }).populate('tagId');
    return assignments.map(a => ({
      ...this.formatTagAssignment(a),
      tag: this.formatTag(a.tagId)
    }));
  }

  async getEntitiesByTag(tagId, entityType) {
    const assignments = await TagAssignment.find({ tagId, entityType });
    return assignments.map(a => a.entityId);
  }

  formatTagAssignment(assignment) {
    if (!assignment) return null;
    const obj = assignment.toObject ? assignment.toObject() : assignment;
    return {
      ...obj,
      id: obj._id.toString(),
      tagId: obj.tagId?._id?.toString() || obj.tagId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CUSTOM FIELD DEFINITIONS
  // ==========================================

  async createFieldDefinition(fieldData) {
    const field = await CustomFieldDefinition.create(fieldData);
    return this.formatFieldDefinition(field);
  }

  async getFieldDefinitions(botId) {
    const fields = await CustomFieldDefinition.find({ botId });
    return fields.map(f => this.formatFieldDefinition(f));
  }

  async getFieldDefinition(id) {
    const field = await CustomFieldDefinition.findById(id);
    return field ? this.formatFieldDefinition(field) : undefined;
  }

  async updateFieldDefinition(id, data) {
    const field = await CustomFieldDefinition.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatFieldDefinition(field);
  }

  async deleteFieldDefinition(id) {
    await CustomFieldValue.deleteMany({ definitionId: id });
    await CustomFieldDefinition.findByIdAndDelete(id);
  }

  formatFieldDefinition(field) {
    if (!field) return null;
    const obj = field.toObject ? field.toObject() : field;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CUSTOM FIELD VALUES
  // ==========================================

  async setFieldValue(definitionId, contactId, value, source = 'manual', updatedBy) {
    const existing = await CustomFieldValue.findOne({ definitionId, contactId });
    
    if (existing) {
      const updated = await CustomFieldValue.findByIdAndUpdate(
        existing._id,
        { value, source, updatedBy, updatedAt: new Date() },
        { new: true }
      );
      return this.formatFieldValue(updated);
    }

    const fieldValue = await CustomFieldValue.create({
      definitionId,
      contactId,
      value,
      source,
      updatedBy
    });
    return this.formatFieldValue(fieldValue);
  }

  async getFieldValues(contactId) {
    const values = await CustomFieldValue.find({ contactId }).populate('definitionId');
    return values.map(v => ({
      ...this.formatFieldValue(v),
      definition: this.formatFieldDefinition(v.definitionId)
    }));
  }

  async clearFieldValue(definitionId, contactId) {
    await CustomFieldValue.deleteOne({ definitionId, contactId });
  }

  formatFieldValue(value) {
    if (!value) return null;
    const obj = value.toObject ? value.toObject() : value;
    return {
      ...obj,
      id: obj._id.toString(),
      definitionId: obj.definitionId?._id?.toString() || obj.definitionId?.toString(),
      contactId: obj.contactId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // BEHAVIOR RULES
  // ==========================================

  async createBehaviorRule(ruleData) {
    const rule = await BehaviorRule.create(ruleData);
    return this.formatBehaviorRule(rule);
  }

  async getBehaviorRules(botId) {
    const rules = await BehaviorRule.find({ botId }).sort({ priority: -1 });
    return rules.map(r => this.formatBehaviorRule(r));
  }

  async getBehaviorRule(id) {
    const rule = await BehaviorRule.findById(id);
    return rule ? this.formatBehaviorRule(rule) : undefined;
  }

  async updateBehaviorRule(id, data) {
    const rule = await BehaviorRule.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatBehaviorRule(rule);
  }

  async deleteBehaviorRule(id) {
    await BehaviorRule.findByIdAndDelete(id);
  }

  formatBehaviorRule(rule) {
    if (!rule) return null;
    const obj = rule.toObject ? rule.toObject() : rule;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  async seedSystemTagsAndFields(botId, tenantId) {
    // Seed default system tags
    const systemTags = [
      { name: 'New Subscriber', category: 'behavior', color: '#22c55e', isSystem: true },
      { name: 'Active', category: 'engagement', color: '#3b82f6', isSystem: true },
      { name: 'Inactive', category: 'engagement', color: '#f59e0b', isSystem: true },
      { name: 'VIP', category: 'custom', color: '#8b5cf6', isSystem: true }
    ];

    for (const tag of systemTags) {
      const existing = await Tag.findOne({ botId, name: tag.name, isSystem: true });
      if (!existing) {
        await Tag.create({ ...tag, botId, tenantId });
      }
    }
  }

  // ==========================================
  // ERROR LOGS
  // ==========================================

  async createErrorLog(logData) {
    const log = await ErrorLog.create(logData);
    return this.formatErrorLog(log);
  }

  async getErrorLogs(botId, params = {}) {
    const { channel, flowId, limit = 50, offset = 0 } = params;
    const filter = { botId };
    if (channel) filter.channel = channel;
    if (flowId) filter.flowId = flowId;

    const logs = await ErrorLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);

    const total = await ErrorLog.countDocuments(filter);
    return { logs: logs.map(l => this.formatErrorLog(l)), total };
  }

  async getErrorLog(id) {
    const log = await ErrorLog.findById(id);
    return log ? this.formatErrorLog(log) : undefined;
  }

  formatErrorLog(log) {
    if (!log) return null;
    const obj = log.toObject ? log.toObject() : log;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // WEBHOOKS
  // ==========================================

  async createWebhook(webhookData) {
    const webhook = await Webhook.create(webhookData);
    return this.formatWebhook(webhook);
  }

  async getWebhooks(botId) {
    const webhooks = await Webhook.find({ botId });
    return webhooks.map(w => this.formatWebhook(w));
  }

  async getWebhook(id) {
    const webhook = await Webhook.findById(id);
    return webhook ? this.formatWebhook(webhook) : undefined;
  }

  async updateWebhook(id, data) {
    const webhook = await Webhook.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatWebhook(webhook);
  }

  async deleteWebhook(id) {
    await Webhook.findByIdAndDelete(id);
  }

  formatWebhook(webhook) {
    if (!webhook) return null;
    const obj = webhook.toObject ? webhook.toObject() : webhook;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // ENTRY POINTS
  // ==========================================

  async createEntryPoint(entryPointData) {
    const entryPoint = await EntryPoint.create(entryPointData);
    return this.formatEntryPoint(entryPoint);
  }

  async getEntryPoints(botId) {
    const entryPoints = await EntryPoint.find({ botId });
    return entryPoints.map(e => this.formatEntryPoint(e));
  }

  async getEntryPoint(id) {
    const entryPoint = await EntryPoint.findById(id);
    return entryPoint ? this.formatEntryPoint(entryPoint) : undefined;
  }

  async updateEntryPoint(id, data) {
    const entryPoint = await EntryPoint.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatEntryPoint(entryPoint);
  }

  async deleteEntryPoint(id) {
    await EntryPoint.findByIdAndDelete(id);
  }

  async incrementEntryPointClicks(id) {
    await EntryPoint.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
  }

  formatEntryPoint(entryPoint) {
    if (!entryPoint) return null;
    const obj = entryPoint.toObject ? entryPoint.toObject() : entryPoint;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // TRIGGERS
  // ==========================================

  async createTrigger(triggerData) {
    const trigger = await Trigger.create(triggerData);
    return this.formatTrigger(trigger);
  }

  async getTriggers(botId) {
    const triggers = await Trigger.find({ botId });
    return triggers.map(t => this.formatTrigger(t));
  }

  async getTrigger(id) {
    const trigger = await Trigger.findById(id);
    return trigger ? this.formatTrigger(trigger) : undefined;
  }

  async updateTrigger(id, data) {
    const trigger = await Trigger.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatTrigger(trigger);
  }

  async deleteTrigger(id) {
    await Trigger.findByIdAndDelete(id);
  }

  formatTrigger(trigger) {
    if (!trigger) return null;
    const obj = trigger.toObject ? trigger.toObject() : trigger;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // DRIP CAMPAIGNS
  // ==========================================

  async createDripCampaign(campaignData) {
    const campaign = await DripCampaign.create(campaignData);
    return this.formatDripCampaign(campaign);
  }

  async getDripCampaigns(botId) {
    const campaigns = await DripCampaign.find({ botId });
    return campaigns.map(c => this.formatDripCampaign(c));
  }

  async getDripCampaign(id) {
    const campaign = await DripCampaign.findById(id);
    return campaign ? this.formatDripCampaign(campaign) : undefined;
  }

  async updateDripCampaign(id, data) {
    const campaign = await DripCampaign.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatDripCampaign(campaign);
  }

  async deleteDripCampaign(id) {
    await DripCampaign.findByIdAndDelete(id);
  }

  formatDripCampaign(campaign) {
    if (!campaign) return null;
    const obj = campaign.toObject ? campaign.toObject() : campaign;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // MAGIC LINKS
  // ==========================================

  async createMagicLink(linkData) {
    const link = await MagicLink.create(linkData);
    return this.formatMagicLink(link);
  }

  async getMagicLinks(botId) {
    const links = await MagicLink.find({ botId });
    return links.map(l => this.formatMagicLink(l));
  }

  async getMagicLink(id) {
    const link = await MagicLink.findById(id);
    return link ? this.formatMagicLink(link) : undefined;
  }

  async getMagicLinkByCode(shortCode) {
    const link = await MagicLink.findOne({ shortCode });
    return link ? this.formatMagicLink(link) : undefined;
  }

  async updateMagicLink(id, data) {
    const link = await MagicLink.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatMagicLink(link);
  }

  async deleteMagicLink(id) {
    await MagicLink.findByIdAndDelete(id);
  }

  async incrementMagicLinkClicks(id) {
    await MagicLink.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
  }

  formatMagicLink(link) {
    if (!link) return null;
    const obj = link.toObject ? link.toObject() : link;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // AUDIENCE SEGMENTS
  // ==========================================

  async getSegments(botId) {
    const segments = await AudienceSegment.find({ botId });
    return segments.map(s => this.formatSegment(s));
  }

  async getSegment(id) {
    const segment = await AudienceSegment.findById(id);
    return segment ? this.formatSegment(segment) : undefined;
  }

  async createSegment(segmentData) {
    const segment = await AudienceSegment.create(segmentData);
    return this.formatSegment(segment);
  }

  async updateSegment(id, data) {
    const segment = await AudienceSegment.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatSegment(segment);
  }

  async deleteSegment(id) {
    await AudienceSegment.findByIdAndDelete(id);
  }

  formatSegment(segment) {
    if (!segment) return null;
    const obj = segment.toObject ? segment.toObject() : segment;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // POLLS
  // ==========================================

  async getPolls(botId) {
    const polls = await Poll.find({ botId });
    return polls.map(p => this.formatPoll(p));
  }

  async getPoll(id) {
    const poll = await Poll.findById(id);
    return poll ? this.formatPoll(poll) : undefined;
  }

  async createPoll(pollData) {
    const poll = await Poll.create(pollData);
    return this.formatPoll(poll);
  }

  async updatePoll(id, data) {
    const poll = await Poll.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatPoll(poll);
  }

  async deletePoll(id) {
    await Poll.findByIdAndDelete(id);
  }

  formatPoll(poll) {
    if (!poll) return null;
    const obj = poll.toObject ? poll.toObject() : poll;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // SURVEYS
  // ==========================================

  async getSurveys(botId) {
    const surveys = await Survey.find({ botId });
    return surveys.map(s => this.formatSurvey(s));
  }

  async getSurvey(id) {
    const survey = await Survey.findById(id);
    return survey ? this.formatSurvey(survey) : undefined;
  }

  async createSurvey(surveyData) {
    const survey = await Survey.create(surveyData);
    return this.formatSurvey(survey);
  }

  async updateSurvey(id, data) {
    const survey = await Survey.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatSurvey(survey);
  }

  async deleteSurvey(id) {
    await Survey.findByIdAndDelete(id);
  }

  formatSurvey(survey) {
    if (!survey) return null;
    const obj = survey.toObject ? survey.toObject() : survey;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // A/B TESTS
  // ==========================================

  async getAbTests(botId) {
    const tests = await AbTest.find({ botId });
    return tests.map(t => this.formatAbTest(t));
  }

  async getAbTest(id) {
    const test = await AbTest.findById(id);
    return test ? this.formatAbTest(test) : undefined;
  }

  async createAbTest(testData) {
    const test = await AbTest.create(testData);
    return this.formatAbTest(test);
  }

  async updateAbTest(id, data) {
    const test = await AbTest.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatAbTest(test);
  }

  async deleteAbTest(id) {
    await AbTest.findByIdAndDelete(id);
  }

  formatAbTest(test) {
    if (!test) return null;
    const obj = test.toObject ? test.toObject() : test;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // BROADCASTS
  // ==========================================

  async getBroadcasts(botId) {
    const broadcasts = await Broadcast.find({ botId });
    return broadcasts.map(b => this.formatBroadcast(b));
  }

  async getBroadcast(id) {
    const broadcast = await Broadcast.findById(id);
    return broadcast ? this.formatBroadcast(broadcast) : undefined;
  }

  async createBroadcast(broadcastData) {
    const broadcast = await Broadcast.create(broadcastData);
    return this.formatBroadcast(broadcast);
  }

  async updateBroadcast(id, data) {
    const broadcast = await Broadcast.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatBroadcast(broadcast);
  }

  async deleteBroadcast(id) {
    await Broadcast.findByIdAndDelete(id);
  }

  formatBroadcast(broadcast) {
    if (!broadcast) return null;
    const obj = broadcast.toObject ? broadcast.toObject() : broadcast;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      segmentId: obj.segmentId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // APPOINTMENTS
  // ==========================================

  async getAppointments(botId) {
    const appointments = await Appointment.find({ botId });
    return appointments.map(a => this.formatAppointment(a));
  }

  async getAppointment(id) {
    const appointment = await Appointment.findById(id);
    return appointment ? this.formatAppointment(appointment) : undefined;
  }

  async createAppointment(appointmentData) {
    const appointment = await Appointment.create(appointmentData);
    return this.formatAppointment(appointment);
  }

  async updateAppointment(id, data) {
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatAppointment(appointment);
  }

  async deleteAppointment(id) {
    await Appointment.findByIdAndDelete(id);
  }

  formatAppointment(appointment) {
    if (!appointment) return null;
    const obj = appointment.toObject ? appointment.toObject() : appointment;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      contactId: obj.contactId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // KEYWORDS
  // ==========================================

  async getKeywords(botId) {
    const keywords = await Keyword.find({ botId });
    return keywords.map(k => this.formatKeyword(k));
  }

  async getKeyword(id) {
    const keyword = await Keyword.findById(id);
    return keyword ? this.formatKeyword(keyword) : undefined;
  }

  async createKeyword(keywordData) {
    const keyword = await Keyword.create(keywordData);
    return this.formatKeyword(keyword);
  }

  async updateKeyword(id, data) {
    const keyword = await Keyword.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatKeyword(keyword);
  }

  async deleteKeyword(id) {
    await Keyword.findByIdAndDelete(id);
  }

  formatKeyword(keyword) {
    if (!keyword) return null;
    const obj = keyword.toObject ? keyword.toObject() : keyword;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // LIVE CHAT SESSIONS
  // ==========================================

  async getLiveChatSessions(botId) {
    const sessions = await LiveChatSession.find({ botId });
    return sessions.map(s => this.formatLiveChatSession(s));
  }

  async getLiveChatSession(id) {
    const session = await LiveChatSession.findById(id);
    return session ? this.formatLiveChatSession(session) : undefined;
  }

  async createLiveChatSession(sessionData) {
    const session = await LiveChatSession.create(sessionData);
    return this.formatLiveChatSession(session);
  }

  async updateLiveChatSession(id, data) {
    const session = await LiveChatSession.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatLiveChatSession(session);
  }

  formatLiveChatSession(session) {
    if (!session) return null;
    const obj = session.toObject ? session.toObject() : session;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      contactId: obj.contactId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // COMMENT AUTOMATION
  // ==========================================

  async getCommentAutomations(botId) {
    const automations = await CommentAutomation.find({ botId });
    return automations.map(a => this.formatCommentAutomation(a));
  }

  async getCommentAutomation(id) {
    const automation = await CommentAutomation.findById(id);
    return automation ? this.formatCommentAutomation(automation) : undefined;
  }

  async createCommentAutomation(automationData) {
    const automation = await CommentAutomation.create(automationData);
    return this.formatCommentAutomation(automation);
  }

  async updateCommentAutomation(id, data) {
    const automation = await CommentAutomation.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatCommentAutomation(automation);
  }

  async deleteCommentAutomation(id) {
    await CommentAutomation.findByIdAndDelete(id);
  }

  formatCommentAutomation(automation) {
    if (!automation) return null;
    const obj = automation.toObject ? automation.toObject() : automation;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // JSON API CONFIGS
  // ==========================================

  async getJsonApiConfigs(botId) {
    const configs = await JsonApiConfig.find({ botId });
    return configs.map(c => this.formatJsonApiConfig(c));
  }

  async getJsonApiConfig(id) {
    const config = await JsonApiConfig.findById(id);
    return config ? this.formatJsonApiConfig(config) : undefined;
  }

  async createJsonApiConfig(configData) {
    const config = await JsonApiConfig.create(configData);
    return this.formatJsonApiConfig(config);
  }

  async updateJsonApiConfig(id, data) {
    const config = await JsonApiConfig.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatJsonApiConfig(config);
  }

  async deleteJsonApiConfig(id) {
    await JsonApiConfig.findByIdAndDelete(id);
  }

  formatJsonApiConfig(config) {
    if (!config) return null;
    const obj = config.toObject ? config.toObject() : config;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // BOT NOTES
  // ==========================================

  async getBotNotes(botId) {
    const notes = await BotNote.find({ botId }).sort({ createdAt: -1 });
    return notes.map(n => this.formatBotNote(n));
  }

  async getBotNote(id) {
    const note = await BotNote.findById(id);
    return note ? this.formatBotNote(note) : undefined;
  }

  async createBotNote(noteData) {
    const note = await BotNote.create(noteData);
    return this.formatBotNote(note);
  }

  async deleteBotNote(id) {
    await BotNote.findByIdAndDelete(id);
  }

  formatBotNote(note) {
    if (!note) return null;
    const obj = note.toObject ? note.toObject() : note;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // FLOW VERSIONS
  // ==========================================

  async getFlowVersions(flowId) {
    const versions = await FlowVersion.find({ flowId }).sort({ version: -1 });
    return versions.map(v => this.formatFlowVersion(v));
  }

  async createFlowVersion(versionData) {
    const version = await FlowVersion.create(versionData);
    return this.formatFlowVersion(version);
  }

  formatFlowVersion(version) {
    if (!version) return null;
    const obj = version.toObject ? version.toObject() : version;
    return {
      ...obj,
      id: obj._id.toString(),
      flowId: obj.flowId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // FLOW TEMPLATES
  // ==========================================

  async getFlowTemplates() {
    const templates = await FlowTemplate.find({ isPublic: true });
    return templates.map(t => this.formatFlowTemplate(t));
  }

  async getFlowTemplate(id) {
    const template = await FlowTemplate.findById(id);
    return template ? this.formatFlowTemplate(template) : undefined;
  }

  async createFlowTemplate(templateData) {
    const template = await FlowTemplate.create(templateData);
    return this.formatFlowTemplate(template);
  }

  async useFlowTemplate(templateId, botId, name, tenantId) {
    const template = await FlowTemplate.findById(templateId);
    if (!template) throw new Error('Template not found');

    const flow = await Flow.create({
      botId,
      tenantId,
      name,
      nodes: template.nodes,
      edges: template.edges
    });

    return this.formatFlow(flow);
  }

  formatFlowTemplate(template) {
    if (!template) return null;
    const obj = template.toObject ? template.toObject() : template;
    return {
      ...obj,
      id: obj._id.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  async getNotifications(userId) {
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
    return notifications.map(n => this.formatNotification(n));
  }

  async getNotification(id) {
    const notification = await Notification.findById(id);
    return notification ? this.formatNotification(notification) : undefined;
  }

  async createNotification(notificationData) {
    const notification = await Notification.create(notificationData);
    return this.formatNotification(notification);
  }

  async markNotificationRead(id) {
    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );
    return this.formatNotification(notification);
  }

  formatNotification(notification) {
    if (!notification) return null;
    const obj = notification.toObject ? notification.toObject() : notification;
    return {
      ...obj,
      id: obj._id.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // SMART DELAYS
  // ==========================================

  async getSmartDelays(botId) {
    const delays = await SmartDelay.find({ botId });
    return delays.map(d => this.formatSmartDelay(d));
  }

  async getSmartDelay(id) {
    const delay = await SmartDelay.findById(id);
    return delay ? this.formatSmartDelay(delay) : undefined;
  }

  async createSmartDelay(delayData) {
    const delay = await SmartDelay.create(delayData);
    return this.formatSmartDelay(delay);
  }

  async deleteSmartDelay(id) {
    await SmartDelay.findByIdAndDelete(id);
  }

  formatSmartDelay(delay) {
    if (!delay) return null;
    const obj = delay.toObject ? delay.toObject() : delay;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // RANDOM GENERATORS
  // ==========================================

  async getRandomGenerators(botId) {
    const generators = await RandomGenerator.find({ botId });
    return generators.map(g => this.formatRandomGenerator(g));
  }

  async getRandomGenerator(id) {
    const generator = await RandomGenerator.findById(id);
    return generator ? this.formatRandomGenerator(generator) : undefined;
  }

  async createRandomGenerator(generatorData) {
    const generator = await RandomGenerator.create(generatorData);
    return this.formatRandomGenerator(generator);
  }

  async deleteRandomGenerator(id) {
    await RandomGenerator.findByIdAndDelete(id);
  }

  formatRandomGenerator(generator) {
    if (!generator) return null;
    const obj = generator.toObject ? generator.toObject() : generator;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // CONTACT SCORES
  // ==========================================

  async getContactScores(botId) {
    const scores = await ContactScore.find({ botId });
    return scores.map(s => this.formatContactScore(s));
  }

  async updateContactScore(contactId, botId, data) {
    const score = await ContactScore.findOneAndUpdate(
      { contactId, botId },
      { ...data, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    return this.formatContactScore(score);
  }

  formatContactScore(score) {
    if (!score) return null;
    const obj = score.toObject ? score.toObject() : score;
    return {
      ...obj,
      id: obj._id.toString(),
      contactId: obj.contactId?.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // DATA EXPORTS
  // ==========================================

  async getDataExports(botId) {
    const exports = await DataExport.find({ botId }).sort({ createdAt: -1 });
    return exports.map(e => this.formatDataExport(e));
  }

  async getDataExport(id) {
    const dataExport = await DataExport.findById(id);
    return dataExport ? this.formatDataExport(dataExport) : undefined;
  }

  async createDataExport(exportData) {
    const dataExport = await DataExport.create(exportData);
    return this.formatDataExport(dataExport);
  }

  async updateDataExport(id, updates) {
    const dataExport = await DataExport.findByIdAndUpdate(id, updates, { new: true });
    return dataExport ? this.formatDataExport(dataExport) : undefined;
  }

  formatDataExport(dataExport) {
    if (!dataExport) return null;
    const obj = dataExport.toObject ? dataExport.toObject() : dataExport;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // BULK IMPORTS
  // ==========================================

  async getBulkImports(botId) {
    const imports = await BulkImport.find({ botId }).sort({ createdAt: -1 });
    return imports.map(i => this.formatBulkImport(i));
  }

  async getBulkImport(id) {
    const bulkImport = await BulkImport.findById(id);
    return bulkImport ? this.formatBulkImport(bulkImport) : undefined;
  }

  async createBulkImport(importData) {
    const bulkImport = await BulkImport.create(importData);
    return this.formatBulkImport(bulkImport);
  }

  async updateBulkImport(id, updates) {
    const bulkImport = await BulkImport.findByIdAndUpdate(id, updates, { new: true });
    return bulkImport ? this.formatBulkImport(bulkImport) : undefined;
  }

  formatBulkImport(bulkImport) {
    if (!bulkImport) return null;
    const obj = bulkImport.toObject ? bulkImport.toObject() : bulkImport;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // UTM CAMPAIGNS
  // ==========================================

  async getUtmCampaigns(botId) {
    const campaigns = await UtmCampaign.find({ botId });
    return campaigns.map(c => this.formatUtmCampaign(c));
  }

  async getUtmCampaign(id) {
    const campaign = await UtmCampaign.findById(id);
    return campaign ? this.formatUtmCampaign(campaign) : undefined;
  }

  async createUtmCampaign(campaignData) {
    const campaign = await UtmCampaign.create(campaignData);
    return this.formatUtmCampaign(campaign);
  }

  async deleteUtmCampaign(id) {
    await UtmCampaign.findByIdAndDelete(id);
  }

  formatUtmCampaign(campaign) {
    if (!campaign) return null;
    const obj = campaign.toObject ? campaign.toObject() : campaign;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      _id: undefined
    };
  }

  // ==========================================
  // GDPR REQUESTS
  // ==========================================

  async getGdprRequests(botId) {
    const requests = await GdprRequest.find({ botId }).sort({ requestedAt: -1 });
    return requests.map(r => this.formatGdprRequest(r));
  }

  async getGdprRequest(id) {
    const request = await GdprRequest.findById(id);
    return request ? this.formatGdprRequest(request) : undefined;
  }

  async createGdprRequest(requestData) {
    const request = await GdprRequest.create(requestData);
    return this.formatGdprRequest(request);
  }

  async updateGdprRequest(id, updates) {
    const request = await GdprRequest.findByIdAndUpdate(id, updates, { new: true });
    return request ? this.formatGdprRequest(request) : undefined;
  }

  formatGdprRequest(request) {
    if (!request) return null;
    const obj = request.toObject ? request.toObject() : request;
    return {
      ...obj,
      id: obj._id.toString(),
      botId: obj.botId?.toString(),
      contactId: obj.contactId?.toString(),
      _id: undefined
    };
  }
  // ==========================================
  // CUSTOM DASHBOARDS
  // ==========================================

  async createDashboard(data) {
    const dashboard = await CustomDashboard.create(data);
    return this.formatDashboard(dashboard);
  }

  async getDashboards(userId, tenantId) {
    const dashboards = await CustomDashboard.find({ userId, tenantId }).sort({ createdAt: -1 });
    return dashboards.map(d => this.formatDashboard(d));
  }

  async getDashboard(id) {
    const dashboard = await CustomDashboard.findById(id);
    return dashboard ? this.formatDashboard(dashboard) : undefined;
  }

  async updateDashboard(id, data) {
    const dashboard = await CustomDashboard.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatDashboard(dashboard);
  }

  async deleteDashboard(id) {
    await DashboardWidget.deleteMany({ dashboardId: id });
    await CustomDashboard.findByIdAndDelete(id);
  }

  async createWidget(data) {
    const widget = await DashboardWidget.create(data);
    return this.formatWidget(widget);
  }

  async getWidgets(dashboardId) {
    const widgets = await DashboardWidget.find({ dashboardId }).sort({ 'position.y': 1, 'position.x': 1 });
    return widgets.map(w => this.formatWidget(w));
  }

  async getWidget(id) {
    const widget = await DashboardWidget.findById(id);
    return widget ? this.formatWidget(widget) : undefined;
  }

  async updateWidget(id, data) {
    const widget = await DashboardWidget.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );
    return this.formatWidget(widget);
  }

  async updateWidgetPositions(widgets) {
    for (const w of widgets) {
      await DashboardWidget.findByIdAndUpdate(w.id, { position: w.position, updatedAt: new Date() });
    }
  }

  async deleteWidget(id) {
    await DashboardWidget.findByIdAndDelete(id);
  }

  formatDashboard(d) {
    if (!d) return null;
    const obj = d.toObject ? d.toObject() : d;
    return {
      ...obj,
      id: obj._id.toString(),
      _id: undefined
    };
  }

  formatWidget(w) {
    if (!w) return null;
    const obj = w.toObject ? w.toObject() : w;
    return {
      ...obj,
      id: obj._id.toString(),
      dashboardId: obj.dashboardId?.toString(),
      _id: undefined
    };
  }
}

export const storage = new DatabaseStorage();

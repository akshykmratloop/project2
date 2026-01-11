import { 
  bots, flows, contacts, contactIdentities, contactFootprints, contactMergeEvents,
  tags, tagAssignments, customFieldDefinitions, customFieldValues, behaviorRules,
  flowFolders, errorLogs, webhooks, entryPoints, triggers, dripCampaigns, magicLinks,
  type Bot, type InsertBot, 
  type Flow, type InsertFlow, 
  type UpdateFlowRequest,
  type Contact, type InsertContact, type ContactWithIdentities,
  type ContactIdentity, type InsertContactIdentity,
  type ContactFootprint, type InsertContactFootprint,
  type ContactMergeEvent, type InsertContactMergeEvent,
  type ContactSearchParams, type ChannelType,
  type Tag, type InsertTag, type TagWithCount,
  type TagAssignment, type InsertTagAssignment,
  type CustomFieldDefinition, type InsertCustomFieldDefinition,
  type CustomFieldValue, type InsertCustomFieldValue,
  type BehaviorRule, type InsertBehaviorRule,
  type EntityType, type TagSource,
  type FlowFolder, type InsertFlowFolder,
  type ErrorLog, type InsertErrorLog,
  type Webhook, type InsertWebhook,
  type EntryPoint, type InsertEntryPoint,
  type Trigger, type InsertTrigger,
  type DripCampaign, type InsertDripCampaign,
  type MagicLink, type InsertMagicLink
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ilike, inArray, sql, desc } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth";
import { chatStorage } from "./replit_integrations/chat";

export interface IStorage {
  // Bots
  createBot(userId: string, bot: InsertBot): Promise<Bot>;
  getBots(userId: string): Promise<Bot[]>;
  getBot(id: number): Promise<Bot | undefined>;
  updateBot(id: number, data: Partial<InsertBot>): Promise<Bot>;
  deleteBot(id: number): Promise<void>;

  // Flows
  getFlow(botId: number): Promise<Flow | undefined>;
  updateFlow(botId: number, flow: UpdateFlowRequest): Promise<Flow>;

  // Contacts
  createContact(contact: InsertContact): Promise<Contact>;
  getContacts(params: ContactSearchParams): Promise<{ contacts: ContactWithIdentities[]; total: number }>;
  getContact(id: string): Promise<ContactWithIdentities | undefined>;
  updateContact(id: string, data: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;

  // Contact Identities
  createContactIdentity(identity: InsertContactIdentity): Promise<ContactIdentity>;
  getContactIdentities(contactId: string): Promise<ContactIdentity[]>;
  getContactIdentityById(id: string): Promise<ContactIdentity | undefined>;
  getIdentityByChannel(channel: ChannelType, channelContactId: string): Promise<ContactIdentity | undefined>;
  updateContactIdentity(id: string, data: Partial<InsertContactIdentity>): Promise<ContactIdentity>;
  deleteContactIdentity(id: string): Promise<void>;
  linkIdentityToContact(identityId: string, contactId: string): Promise<ContactIdentity>;

  // Contact Footprints
  createFootprint(footprint: InsertContactFootprint): Promise<ContactFootprint>;
  getFootprints(contactId: string, limit?: number): Promise<ContactFootprint[]>;

  // Contact Merge
  mergeContacts(sourceId: string, targetId: string, mergedBy?: string, reason?: string): Promise<Contact>;
  getMergeHistory(contactId: string): Promise<ContactMergeEvent[]>;

  // Find or create contact by channel identity
  findOrCreateContactByChannel(botId: number, channel: ChannelType, channelContactId: string, profileData?: Partial<InsertContactIdentity>): Promise<ContactWithIdentities>;

  // Tags
  createTag(tag: InsertTag): Promise<Tag>;
  getTags(botId: number): Promise<TagWithCount[]>;
  getTag(id: number): Promise<Tag | undefined>;
  updateTag(id: number, data: Partial<InsertTag>): Promise<Tag>;
  deleteTag(id: number): Promise<void>;
  
  // Tag Assignments
  assignTag(tagId: number, entityType: EntityType, entityId: string, source?: TagSource, assignedBy?: string): Promise<TagAssignment>;
  removeTagAssignment(tagId: number, entityType: EntityType, entityId: string): Promise<void>;
  getTagAssignments(entityType: EntityType, entityId: string): Promise<(TagAssignment & { tag: Tag })[]>;
  getEntitiesByTag(tagId: number, entityType: EntityType): Promise<string[]>;
  
  // Custom Field Definitions
  createFieldDefinition(field: InsertCustomFieldDefinition): Promise<CustomFieldDefinition>;
  getFieldDefinitions(botId: number): Promise<CustomFieldDefinition[]>;
  getFieldDefinition(id: number): Promise<CustomFieldDefinition | undefined>;
  updateFieldDefinition(id: number, data: Partial<InsertCustomFieldDefinition>): Promise<CustomFieldDefinition>;
  deleteFieldDefinition(id: number): Promise<void>;
  
  // Custom Field Values
  setFieldValue(definitionId: number, contactId: string, value: any, source?: TagSource, updatedBy?: string): Promise<CustomFieldValue>;
  getFieldValues(contactId: string): Promise<(CustomFieldValue & { definition: CustomFieldDefinition })[]>;
  clearFieldValue(definitionId: number, contactId: string): Promise<void>;
  
  // Behavior Rules
  createBehaviorRule(rule: InsertBehaviorRule): Promise<BehaviorRule>;
  getBehaviorRules(botId: number): Promise<BehaviorRule[]>;
  getBehaviorRule(id: number): Promise<BehaviorRule | undefined>;
  updateBehaviorRule(id: number, data: Partial<InsertBehaviorRule>): Promise<BehaviorRule>;
  deleteBehaviorRule(id: number): Promise<void>;

  // Seed system tags and fields
  seedSystemTagsAndFields(botId: number): Promise<void>;

  // Flow Folders
  createFlowFolder(folder: InsertFlowFolder): Promise<FlowFolder>;
  getFlowFolders(botId: number): Promise<FlowFolder[]>;
  getFlowFolder(id: number): Promise<FlowFolder | undefined>;
  updateFlowFolder(id: number, data: Partial<InsertFlowFolder>): Promise<FlowFolder>;
  deleteFlowFolder(id: number): Promise<void>;

  // Flows (extended)
  createFlow(flow: InsertFlow): Promise<Flow>;
  getFlowById(flowId: number): Promise<Flow | undefined>;
  getFlowsByBot(botId: number): Promise<Flow[]>;
  updateFlowById(flowId: number, update: UpdateFlowRequest): Promise<Flow>;
  updateFlowStatus(flowId: number, isEnabled: boolean): Promise<Flow>;
  moveFlowToFolder(flowId: number, folderId: number | null): Promise<Flow>;
  duplicateFlow(flowId: number): Promise<Flow>;
  reorderFlows(flowIds: number[]): Promise<void>;
  reorderFolders(folderIds: number[]): Promise<void>;

  // Error Logs
  createErrorLog(log: InsertErrorLog): Promise<ErrorLog>;
  getErrorLogs(botId: number, params?: { channel?: string; flowId?: number; limit?: number; offset?: number }): Promise<{ logs: ErrorLog[]; total: number }>;
  getErrorLog(id: number): Promise<ErrorLog | undefined>;

  // Webhooks
  createWebhook(webhook: InsertWebhook): Promise<Webhook>;
  getWebhooks(botId: number): Promise<Webhook[]>;
  getWebhook(id: number): Promise<Webhook | undefined>;
  updateWebhook(id: number, data: Partial<InsertWebhook>): Promise<Webhook>;
  deleteWebhook(id: number): Promise<void>;

  // Entry Points
  createEntryPoint(entryPoint: InsertEntryPoint): Promise<EntryPoint>;
  getEntryPoints(botId: number): Promise<EntryPoint[]>;
  getEntryPoint(id: number): Promise<EntryPoint | undefined>;
  updateEntryPoint(id: number, data: Partial<InsertEntryPoint>): Promise<EntryPoint>;
  deleteEntryPoint(id: number): Promise<void>;
  incrementEntryPointClicks(id: number): Promise<void>;

  // Triggers
  createTrigger(trigger: InsertTrigger): Promise<Trigger>;
  getTriggers(botId: number): Promise<Trigger[]>;
  getTrigger(id: number): Promise<Trigger | undefined>;
  updateTrigger(id: number, data: Partial<InsertTrigger>): Promise<Trigger>;
  deleteTrigger(id: number): Promise<void>;

  // Drip Campaigns
  createDripCampaign(campaign: InsertDripCampaign): Promise<DripCampaign>;
  getDripCampaigns(botId: number): Promise<DripCampaign[]>;
  getDripCampaign(id: number): Promise<DripCampaign | undefined>;
  updateDripCampaign(id: number, data: Partial<InsertDripCampaign>): Promise<DripCampaign>;
  deleteDripCampaign(id: number): Promise<void>;

  // Magic Links
  createMagicLink(link: InsertMagicLink): Promise<MagicLink>;
  getMagicLinks(botId: number): Promise<MagicLink[]>;
  getMagicLink(id: number): Promise<MagicLink | undefined>;
  getMagicLinkByCode(shortCode: string): Promise<MagicLink | undefined>;
  updateMagicLink(id: number, data: Partial<InsertMagicLink>): Promise<MagicLink>;
  deleteMagicLink(id: number): Promise<void>;
  incrementMagicLinkClicks(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createBot(userId: string, insertBot: InsertBot): Promise<Bot> {
    const [bot] = await db
      .insert(bots)
      .values({ ...insertBot, userId })
      .returning();
    
    // Create initial empty flow for the bot
    await db.insert(flows).values({
      botId: bot.id,
      name: "Main Flow",
      nodes: [],
      edges: []
    });

    return bot;
  }

  async getBots(userId: string): Promise<Bot[]> {
    return db.select().from(bots).where(eq(bots.userId, userId));
  }

  async getBot(id: number): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot;
  }

  async updateBot(id: number, data: Partial<InsertBot>): Promise<Bot> {
    const [updated] = await db
      .update(bots)
      .set(data)
      .where(eq(bots.id, id))
      .returning();
    return updated;
  }

  async deleteBot(id: number): Promise<void> {
    // Flows will cascade due to FK, but we can be explicit if needed
    // However, Drizzle doesn't automatically cascade unless configured in DB
    // We should delete flows first manually just in case
    await db.delete(flows).where(eq(flows.botId, id));
    await db.delete(bots).where(eq(bots.id, id));
  }

  async getFlow(botId: number): Promise<Flow | undefined> {
    const [flow] = await db.select().from(flows).where(eq(flows.botId, botId));
    return flow;
  }

  async updateFlow(botId: number, update: UpdateFlowRequest): Promise<Flow> {
    // Try to update existing flow
    const [updated] = await db
      .update(flows)
      .set({
        ...update,
        updatedAt: new Date()
      })
      .where(eq(flows.botId, botId))
      .returning();

    if (updated) return updated;

    // If no flow exists (shouldn't happen if created with bot), create one
    const [created] = await db.insert(flows).values({
      botId,
      name: "Main Flow",
      nodes: update.nodes || [],
      edges: update.edges || []
    }).returning();

    return created;
  }

  // ==========================================
  // CONTACTS
  // ==========================================

  async createContact(contact: InsertContact): Promise<Contact> {
    const [created] = await db.insert(contacts).values(contact).returning();
    return created;
  }

  async getContacts(params: ContactSearchParams): Promise<{ contacts: ContactWithIdentities[]; total: number }> {
    const { botId, query, channel, status, tags, subscribed, limit = 50, offset = 0 } = params;

    // Build conditions
    const conditions = [eq(contacts.botId, botId)];
    
    if (status) {
      conditions.push(eq(contacts.status, status));
    }
    
    if (subscribed !== undefined) {
      conditions.push(eq(contacts.subscribed, subscribed));
    }

    // Get base contacts
    let contactList = await db
      .select()
      .from(contacts)
      .where(and(...conditions))
      .orderBy(desc(contacts.lastSeenAt))
      .limit(limit)
      .offset(offset);

    // Filter by query if provided (search displayName, email, phone)
    if (query) {
      const lowerQuery = query.toLowerCase();
      contactList = contactList.filter(c => 
        c.displayName?.toLowerCase().includes(lowerQuery) ||
        c.email?.toLowerCase().includes(lowerQuery) ||
        c.phone?.includes(query)
      );
    }

    // Filter by tags if provided
    if (tags && tags.length > 0) {
      contactList = contactList.filter(c => {
        const contactTags = (c.tags as string[]) || [];
        return tags.some(t => contactTags.includes(t));
      });
    }

    // Get identities for each contact
    const contactsWithIdentitiesPromises = await Promise.all(
      contactList.map(async (contact) => {
        let identities = await db
          .select()
          .from(contactIdentities)
          .where(eq(contactIdentities.contactId, contact.id));

        // Filter by channel if provided
        if (channel) {
          identities = identities.filter(i => i.channel === channel);
          // Only include contacts that have this channel
          if (identities.length === 0) {
            return null;
          }
        }

        return { ...contact, identities };
      })
    );

    // Remove nulls (contacts without matching channel)
    const filteredContacts = contactsWithIdentitiesPromises.filter((c): c is ContactWithIdentities => c !== null);

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(contacts)
      .where(and(...conditions));

    return { contacts: filteredContacts, total: Number(count) };
  }

  async getContact(id: string): Promise<ContactWithIdentities | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    if (!contact) return undefined;

    const identities = await db
      .select()
      .from(contactIdentities)
      .where(eq(contactIdentities.contactId, id));

    return { ...contact, identities };
  }

  async updateContact(id: string, data: Partial<InsertContact>): Promise<Contact> {
    const [updated] = await db
      .update(contacts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
    return updated;
  }

  async deleteContact(id: string): Promise<void> {
    // Identities and footprints will cascade delete
    await db.delete(contacts).where(eq(contacts.id, id));
  }

  // ==========================================
  // CONTACT IDENTITIES
  // ==========================================

  async createContactIdentity(identity: InsertContactIdentity): Promise<ContactIdentity> {
    const [created] = await db.insert(contactIdentities).values(identity).returning();
    return created;
  }

  async getContactIdentities(contactId: string): Promise<ContactIdentity[]> {
    return db.select().from(contactIdentities).where(eq(contactIdentities.contactId, contactId));
  }

  async getContactIdentityById(id: string): Promise<ContactIdentity | undefined> {
    const [identity] = await db.select().from(contactIdentities).where(eq(contactIdentities.id, id));
    return identity;
  }

  async getIdentityByChannel(channel: ChannelType, channelContactId: string): Promise<ContactIdentity | undefined> {
    const [identity] = await db
      .select()
      .from(contactIdentities)
      .where(and(
        eq(contactIdentities.channel, channel),
        eq(contactIdentities.channelContactId, channelContactId)
      ));
    return identity;
  }

  async updateContactIdentity(id: string, data: Partial<InsertContactIdentity>): Promise<ContactIdentity> {
    const [updated] = await db
      .update(contactIdentities)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contactIdentities.id, id))
      .returning();
    return updated;
  }

  async deleteContactIdentity(id: string): Promise<void> {
    await db.delete(contactIdentities).where(eq(contactIdentities.id, id));
  }

  async linkIdentityToContact(identityId: string, contactId: string): Promise<ContactIdentity> {
    const [updated] = await db
      .update(contactIdentities)
      .set({ contactId, updatedAt: new Date() })
      .where(eq(contactIdentities.id, identityId))
      .returning();
    return updated;
  }

  // ==========================================
  // CONTACT FOOTPRINTS
  // ==========================================

  async createFootprint(footprint: InsertContactFootprint): Promise<ContactFootprint> {
    const [created] = await db.insert(contactFootprints).values(footprint).returning();
    return created;
  }

  async getFootprints(contactId: string, limit = 50): Promise<ContactFootprint[]> {
    return db
      .select()
      .from(contactFootprints)
      .where(eq(contactFootprints.contactId, contactId))
      .orderBy(desc(contactFootprints.occurredAt))
      .limit(limit);
  }

  // ==========================================
  // CONTACT MERGE
  // ==========================================

  async mergeContacts(sourceId: string, targetId: string, mergedBy?: string, reason?: string): Promise<Contact> {
    // Get source contact and its identities
    const sourceContact = await this.getContact(sourceId);
    if (!sourceContact) {
      throw new Error("Source contact not found");
    }

    const targetContact = await this.getContact(targetId);
    if (!targetContact) {
      throw new Error("Target contact not found");
    }

    // Move all identities from source to target
    const identityIds = sourceContact.identities.map(i => i.id);
    for (const identity of sourceContact.identities) {
      await db
        .update(contactIdentities)
        .set({ contactId: targetId, updatedAt: new Date() })
        .where(eq(contactIdentities.id, identity.id));
    }

    // Update footprints to point to target contact
    await db
      .update(contactFootprints)
      .set({ contactId: targetId })
      .where(eq(contactFootprints.contactId, sourceId));

    // Create merge event for audit trail
    await db.insert(contactMergeEvents).values({
      targetContactId: targetId,
      sourceContactId: sourceId,
      mergedBy,
      mergeReason: reason,
      sourceSnapshot: sourceContact,
      identitiesMoved: identityIds,
    });

    // Add footprint for the merge
    await this.createFootprint({
      identityId: targetContact.identities[0]?.id || sourceContact.identities[0]?.id,
      contactId: targetId,
      eventType: "merged_from",
      eventData: { sourceContactId: sourceId, sourceDisplayName: sourceContact.displayName },
      channel: targetContact.identities[0]?.channel || sourceContact.identities[0]?.channel || "webchat",
    });

    // Merge profile data (prefer target, fill in from source if target is empty)
    const mergedData: Partial<InsertContact> = {};
    if (!targetContact.displayName && sourceContact.displayName) {
      mergedData.displayName = sourceContact.displayName;
    }
    if (!targetContact.email && sourceContact.email) {
      mergedData.email = sourceContact.email;
    }
    if (!targetContact.phone && sourceContact.phone) {
      mergedData.phone = sourceContact.phone;
    }
    if (!targetContact.avatarUrl && sourceContact.avatarUrl) {
      mergedData.avatarUrl = sourceContact.avatarUrl;
    }

    // Merge tags
    const targetTags = (targetContact.tags as string[]) || [];
    const sourceTags = (sourceContact.tags as string[]) || [];
    const allTags = Array.from(new Set([...targetTags, ...sourceTags]));
    mergedData.tags = allTags;

    // Merge custom fields
    const targetFields = (targetContact.customFields as Record<string, any>) || {};
    const sourceFields = (sourceContact.customFields as Record<string, any>) || {};
    mergedData.customFields = { ...sourceFields, ...targetFields };

    // Update target with merged data
    if (Object.keys(mergedData).length > 0) {
      await this.updateContact(targetId, mergedData);
    }

    // Mark source as merged (soft delete)
    await db
      .update(contacts)
      .set({ status: "merged", updatedAt: new Date() })
      .where(eq(contacts.id, sourceId));

    // Return updated target contact
    return (await this.getContact(targetId))!;
  }

  async getMergeHistory(contactId: string): Promise<ContactMergeEvent[]> {
    return db
      .select()
      .from(contactMergeEvents)
      .where(eq(contactMergeEvents.targetContactId, contactId))
      .orderBy(desc(contactMergeEvents.createdAt));
  }

  // ==========================================
  // FIND OR CREATE BY CHANNEL
  // ==========================================

  async findOrCreateContactByChannel(
    botId: number, 
    channel: ChannelType, 
    channelContactId: string, 
    profileData?: Partial<InsertContactIdentity>
  ): Promise<ContactWithIdentities> {
    // First, check if identity already exists
    const existingIdentity = await this.getIdentityByChannel(channel, channelContactId);
    
    if (existingIdentity) {
      // Update last interaction
      await db
        .update(contactIdentities)
        .set({ lastInteractionAt: new Date() })
        .where(eq(contactIdentities.id, existingIdentity.id));

      // Update contact last seen
      await db
        .update(contacts)
        .set({ lastSeenAt: new Date() })
        .where(eq(contacts.id, existingIdentity.contactId));

      return (await this.getContact(existingIdentity.contactId))!;
    }

    // Create new contact
    const [newContact] = await db.insert(contacts).values({
      botId,
      displayName: profileData?.channelDisplayName || profileData?.channelUsername,
      avatarUrl: profileData?.channelAvatarUrl,
      status: "active",
      subscribed: true,
      subscribedAt: new Date(),
    }).returning();

    // Create identity for the channel
    const [newIdentity] = await db.insert(contactIdentities).values({
      contactId: newContact.id,
      channel,
      channelContactId,
      channelUsername: profileData?.channelUsername,
      channelDisplayName: profileData?.channelDisplayName,
      channelAvatarUrl: profileData?.channelAvatarUrl,
      channelProfileData: profileData?.channelProfileData || {},
      locale: profileData?.locale,
      timezone: profileData?.timezone,
    }).returning();

    // Create first contact footprint
    await this.createFootprint({
      identityId: newIdentity.id,
      contactId: newContact.id,
      eventType: "first_contact",
      eventData: { channel, channelContactId },
      channel,
    });

    return { ...newContact, identities: [newIdentity] };
  }

  // ==========================================
  // TAGS IMPLEMENTATION
  // ==========================================

  async createTag(tag: InsertTag): Promise<Tag> {
    const [created] = await db.insert(tags).values(tag).returning();
    return created;
  }

  async getTags(botId: number): Promise<TagWithCount[]> {
    const tagList = await db.select().from(tags).where(eq(tags.botId, botId));
    
    // Get assignment counts for each tag
    const tagsWithCounts = await Promise.all(tagList.map(async (tag) => {
      const [result] = await db.select({ count: sql<number>`count(*)` })
        .from(tagAssignments)
        .where(eq(tagAssignments.tagId, tag.id));
      return { ...tag, assignmentCount: Number(result?.count || 0) };
    }));
    
    return tagsWithCounts;
  }

  async getTag(id: number): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.id, id));
    return tag;
  }

  async updateTag(id: number, data: Partial<InsertTag>): Promise<Tag> {
    const [updated] = await db.update(tags)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tags.id, id))
      .returning();
    return updated;
  }

  async deleteTag(id: number): Promise<void> {
    // Assignments will cascade delete
    await db.delete(tags).where(eq(tags.id, id));
  }

  async assignTag(
    tagId: number, 
    entityType: EntityType, 
    entityId: string, 
    source: TagSource = "manual", 
    assignedBy?: string
  ): Promise<TagAssignment> {
    // Check if assignment already exists
    const [existing] = await db.select()
      .from(tagAssignments)
      .where(and(
        eq(tagAssignments.tagId, tagId),
        eq(tagAssignments.entityType, entityType),
        eq(tagAssignments.entityId, entityId)
      ));
    
    if (existing) return existing;
    
    const [assignment] = await db.insert(tagAssignments)
      .values({ tagId, entityType, entityId, source, assignedBy })
      .returning();
    
    // Increment usage count
    await db.update(tags)
      .set({ usageCount: sql`${tags.usageCount} + 1` })
      .where(eq(tags.id, tagId));
    
    return assignment;
  }

  async removeTagAssignment(tagId: number, entityType: EntityType, entityId: string): Promise<void> {
    const result = await db.delete(tagAssignments)
      .where(and(
        eq(tagAssignments.tagId, tagId),
        eq(tagAssignments.entityType, entityType),
        eq(tagAssignments.entityId, entityId)
      ));
    
    // Decrement usage count
    await db.update(tags)
      .set({ usageCount: sql`GREATEST(${tags.usageCount} - 1, 0)` })
      .where(eq(tags.id, tagId));
  }

  async getTagAssignments(entityType: EntityType, entityId: string): Promise<(TagAssignment & { tag: Tag })[]> {
    const assignments = await db.select()
      .from(tagAssignments)
      .where(and(
        eq(tagAssignments.entityType, entityType),
        eq(tagAssignments.entityId, entityId)
      ));
    
    // Get tag details for each assignment
    const results = await Promise.all(assignments.map(async (assignment) => {
      const [tag] = await db.select().from(tags).where(eq(tags.id, assignment.tagId));
      return { ...assignment, tag };
    }));
    
    return results.filter(r => r.tag);
  }

  async getEntitiesByTag(tagId: number, entityType: EntityType): Promise<string[]> {
    const assignments = await db.select({ entityId: tagAssignments.entityId })
      .from(tagAssignments)
      .where(and(
        eq(tagAssignments.tagId, tagId),
        eq(tagAssignments.entityType, entityType)
      ));
    return assignments.map(a => a.entityId);
  }

  // ==========================================
  // CUSTOM FIELDS IMPLEMENTATION
  // ==========================================

  async createFieldDefinition(field: InsertCustomFieldDefinition): Promise<CustomFieldDefinition> {
    const [created] = await db.insert(customFieldDefinitions).values(field).returning();
    return created;
  }

  async getFieldDefinitions(botId: number): Promise<CustomFieldDefinition[]> {
    return db.select()
      .from(customFieldDefinitions)
      .where(eq(customFieldDefinitions.botId, botId))
      .orderBy(customFieldDefinitions.displayOrder);
  }

  async getFieldDefinition(id: number): Promise<CustomFieldDefinition | undefined> {
    const [field] = await db.select().from(customFieldDefinitions).where(eq(customFieldDefinitions.id, id));
    return field;
  }

  async updateFieldDefinition(id: number, data: Partial<InsertCustomFieldDefinition>): Promise<CustomFieldDefinition> {
    const [updated] = await db.update(customFieldDefinitions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(customFieldDefinitions.id, id))
      .returning();
    return updated;
  }

  async deleteFieldDefinition(id: number): Promise<void> {
    // Values will cascade delete
    await db.delete(customFieldDefinitions).where(eq(customFieldDefinitions.id, id));
  }

  async setFieldValue(
    definitionId: number, 
    contactId: string, 
    value: any, 
    source: TagSource = "manual", 
    updatedBy?: string
  ): Promise<CustomFieldValue> {
    // Get field definition to determine type
    const definition = await this.getFieldDefinition(definitionId);
    if (!definition) throw new Error("Field definition not found");
    
    // Prepare typed values
    const valueData: Partial<InsertCustomFieldValue> = {
      definitionId,
      contactId,
      source,
      lastUpdatedBy: updatedBy,
    };
    
    switch (definition.fieldType) {
      case "text":
        valueData.valueText = String(value);
        break;
      case "number":
        valueData.valueNumber = Number(value);
        break;
      case "date":
        valueData.valueDate = new Date(value);
        break;
      case "boolean":
        valueData.valueBoolean = Boolean(value);
        break;
      case "select":
        valueData.valueText = String(value);
        break;
      case "multiselect":
        valueData.valueJson = value;
        break;
    }
    
    // Upsert value
    const [existing] = await db.select()
      .from(customFieldValues)
      .where(and(
        eq(customFieldValues.definitionId, definitionId),
        eq(customFieldValues.contactId, contactId)
      ));
    
    if (existing) {
      const [updated] = await db.update(customFieldValues)
        .set({ ...valueData, updatedAt: new Date() })
        .where(eq(customFieldValues.id, existing.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(customFieldValues)
      .values(valueData as InsertCustomFieldValue)
      .returning();
    return created;
  }

  async getFieldValues(contactId: string): Promise<(CustomFieldValue & { definition: CustomFieldDefinition })[]> {
    const values = await db.select()
      .from(customFieldValues)
      .where(eq(customFieldValues.contactId, contactId));
    
    const results = await Promise.all(values.map(async (value) => {
      const [definition] = await db.select()
        .from(customFieldDefinitions)
        .where(eq(customFieldDefinitions.id, value.definitionId));
      return { ...value, definition };
    }));
    
    return results.filter(r => r.definition);
  }

  async clearFieldValue(definitionId: number, contactId: string): Promise<void> {
    await db.delete(customFieldValues)
      .where(and(
        eq(customFieldValues.definitionId, definitionId),
        eq(customFieldValues.contactId, contactId)
      ));
  }

  // ==========================================
  // BEHAVIOR RULES IMPLEMENTATION
  // ==========================================

  async createBehaviorRule(rule: InsertBehaviorRule): Promise<BehaviorRule> {
    const [created] = await db.insert(behaviorRules).values(rule).returning();
    return created;
  }

  async getBehaviorRules(botId: number): Promise<BehaviorRule[]> {
    return db.select().from(behaviorRules).where(eq(behaviorRules.botId, botId));
  }

  async getBehaviorRule(id: number): Promise<BehaviorRule | undefined> {
    const [rule] = await db.select().from(behaviorRules).where(eq(behaviorRules.id, id));
    return rule;
  }

  async updateBehaviorRule(id: number, data: Partial<InsertBehaviorRule>): Promise<BehaviorRule> {
    const [updated] = await db.update(behaviorRules)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(behaviorRules.id, id))
      .returning();
    return updated;
  }

  async deleteBehaviorRule(id: number): Promise<void> {
    await db.delete(behaviorRules).where(eq(behaviorRules.id, id));
  }

  // ==========================================
  // SEED SYSTEM TAGS AND FIELDS
  // ==========================================

  async seedSystemTagsAndFields(botId: number): Promise<void> {
    // Check if already seeded
    const existingTags = await db.select()
      .from(tags)
      .where(and(eq(tags.botId, botId), eq(tags.isSystem, true)));
    
    if (existingTags.length > 0) return;

    // System tags for behavior tracking
    const systemTags: InsertTag[] = [
      { botId, name: "New Subscriber", category: "behavior", color: "#22c55e", isSystem: true, description: "Newly subscribed contacts" },
      { botId, name: "Active", category: "engagement", color: "#3b82f6", isSystem: true, description: "Recently engaged contacts" },
      { botId, name: "Inactive", category: "engagement", color: "#6b7280", isSystem: true, description: "No recent activity" },
      { botId, name: "High Engagement", category: "engagement", color: "#f59e0b", isSystem: true, description: "Highly engaged contacts" },
      { botId, name: "Unsubscribed", category: "behavior", color: "#ef4444", isSystem: true, description: "Opted out contacts" },
      { botId, name: "Flow Completed", category: "flow", color: "#8b5cf6", isSystem: true, description: "Completed a flow" },
      { botId, name: "Flow Abandoned", category: "flow", color: "#ec4899", isSystem: true, description: "Abandoned a flow" },
      { botId, name: "VIP", category: "custom", color: "#fbbf24", isSystem: true, description: "High-value contacts" },
    ];
    
    await db.insert(tags).values(systemTags);

    // System custom fields
    const systemFields: InsertCustomFieldDefinition[] = [
      { botId, key: "first_name", label: "First Name", fieldType: "text", isSystem: true, displayOrder: 1 },
      { botId, key: "last_name", label: "Last Name", fieldType: "text", isSystem: true, displayOrder: 2 },
      { botId, key: "email", label: "Email", fieldType: "text", isSystem: true, displayOrder: 3 },
      { botId, key: "phone", label: "Phone", fieldType: "text", isSystem: true, displayOrder: 4 },
      { botId, key: "language", label: "Language", fieldType: "text", isSystem: true, displayOrder: 5 },
      { botId, key: "timezone", label: "Timezone", fieldType: "text", isSystem: true, displayOrder: 6 },
      { botId, key: "total_messages", label: "Total Messages", fieldType: "number", isSystem: true, isCalculated: true, displayOrder: 7 },
      { botId, key: "last_interaction", label: "Last Interaction", fieldType: "date", isSystem: true, isCalculated: true, displayOrder: 8 },
    ];
    
    await db.insert(customFieldDefinitions).values(systemFields);
  }

  // ==========================================
  // FLOW FOLDERS IMPLEMENTATION
  // ==========================================

  async createFlowFolder(folder: InsertFlowFolder): Promise<FlowFolder> {
    const [created] = await db.insert(flowFolders).values(folder).returning();
    return created;
  }

  async getFlowFolders(botId: number): Promise<FlowFolder[]> {
    return db.select().from(flowFolders).where(eq(flowFolders.botId, botId));
  }

  async getFlowFolder(id: number): Promise<FlowFolder | undefined> {
    const [folder] = await db.select().from(flowFolders).where(eq(flowFolders.id, id));
    return folder;
  }

  async updateFlowFolder(id: number, data: Partial<InsertFlowFolder>): Promise<FlowFolder> {
    const [updated] = await db.update(flowFolders)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(flowFolders.id, id))
      .returning();
    return updated;
  }

  async deleteFlowFolder(id: number): Promise<void> {
    // Move all flows in this folder to unfiled
    await db.update(flows).set({ folderId: null }).where(eq(flows.folderId, id));
    await db.delete(flowFolders).where(eq(flowFolders.id, id));
  }

  // ==========================================
  // EXTENDED FLOWS IMPLEMENTATION
  // ==========================================

  async createFlow(flow: InsertFlow): Promise<Flow> {
    const [created] = await db.insert(flows).values(flow).returning();
    return created;
  }

  async getFlowsByBot(botId: number): Promise<Flow[]> {
    return db.select().from(flows).where(eq(flows.botId, botId)).orderBy(desc(flows.updatedAt));
  }

  async getFlowById(flowId: number): Promise<Flow | undefined> {
    const [flow] = await db.select().from(flows).where(eq(flows.id, flowId));
    return flow;
  }

  async updateFlowById(flowId: number, update: UpdateFlowRequest): Promise<Flow> {
    const [updated] = await db
      .update(flows)
      .set({ ...update, updatedAt: new Date() })
      .where(eq(flows.id, flowId))
      .returning();
    return updated;
  }

  async updateFlowStatus(flowId: number, isEnabled: boolean): Promise<Flow> {
    const [updated] = await db.update(flows)
      .set({ isEnabled, updatedAt: new Date() })
      .where(eq(flows.id, flowId))
      .returning();
    return updated;
  }

  async moveFlowToFolder(flowId: number, folderId: number | null): Promise<Flow> {
    const [updated] = await db.update(flows)
      .set({ folderId, updatedAt: new Date() })
      .where(eq(flows.id, flowId))
      .returning();
    return updated;
  }

  async duplicateFlow(flowId: number): Promise<Flow> {
    const [original] = await db.select().from(flows).where(eq(flows.id, flowId));
    if (!original) throw new Error('Flow not found');
    
    const [duplicated] = await db.insert(flows).values({
      botId: original.botId,
      name: `${original.name} (Copy)`,
      folderId: original.folderId,
      isEnabled: false,
      nodes: original.nodes,
      edges: original.edges,
    }).returning();
    return duplicated;
  }

  async reorderFlows(flowIds: number[]): Promise<void> {
    for (let i = 0; i < flowIds.length; i++) {
      await db.update(flows)
        .set({ position: i })
        .where(eq(flows.id, flowIds[i]));
    }
  }

  async reorderFolders(folderIds: number[]): Promise<void> {
    for (let i = 0; i < folderIds.length; i++) {
      await db.update(flowFolders)
        .set({ position: i })
        .where(eq(flowFolders.id, folderIds[i]));
    }
  }

  // ==========================================
  // ERROR LOGS IMPLEMENTATION
  // ==========================================

  async createErrorLog(log: InsertErrorLog): Promise<ErrorLog> {
    const [created] = await db.insert(errorLogs).values(log).returning();
    return created;
  }

  async getErrorLogs(botId: number, params?: { channel?: string; flowId?: number; limit?: number; offset?: number }): Promise<{ logs: ErrorLog[]; total: number }> {
    const conditions = [eq(errorLogs.botId, botId)];
    
    if (params?.channel) {
      conditions.push(eq(errorLogs.channel, params.channel));
    }
    if (params?.flowId) {
      conditions.push(eq(errorLogs.flowId, params.flowId));
    }

    const limit = params?.limit || 50;
    const offset = params?.offset || 0;

    const [{ count }] = await db.select({ count: sql<number>`count(*)` })
      .from(errorLogs)
      .where(and(...conditions));

    const logs = await db.select()
      .from(errorLogs)
      .where(and(...conditions))
      .orderBy(desc(errorLogs.createdAt))
      .limit(limit)
      .offset(offset);

    return { logs, total: Number(count) };
  }

  async getErrorLog(id: number): Promise<ErrorLog | undefined> {
    const [log] = await db.select().from(errorLogs).where(eq(errorLogs.id, id));
    return log;
  }

  // ==========================================
  // WEBHOOKS IMPLEMENTATION
  // ==========================================

  async createWebhook(webhook: InsertWebhook): Promise<Webhook> {
    const [created] = await db.insert(webhooks).values(webhook).returning();
    return created;
  }

  async getWebhooks(botId: number): Promise<Webhook[]> {
    return db.select().from(webhooks).where(eq(webhooks.botId, botId)).orderBy(desc(webhooks.createdAt));
  }

  async getWebhook(id: number): Promise<Webhook | undefined> {
    const [webhook] = await db.select().from(webhooks).where(eq(webhooks.id, id));
    return webhook;
  }

  async updateWebhook(id: number, data: Partial<InsertWebhook>): Promise<Webhook> {
    const [updated] = await db.update(webhooks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(webhooks.id, id))
      .returning();
    return updated;
  }

  async deleteWebhook(id: number): Promise<void> {
    await db.delete(webhooks).where(eq(webhooks.id, id));
  }

  // ==========================================
  // ENTRY POINTS IMPLEMENTATION
  // ==========================================

  async createEntryPoint(entryPoint: InsertEntryPoint): Promise<EntryPoint> {
    const [created] = await db.insert(entryPoints).values(entryPoint).returning();
    return created;
  }

  async getEntryPoints(botId: number): Promise<EntryPoint[]> {
    return db.select().from(entryPoints).where(eq(entryPoints.botId, botId)).orderBy(desc(entryPoints.createdAt));
  }

  async getEntryPoint(id: number): Promise<EntryPoint | undefined> {
    const [ep] = await db.select().from(entryPoints).where(eq(entryPoints.id, id));
    return ep;
  }

  async updateEntryPoint(id: number, data: Partial<InsertEntryPoint>): Promise<EntryPoint> {
    const [updated] = await db.update(entryPoints)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(entryPoints.id, id))
      .returning();
    return updated;
  }

  async deleteEntryPoint(id: number): Promise<void> {
    await db.delete(entryPoints).where(eq(entryPoints.id, id));
  }

  async incrementEntryPointClicks(id: number): Promise<void> {
    await db.update(entryPoints)
      .set({ clicks: sql`${entryPoints.clicks} + 1` })
      .where(eq(entryPoints.id, id));
  }

  // ==========================================
  // TRIGGERS IMPLEMENTATION
  // ==========================================

  async createTrigger(trigger: InsertTrigger): Promise<Trigger> {
    const [created] = await db.insert(triggers).values(trigger).returning();
    return created;
  }

  async getTriggers(botId: number): Promise<Trigger[]> {
    return db.select().from(triggers).where(eq(triggers.botId, botId)).orderBy(desc(triggers.createdAt));
  }

  async getTrigger(id: number): Promise<Trigger | undefined> {
    const [trigger] = await db.select().from(triggers).where(eq(triggers.id, id));
    return trigger;
  }

  async updateTrigger(id: number, data: Partial<InsertTrigger>): Promise<Trigger> {
    const [updated] = await db.update(triggers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(triggers.id, id))
      .returning();
    return updated;
  }

  async deleteTrigger(id: number): Promise<void> {
    await db.delete(triggers).where(eq(triggers.id, id));
  }

  // ==========================================
  // DRIP CAMPAIGNS IMPLEMENTATION
  // ==========================================

  async createDripCampaign(campaign: InsertDripCampaign): Promise<DripCampaign> {
    const [created] = await db.insert(dripCampaigns).values(campaign).returning();
    return created;
  }

  async getDripCampaigns(botId: number): Promise<DripCampaign[]> {
    return db.select().from(dripCampaigns).where(eq(dripCampaigns.botId, botId)).orderBy(desc(dripCampaigns.createdAt));
  }

  async getDripCampaign(id: number): Promise<DripCampaign | undefined> {
    const [campaign] = await db.select().from(dripCampaigns).where(eq(dripCampaigns.id, id));
    return campaign;
  }

  async updateDripCampaign(id: number, data: Partial<InsertDripCampaign>): Promise<DripCampaign> {
    const [updated] = await db.update(dripCampaigns)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(dripCampaigns.id, id))
      .returning();
    return updated;
  }

  async deleteDripCampaign(id: number): Promise<void> {
    await db.delete(dripCampaigns).where(eq(dripCampaigns.id, id));
  }

  // ==========================================
  // MAGIC LINKS IMPLEMENTATION
  // ==========================================

  async createMagicLink(link: InsertMagicLink): Promise<MagicLink> {
    const [created] = await db.insert(magicLinks).values(link).returning();
    return created;
  }

  async getMagicLinks(botId: number): Promise<MagicLink[]> {
    return db.select().from(magicLinks).where(eq(magicLinks.botId, botId)).orderBy(desc(magicLinks.createdAt));
  }

  async getMagicLink(id: number): Promise<MagicLink | undefined> {
    const [link] = await db.select().from(magicLinks).where(eq(magicLinks.id, id));
    return link;
  }

  async getMagicLinkByCode(shortCode: string): Promise<MagicLink | undefined> {
    const [link] = await db.select().from(magicLinks).where(eq(magicLinks.shortCode, shortCode));
    return link;
  }

  async updateMagicLink(id: number, data: Partial<InsertMagicLink>): Promise<MagicLink> {
    const [updated] = await db.update(magicLinks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(magicLinks.id, id))
      .returning();
    return updated;
  }

  async deleteMagicLink(id: number): Promise<void> {
    await db.delete(magicLinks).where(eq(magicLinks.id, id));
  }

  async incrementMagicLinkClicks(id: number): Promise<void> {
    await db.update(magicLinks)
      .set({ clicks: sql`${magicLinks.clicks} + 1` })
      .where(eq(magicLinks.id, id));
  }
}

export const storage = new DatabaseStorage();
// Export integration storages
export { authStorage, chatStorage };

import { 
  bots, flows, contacts, contactIdentities, contactFootprints, contactMergeEvents,
  type Bot, type InsertBot, 
  type Flow, type InsertFlow, 
  type UpdateFlowRequest,
  type Contact, type InsertContact, type ContactWithIdentities,
  type ContactIdentity, type InsertContactIdentity,
  type ContactFootprint, type InsertContactFootprint,
  type ContactMergeEvent, type InsertContactMergeEvent,
  type ContactSearchParams, type ChannelType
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
}

export const storage = new DatabaseStorage();
// Export integration storages
export { authStorage, chatStorage };

import { 
  bots, flows, 
  type Bot, type InsertBot, 
  type Flow, type InsertFlow, 
  type UpdateFlowRequest 
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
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
}

export const storage = new DatabaseStorage();
// Export integration storages
export { authStorage, chatStorage };

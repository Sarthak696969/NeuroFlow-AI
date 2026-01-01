import { type User, type InsertUser, type MoodEntry, type InsertMoodEntry, type Quest, type InsertQuest, type ChatMessage, type InsertChatMessage, users, moodEntries, quests, chatMessages } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import { format } from "date-fns";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProgress(userId: string, updates: { level?: number; xp?: number; streak?: number; resources?: any; lastCheckIn?: string }): Promise<User | undefined>;

  // Mood operations
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodHistory(userId: string, limit?: number): Promise<MoodEntry[]>;

  // Quest operations
  getDailyQuests(userId: string, date: string): Promise<Quest[]>;
  createQuest(quest: InsertQuest): Promise<Quest>;
  completeQuest(questId: number): Promise<Quest | undefined>;

  // Chat operations
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserProgress(userId: string, updates: { level?: number; xp?: number; streak?: number; resources?: any; lastCheckIn?: string }): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, userId)).returning();
    return result[0];
  }

  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const result = await db.insert(moodEntries).values(entry).returning();
    return result[0];
  }

  async getMoodHistory(userId: string, limit: number = 30): Promise<MoodEntry[]> {
    const result = await db.select().from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.createdAt))
      .limit(limit);
    return result;
  }

  async getDailyQuests(userId: string, date: string): Promise<Quest[]> {
    const result = await db.select().from(quests)
      .where(and(eq(quests.userId, userId), eq(quests.date, date)));
    return result;
  }

  async createQuest(quest: InsertQuest): Promise<Quest> {
    const result = await db.insert(quests).values(quest).returning();
    return result[0];
  }

  async completeQuest(questId: number): Promise<Quest | undefined> {
    const result = await db.update(quests).set({ completed: true }).where(eq(quests.id, questId)).returning();
    return result[0];
  }

  async getChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    const result = await db.select().from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(chatMessages.createdAt)
      .limit(limit);
    return result;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const result = await db.insert(chatMessages).values(message).returning();
    return result[0];
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private moodEntries: Map<number, MoodEntry>;
  private quests: Map<number, Quest>;
  private chatMessages: Map<number, ChatMessage>;
  private currentId: { [key: string]: number };

  constructor() {
    this.users = new Map();
    this.moodEntries = new Map();
    this.quests = new Map();
    this.chatMessages = new Map();
    this.currentId = { mood: 1, quest: 1, chat: 1, user: 1 };
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = "user-" + this.currentId.user++; // Simple ID generation
    const user: User = {
      ...insertUser,
      id,
      level: 1,
      xp: 0,
      streak: 0,
      lastCheckIn: null,
      resources: { sunlight: 50, water: 50, stone: 20, rain: 10, energy: 30 },
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserProgress(userId: string, updates: { level?: number; xp?: number; streak?: number; resources?: any; lastCheckIn?: string }): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updates };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const id = this.currentId.mood++;
    const newEntry: MoodEntry = { ...entry, id, createdAt: new Date() };
    this.moodEntries.set(id, newEntry);
    return newEntry;
  }

  async getMoodHistory(userId: string, limit: number = 30): Promise<MoodEntry[]> {
    return Array.from(this.moodEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getDailyQuests(userId: string, date: string): Promise<Quest[]> {
    return Array.from(this.quests.values())
      .filter(q => q.userId === userId && q.date === date);
  }

  async createQuest(quest: InsertQuest): Promise<Quest> {
    const id = this.currentId.quest++;
    const newQuest: Quest = { ...quest, id, createdAt: new Date() };
    this.quests.set(id, newQuest);
    return newQuest;
  }

  async completeQuest(questId: number): Promise<Quest | undefined> {
    const quest = this.quests.get(questId);
    if (!quest) return undefined;
    const updatedQuest = { ...quest, completed: true };
    this.quests.set(questId, updatedQuest);
    return updatedQuest;
  }

  async getChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentId.chat++;
    const newMessage: ChatMessage = { ...message, id, createdAt: new Date() };
    this.chatMessages.set(id, newMessage);
    return newMessage;
  }
}

export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : new MemStorage();

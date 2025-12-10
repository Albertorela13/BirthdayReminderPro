import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  birthdays,
  emailLogs,
  type User,
  type InsertUser,
  type Birthday,
  type InsertBirthday,
  type UpdateBirthday,
  type BirthdayTag,
  type EmailLog,
  type InsertEmailLog,
  type EmailStatus,
} from "@shared/schema";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSettings(userId: string, settings: {
    notificationEmail?: string;
    reminderDays?: string;
    reminderTime?: string;
  }): Promise<User | undefined>;

  // Birthday methods
  getBirthdaysByUserId(userId: string): Promise<Birthday[]>;
  getBirthday(id: string, userId: string): Promise<Birthday | undefined>;
  createBirthday(userId: string, birthday: InsertBirthday): Promise<Birthday>;
  updateBirthday(id: string, userId: string, birthday: UpdateBirthday): Promise<Birthday | undefined>;
  deleteBirthday(id: string, userId: string): Promise<boolean>;
  createManyBirthdays(userId: string, birthdaysData: InsertBirthday[]): Promise<Birthday[]>;

  // Email log methods
  createEmailLog(log: InsertEmailLog): Promise<EmailLog>;
  getEmailLogsByUserId(userId: string, limit?: number): Promise<EmailLog[]>;
  getAllEmailLogs(limit?: number): Promise<EmailLog[]>;
  updateEmailLogStatus(id: string, status: EmailStatus, errorMessage?: string): Promise<EmailLog | undefined>;
  
  // Admin methods
  getAllUsers(): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.id, id));
      return result?.[0];
    } catch (error) {
      console.error("getUser error:", error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const results = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
      if (!results || results.length === 0) {
        return undefined;
      }
      return results[0];
    } catch (error: any) {
      // Handle Neon driver null result bug
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return undefined;
      }
      throw error;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const emailLower = insertUser.email.toLowerCase();
    
    try {
      const result = await db
        .insert(users)
        .values({
          email: emailLower,
          password: hashedPassword,
        })
        .returning();
      
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      // Handle Neon driver null result bug - user was likely created
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    
    // If returning() failed due to Neon driver bug, fetch the created user
    const created = await this.getUserByEmail(emailLower);
    if (!created) {
      throw new Error("Failed to create user");
    }
    return created;
  }

  async updateUserSettings(userId: string, settings: {
    notificationEmail?: string;
    reminderDays?: string;
    reminderTime?: string;
  }): Promise<User | undefined> {
    try {
      const result = await db
        .update(users)
        .set(settings)
        .where(eq(users.id, userId))
        .returning();
      
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    
    // Fallback: re-fetch the user
    return this.getUser(userId);
  }

  async getBirthdaysByUserId(userId: string): Promise<Birthday[]> {
    try {
      const results = await db.select().from(birthdays).where(eq(birthdays.userId, userId));
      return results || [];
    } catch (error: any) {
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return [];
      }
      throw error;
    }
  }

  async getBirthday(id: string, userId: string): Promise<Birthday | undefined> {
    try {
      const result = await db.select().from(birthdays).where(eq(birthdays.id, id));
      const birthday = result?.[0];
      if (birthday && birthday.userId === userId) {
        return birthday;
      }
      return undefined;
    } catch (error: any) {
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return undefined;
      }
      throw error;
    }
  }

  async createBirthday(userId: string, birthday: InsertBirthday): Promise<Birthday> {
    const tag = (birthday.tag || "other") as BirthdayTag;
    
    try {
      const result = await db
        .insert(birthdays)
        .values({
          userId,
          name: birthday.name,
          birthDate: birthday.birthDate,
          tag,
        })
        .returning();
      
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      console.log("createBirthday insert error (may be Neon driver bug):", error?.message);
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
      // Neon driver bug - insert likely succeeded, fall through to fetch
    }
    
    // Fallback: query the most recently created birthday for this user/name
    // Wait a moment for the insert to propagate
    await new Promise(resolve => setTimeout(resolve, 100));
    const allBirthdays = await this.getBirthdaysByUserId(userId);
    console.log("Fallback: found birthdays for user:", allBirthdays.length, "looking for:", birthday.name);
    // Compare name only, birthDate comparison might fail due to date format differences
    const created = allBirthdays.find(b => b.name === birthday.name);
    if (!created) {
      throw new Error("Failed to create birthday - fallback lookup failed");
    }
    return created;
  }

  async updateBirthday(id: string, userId: string, birthday: UpdateBirthday): Promise<Birthday | undefined> {
    const existing = await this.getBirthday(id, userId);
    if (!existing) return undefined;

    const updateData: Partial<typeof birthdays.$inferInsert> = {};
    if (birthday.name !== undefined) updateData.name = birthday.name;
    if (birthday.birthDate !== undefined) updateData.birthDate = birthday.birthDate;
    if (birthday.tag !== undefined) updateData.tag = birthday.tag as BirthdayTag;

    try {
      const result = await db
        .update(birthdays)
        .set(updateData)
        .where(eq(birthdays.id, id))
        .returning();
      
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    
    // Fallback: re-fetch the birthday
    return this.getBirthday(id, userId);
  }

  async deleteBirthday(id: string, userId: string): Promise<boolean> {
    const existing = await this.getBirthday(id, userId);
    if (!existing) return false;

    await db.delete(birthdays).where(eq(birthdays.id, id));
    return true;
  }

  async createManyBirthdays(userId: string, birthdaysData: InsertBirthday[]): Promise<Birthday[]> {
    if (birthdaysData.length === 0) return [];
    
    // Get existing birthdays before insert to track what's new
    const existingBirthdays = await this.getBirthdaysByUserId(userId);
    const existingIds = new Set(existingBirthdays.map(b => b.id));
    
    const values = birthdaysData.map((b) => ({
      userId,
      name: b.name,
      birthDate: b.birthDate,
      tag: (b.tag || "other") as BirthdayTag,
    }));

    try {
      const result = await db.insert(birthdays).values(values).returning();
      if (result && result.length > 0) {
        return result;
      }
    } catch (error: any) {
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    
    // Fallback: re-fetch and filter to only newly created birthdays
    const allBirthdays = await this.getBirthdaysByUserId(userId);
    const newBirthdays = allBirthdays.filter(b => !existingIds.has(b.id));
    return newBirthdays;
  }

  // Email log methods
  async createEmailLog(log: InsertEmailLog): Promise<EmailLog> {
    try {
      const status: EmailStatus = (log.status as EmailStatus) || "pending";
      const result = await db.insert(emailLogs).values({
        userId: log.userId,
        recipientEmail: log.recipientEmail,
        subject: log.subject,
        status,
        messageId: log.messageId || null,
        errorMessage: log.errorMessage || null,
        birthdayIds: log.birthdayIds || null,
      }).returning();
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    
    // Fallback: fetch the most recent log for this user
    const logs = await this.getEmailLogsByUserId(log.userId, 1);
    if (logs.length > 0) {
      return logs[0];
    }
    throw new Error("Failed to create email log");
  }

  async getEmailLogsByUserId(userId: string, limit: number = 50): Promise<EmailLog[]> {
    try {
      const results = await db
        .select()
        .from(emailLogs)
        .where(eq(emailLogs.userId, userId))
        .orderBy(desc(emailLogs.sentAt))
        .limit(limit);
      return results || [];
    } catch (error: any) {
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return [];
      }
      throw error;
    }
  }

  async getAllEmailLogs(limit: number = 100): Promise<EmailLog[]> {
    try {
      const results = await db
        .select()
        .from(emailLogs)
        .orderBy(desc(emailLogs.sentAt))
        .limit(limit);
      return results || [];
    } catch (error: any) {
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return [];
      }
      throw error;
    }
  }

  async updateEmailLogStatus(id: string, status: EmailStatus, errorMessage?: string): Promise<EmailLog | undefined> {
    try {
      const updateData: { status: EmailStatus; errorMessage?: string } = { status };
      if (errorMessage) {
        updateData.errorMessage = errorMessage;
      }
      
      const result = await db
        .update(emailLogs)
        .set(updateData)
        .where(eq(emailLogs.id, id))
        .returning();
      
      if (result && result.length > 0) {
        return result[0];
      }
    } catch (error: any) {
      if (!error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        throw error;
      }
    }
    return undefined;
  }

  // Admin methods
  async getAllUsers(): Promise<User[]> {
    try {
      const results = await db.select().from(users).orderBy(desc(users.createdAt));
      return results || [];
    } catch (error: any) {
      if (error?.message?.includes("Cannot read properties of null (reading 'map')")) {
        return [];
      }
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();

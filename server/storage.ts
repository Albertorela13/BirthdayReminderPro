import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  birthdays,
  type User,
  type InsertUser,
  type Birthday,
  type InsertBirthday,
  type UpdateBirthday,
  type BirthdayTag,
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
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        email: insertUser.email.toLowerCase(),
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async updateUserSettings(userId: string, settings: {
    notificationEmail?: string;
    reminderDays?: string;
    reminderTime?: string;
  }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(settings)
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getBirthdaysByUserId(userId: string): Promise<Birthday[]> {
    return db.select().from(birthdays).where(eq(birthdays.userId, userId));
  }

  async getBirthday(id: string, userId: string): Promise<Birthday | undefined> {
    const [birthday] = await db
      .select()
      .from(birthdays)
      .where(eq(birthdays.id, id));
    if (birthday && birthday.userId === userId) {
      return birthday;
    }
    return undefined;
  }

  async createBirthday(userId: string, birthday: InsertBirthday): Promise<Birthday> {
    const tag = (birthday.tag || "other") as BirthdayTag;
    const [created] = await db
      .insert(birthdays)
      .values({
        userId,
        name: birthday.name,
        birthDate: birthday.birthDate,
        tag,
      })
      .returning();
    return created;
  }

  async updateBirthday(id: string, userId: string, birthday: UpdateBirthday): Promise<Birthday | undefined> {
    const existing = await this.getBirthday(id, userId);
    if (!existing) return undefined;

    const updateData: Partial<typeof birthdays.$inferInsert> = {};
    if (birthday.name !== undefined) updateData.name = birthday.name;
    if (birthday.birthDate !== undefined) updateData.birthDate = birthday.birthDate;
    if (birthday.tag !== undefined) updateData.tag = birthday.tag as BirthdayTag;

    const [updated] = await db
      .update(birthdays)
      .set(updateData)
      .where(eq(birthdays.id, id))
      .returning();
    return updated;
  }

  async deleteBirthday(id: string, userId: string): Promise<boolean> {
    const existing = await this.getBirthday(id, userId);
    if (!existing) return false;

    await db.delete(birthdays).where(eq(birthdays.id, id));
    return true;
  }

  async createManyBirthdays(userId: string, birthdaysData: InsertBirthday[]): Promise<Birthday[]> {
    if (birthdaysData.length === 0) return [];
    
    const values = birthdaysData.map((b) => ({
      userId,
      name: b.name,
      birthDate: b.birthDate,
      tag: (b.tag || "other") as BirthdayTag,
    }));

    return db.insert(birthdays).values(values).returning();
  }
}

export const storage = new DatabaseStorage();

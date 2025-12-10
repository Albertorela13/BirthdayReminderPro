import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  notificationEmail: text("notification_email"),
  reminderDays: text("reminder_days").default("1,7"),
  reminderTime: text("reminder_time").default("09:00"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type BirthdayTag = "family" | "friends" | "work" | "other";

export const birthdays = pgTable("birthdays", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  birthDate: date("birth_date").notNull(),
  tag: text("tag").$type<BirthdayTag>().notNull().default("other"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBirthdaySchema = createInsertSchema(birthdays).pick({
  name: true,
  birthDate: true,
  tag: true,
});

export const updateBirthdaySchema = insertBirthdaySchema.partial();

export type InsertBirthday = z.infer<typeof insertBirthdaySchema>;
export type UpdateBirthday = z.infer<typeof updateBirthdaySchema>;
export type Birthday = typeof birthdays.$inferSelect;

export type EmailStatus = "pending" | "sent" | "failed" | "delivered" | "bounced";

export const emailLogs = pgTable("email_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientEmail: text("recipient_email").notNull(),
  subject: text("subject").notNull(),
  status: text("status").$type<EmailStatus>().notNull().default("pending"),
  messageId: text("message_id"),
  errorMessage: text("error_message"),
  birthdayIds: text("birthday_ids"),
  sentAt: timestamp("sent_at").defaultNow(),
});

export const insertEmailLogSchema = createInsertSchema(emailLogs).pick({
  userId: true,
  recipientEmail: true,
  subject: true,
  status: true,
  messageId: true,
  errorMessage: true,
  birthdayIds: true,
});

export type InsertEmailLog = z.infer<typeof insertEmailLogSchema>;
export type EmailLog = typeof emailLogs.$inferSelect;

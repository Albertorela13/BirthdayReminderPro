import { storage } from "../storage";
import { emailService, type BirthdayReminderData } from "./emailService";
import type { Birthday, User } from "@shared/schema";

export interface ReminderResult {
  userId: string;
  userEmail: string;
  birthdaysCount: number;
  emailSent: boolean;
  previewUrl?: string;
  error?: string;
}

function getDaysUntilBirthday(birthDate: Date | string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const bday = new Date(birthDate);
  const thisYearBirthday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
  
  if (thisYearBirthday < today) {
    thisYearBirthday.setFullYear(today.getFullYear() + 1);
  }
  
  const diffTime = thisYearBirthday.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

function getUpcomingBirthdays(birthdays: Birthday[], reminderDays: number[]): Array<Birthday & { daysUntil: number }> {
  return birthdays
    .map(b => ({
      ...b,
      daysUntil: getDaysUntilBirthday(b.birthDate),
    }))
    .filter(b => reminderDays.includes(b.daysUntil))
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export async function findUsersWithUpcomingBirthdays(): Promise<Array<{
  user: User;
  birthdays: Array<Birthday & { daysUntil: number }>;
}>> {
  const users = await storage.getAllUsers();
  const results: Array<{ user: User; birthdays: Array<Birthday & { daysUntil: number }> }> = [];

  for (const user of users) {
    const notificationEmail = user.notificationEmail || user.email;
    if (!notificationEmail) continue;

    const reminderDaysStr = user.reminderDays || "1,7";
    const reminderDays = reminderDaysStr.split(",").map(d => parseInt(d.trim())).filter(d => !isNaN(d));
    
    const birthdays = await storage.getBirthdaysByUserId(user.id);
    const upcoming = getUpcomingBirthdays(birthdays, reminderDays);
    
    if (upcoming.length > 0) {
      results.push({ user, birthdays: upcoming });
    }
  }

  return results;
}

export async function sendReminderForUser(
  user: User, 
  birthdays: Array<Birthday & { daysUntil: number }>,
  language: "es" | "en" = "es"
): Promise<ReminderResult> {
  const notificationEmail = user.notificationEmail || user.email;
  
  const reminderData: BirthdayReminderData = {
    recipientEmail: notificationEmail,
    birthdays: birthdays.map(b => ({
      name: b.name,
      birthDate: new Date(b.birthDate),
      tag: b.tag,
      daysUntil: b.daysUntil,
    })),
    language,
  };

  const emailResult = await emailService.sendBirthdayReminder(reminderData);

  const isSpanish = language === "es";
  const subject = isSpanish 
    ? `🎂 Recordatorio: ${birthdays.length} cumpleaños próximo${birthdays.length > 1 ? 's' : ''}`
    : `🎂 Reminder: ${birthdays.length} upcoming birthday${birthdays.length > 1 ? 's' : ''}`;

  await storage.createEmailLog({
    userId: user.id,
    recipientEmail: notificationEmail,
    subject,
    status: emailResult.success ? "sent" : "failed",
    messageId: emailResult.messageId || null,
    errorMessage: emailResult.error || null,
    birthdayIds: birthdays.map(b => b.id).join(","),
  });

  return {
    userId: user.id,
    userEmail: notificationEmail,
    birthdaysCount: birthdays.length,
    emailSent: emailResult.success,
    previewUrl: emailResult.previewUrl,
    error: emailResult.error,
  };
}

export async function processAllReminders(language: "es" | "en" = "es"): Promise<ReminderResult[]> {
  const usersWithBirthdays = await findUsersWithUpcomingBirthdays();
  const results: ReminderResult[] = [];

  for (const { user, birthdays } of usersWithBirthdays) {
    const result = await sendReminderForUser(user, birthdays, language);
    results.push(result);
  }

  return results;
}

export async function sendTestReminder(userId: string, language: "es" | "en" = "es"): Promise<ReminderResult & { birthdays?: Array<{ name: string; daysUntil: number }> }> {
  const user = await storage.getUser(userId);
  if (!user) {
    return {
      userId,
      userEmail: "",
      birthdaysCount: 0,
      emailSent: false,
      error: "User not found",
    };
  }

  const allBirthdays = await storage.getBirthdaysByUserId(userId);
  
  if (allBirthdays.length === 0) {
    return {
      userId,
      userEmail: user.notificationEmail || user.email,
      birthdaysCount: 0,
      emailSent: false,
      error: "No birthdays found for this user",
    };
  }

  const birthdaysWithDays = allBirthdays.map(b => ({
    ...b,
    daysUntil: getDaysUntilBirthday(b.birthDate),
  })).sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5);

  const result = await sendReminderForUser(user, birthdaysWithDays, language);
  
  return {
    ...result,
    birthdays: birthdaysWithDays.map(b => ({ name: b.name, daysUntil: b.daysUntil })),
  };
}

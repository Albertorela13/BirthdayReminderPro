import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertUserSchema, insertBirthdaySchema, updateBirthdaySchema, type User } from "@shared/schema";
import { z } from "zod";
import MemoryStore from "memorystore";
import { sendTestReminder, processAllReminders, findUsersWithUpcomingBirthdays } from "./lib/reminderService";
import { emailService } from "./lib/emailService";

const SessionStore = MemoryStore(session);

declare module "express-session" {
  interface SessionData {
    passport: { user: string };
  }
}

// Auth middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

// Admin middleware
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = req.user as User;
  if (!user.isAdmin) {
    return res.status(403).json({ message: "Forbidden - Admin access required" });
  }
  return next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session setup
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "birthday-reminder-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000 * 7, // 7 days
      },
      store: new SessionStore({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
    })
  );

  // Passport setup
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user) {
            return done(null, false, { message: "Invalid email or password" });
          }
          const isValid = await bcrypt.compare(password, user.password);
          if (!isValid) {
            return done(null, false, { message: "Invalid email or password" });
          }
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user: Express.User, done) => {
    done(null, (user as User).id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user || null);
    } catch (err) {
      done(err);
    }
  });

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.flatten() });
      }

      const existing = await storage.getUserByEmail(parsed.data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const user = await storage.createUser(parsed.data);
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error("Session login timed out"));
        }, 5000);
        req.login(user, (err) => {
          clearTimeout(timeout);
          if (err) {
            reject(err);
          } else {
            const { password, ...safeUser } = user;
            res.status(201).json(safeUser);
            resolve();
          }
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: Error | null, user: User | false, info: { message: string } | undefined) => {
      if (err) {
        return res.status(500).json({ message: "Login failed" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      req.login(user, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ message: "Login failed" });
        }
        const { password, ...safeUser } = user;
        return res.json(safeUser);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated() && req.user) {
      const { password, ...safeUser } = req.user as User;
      return res.json(safeUser);
    }
    res.status(401).json({ message: "Not authenticated" });
  });

  // Birthday CRUD routes
  app.get("/api/birthdays", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const birthdaysList = await storage.getBirthdaysByUserId(user.id);
      res.json(birthdaysList);
    } catch (error) {
      console.error("Error fetching birthdays:", error);
      res.status(500).json({ message: "Failed to fetch birthdays" });
    }
  });

  app.post("/api/birthdays", requireAuth, async (req, res) => {
    try {
      const parsed = insertBirthdaySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.flatten() });
      }

      const user = req.user as User;
      const birthday = await storage.createBirthday(user.id, parsed.data);
      res.status(201).json(birthday);
    } catch (error) {
      console.error("Error creating birthday:", error);
      res.status(500).json({ message: "Failed to create birthday" });
    }
  });

  app.patch("/api/birthdays/:id", requireAuth, async (req, res) => {
    try {
      const parsed = updateBirthdaySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.flatten() });
      }

      const user = req.user as User;
      const birthday = await storage.updateBirthday(req.params.id, user.id, parsed.data);
      if (!birthday) {
        return res.status(404).json({ message: "Birthday not found" });
      }
      res.json(birthday);
    } catch (error) {
      console.error("Error updating birthday:", error);
      res.status(500).json({ message: "Failed to update birthday" });
    }
  });

  app.delete("/api/birthdays/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const deleted = await storage.deleteBirthday(req.params.id, user.id);
      if (!deleted) {
        return res.status(404).json({ message: "Birthday not found" });
      }
      res.json({ message: "Birthday deleted successfully" });
    } catch (error) {
      console.error("Error deleting birthday:", error);
      res.status(500).json({ message: "Failed to delete birthday" });
    }
  });

  // Bulk import for Excel
  app.post("/api/birthdays/import", requireAuth, async (req, res) => {
    try {
      const birthdaysSchema = z.array(insertBirthdaySchema);
      const parsed = birthdaysSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.flatten() });
      }

      const user = req.user as User;
      const created = await storage.createManyBirthdays(user.id, parsed.data);
      res.status(201).json({ count: created.length, birthdays: created });
    } catch (error) {
      console.error("Error importing birthdays:", error);
      res.status(500).json({ message: "Failed to import birthdays" });
    }
  });

  // User settings routes
  app.get("/api/settings", requireAuth, async (req, res) => {
    const user = req.user as User;
    res.json({
      notificationEmail: user.notificationEmail || user.email,
      reminderDays: user.reminderDays || "1,7",
      reminderTime: user.reminderTime || "09:00",
    });
  });

  app.patch("/api/settings", requireAuth, async (req, res) => {
    try {
      const settingsSchema = z.object({
        notificationEmail: z.string().email().optional(),
        reminderDays: z.string().optional(),
        reminderTime: z.string().optional(),
      });
      
      const parsed = settingsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.flatten() });
      }

      const user = req.user as User;
      const updated = await storage.updateUserSettings(user.id, parsed.data);
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        notificationEmail: updated.notificationEmail || updated.email,
        reminderDays: updated.reminderDays || "1,7",
        reminderTime: updated.reminderTime || "09:00",
      });
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // Debug/Test endpoint - Send test reminder for logged in user
  app.post("/api/debug/send-reminder", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const language = (req.body.language as "es" | "en") || "es";
      
      const result = await sendTestReminder(user.id, language);
      
      res.json({
        success: result.emailSent,
        message: result.emailSent 
          ? (language === "es" ? "Email de prueba enviado" : "Test email sent")
          : (language === "es" ? "Error al enviar email" : "Failed to send email"),
        previewUrl: result.previewUrl,
        birthdaysIncluded: result.birthdays,
        error: result.error,
        etherealMode: emailService.isUsingEthereal(),
        etherealCredentials: emailService.isUsingEthereal() ? emailService.getEtherealCredentials() : undefined,
      });
    } catch (error: any) {
      console.error("Debug send-reminder error:", error);
      res.status(500).json({ message: "Failed to send test reminder", error: error.message });
    }
  });

  // Admin routes - View all users and email logs (requires admin)
  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithStats = await Promise.all(users.map(async (user) => {
        const birthdays = await storage.getBirthdaysByUserId(user.id);
        const emailLogs = await storage.getEmailLogsByUserId(user.id, 10);
        const { password, ...safeUser } = user;
        return {
          ...safeUser,
          birthdaysCount: birthdays.length,
          recentEmails: emailLogs.length,
          lastEmailStatus: emailLogs[0]?.status || null,
          lastEmailSent: emailLogs[0]?.sentAt || null,
        };
      }));
      res.json(usersWithStats);
    } catch (error) {
      console.error("Admin users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/email-logs", requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getAllEmailLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error("Admin email-logs error:", error);
      res.status(500).json({ message: "Failed to fetch email logs" });
    }
  });

  app.get("/api/admin/upcoming-reminders", requireAdmin, async (req, res) => {
    try {
      const usersWithBirthdays = await findUsersWithUpcomingBirthdays();
      const summary = usersWithBirthdays.map(({ user, birthdays }) => ({
        userId: user.id,
        userEmail: user.notificationEmail || user.email,
        reminderDays: user.reminderDays,
        reminderTime: user.reminderTime,
        upcomingBirthdays: birthdays.map(b => ({
          name: b.name,
          tag: b.tag,
          daysUntil: b.daysUntil,
        })),
      }));
      res.json(summary);
    } catch (error) {
      console.error("Admin upcoming-reminders error:", error);
      res.status(500).json({ message: "Failed to fetch upcoming reminders" });
    }
  });

  // Cron endpoint - Process all reminders (to be called by external cron service)
  app.post("/api/cron/process-reminders", async (req, res) => {
    try {
      const cronSecret = req.headers["x-cron-secret"];
      const expectedSecret = process.env.CRON_SECRET;
      
      if (expectedSecret && cronSecret !== expectedSecret) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const language = (req.body.language as "es" | "en") || "es";
      const results = await processAllReminders(language);
      
      const summary = {
        processedAt: new Date().toISOString(),
        totalUsers: results.length,
        emailsSent: results.filter(r => r.emailSent).length,
        emailsFailed: results.filter(r => !r.emailSent).length,
        details: results,
      };

      console.log("[Cron] Process reminders complete:", summary.totalUsers, "users,", summary.emailsSent, "sent");
      res.json(summary);
    } catch (error: any) {
      console.error("Cron process-reminders error:", error);
      res.status(500).json({ message: "Failed to process reminders", error: error.message });
    }
  });

  // Email service status
  app.get("/api/email/status", requireAuth, async (req, res) => {
    res.json({
      mode: emailService.isUsingEthereal() ? "test" : "production",
      ethereal: emailService.isUsingEthereal() ? emailService.getEtherealCredentials() : null,
      message: emailService.isUsingEthereal() 
        ? "Using Ethereal for testing. Emails are captured but not delivered."
        : "Using production SMTP. Emails will be delivered.",
    });
  });

  return httpServer;
}

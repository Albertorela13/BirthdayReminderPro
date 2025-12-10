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
      req.login(user, (err) => {
        if (err) {
          console.error("Login after registration error:", err);
          return res.status(500).json({ message: "Login failed after registration" });
        }
        const { password, ...safeUser } = user;
        return res.status(201).json(safeUser);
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

  return httpServer;
}

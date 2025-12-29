# Developer Guide

This guide provides comprehensive technical documentation for developers working on the Birthday Reminder application.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Getting Started](#getting-started)
3. [Project Structure](#project-structure)
4. [Technology Stack](#technology-stack)
5. [Database Schema](#database-schema)
6. [Authentication System](#authentication-system)
7. [Frontend Architecture](#frontend-architecture)
8. [Backend Architecture](#backend-architecture)
9. [Adding New Features](#adding-new-features)
10. [Environment Variables](#environment-variables)
11. [Testing & Debugging](#testing--debugging)
12. [Known Issues](#known-issues)

---

## Project Overview

The Birthday Reminder is a full-stack web application that helps users track and manage birthdays with email notification capabilities. It features:

- User authentication with session-based login
- Birthday CRUD operations with categorization (family, friends, work, other)
- Excel/CSV import for bulk uploads
- Email reminders with configurable timing
- Multi-language support (Spanish/English)
- Admin panel for user management
- Dark mode UI inspired by Linear and Notion

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database (Neon serverless recommended)
- SMTP credentials for email notifications (optional - uses Ethereal for testing)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (see [Environment Variables](#environment-variables))
4. Push the database schema:
   ```bash
   npm run db:push
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

---

## Project Structure

```
├── client/                  # Frontend React application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/          # shadcn/ui base components
│   │   │   └── *.tsx        # Feature-specific components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and configurations
│   │   ├── pages/           # Route page components
│   │   ├── App.tsx          # Main app with routing
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles & theme
│   └── index.html           # HTML template
├── server/                  # Backend Express application
│   ├── lib/                 # Backend services
│   │   ├── emailService.ts  # Email sending logic
│   │   └── reminderService.ts # Birthday reminder logic
│   ├── db.ts                # Database connection
│   ├── index.ts             # Server entry point
│   ├── routes.ts            # API route definitions
│   ├── storage.ts           # Database operations
│   └── vite.ts              # Vite middleware for dev
├── shared/                  # Shared code between client/server
│   └── schema.ts            # Database schema & types
├── design_guidelines.md     # UI/UX design specifications
├── drizzle.config.ts        # Drizzle ORM configuration
└── package.json             # Dependencies & scripts
```

---

## Technology Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool & dev server |
| Wouter | Client-side routing |
| TanStack Query | Server state management |
| shadcn/ui | Component library |
| Tailwind CSS | Styling |
| React Hook Form | Form handling |
| Zod | Schema validation |

### Backend

| Technology | Purpose |
|------------|---------|
| Express.js | Web framework |
| TypeScript | Type safety |
| Passport.js | Authentication |
| bcryptjs | Password hashing |
| express-session | Session management |
| Nodemailer | Email sending |

### Database

| Technology | Purpose |
|------------|---------|
| PostgreSQL | Database |
| Neon | Serverless PostgreSQL |
| Drizzle ORM | Query builder & migrations |
| drizzle-zod | Schema validation integration |

---

## Database Schema

### Users Table

```typescript
users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),           // bcrypt hashed
  notificationEmail: text("notification_email"),   // Optional different email for notifications
  reminderDays: text("reminder_days").default("1,7"), // Days before birthday to remind
  reminderTime: text("reminder_time").default("09:00"), // Time to send reminders
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
```

### Birthdays Table

```typescript
birthdays = pgTable("birthdays", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  birthDate: date("birth_date").notNull(),
  tag: text("tag").$type<BirthdayTag>().notNull().default("other"), // "family" | "friends" | "work" | "other"
  createdAt: timestamp("created_at").defaultNow(),
});
```

### Email Logs Table

```typescript
emailLogs = pgTable("email_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientEmail: text("recipient_email").notNull(),
  subject: text("subject").notNull(),
  status: text("status").$type<EmailStatus>().notNull().default("pending"), // "pending" | "sent" | "failed" | "delivered" | "bounced"
  messageId: text("message_id"),
  errorMessage: text("error_message"),
  birthdayIds: text("birthday_ids"),      // Comma-separated IDs of birthdays included
  sentAt: timestamp("sent_at").defaultNow(),
});
```

### Type Definitions

```typescript
type BirthdayTag = "family" | "friends" | "work" | "other";
type EmailStatus = "pending" | "sent" | "failed" | "delivered" | "bounced";
```

---

## Authentication System

### Overview

The application uses session-based authentication with Passport.js LocalStrategy.

### Authentication Flow

1. **Registration** (`POST /api/auth/register`)
   - Validates email and password with Zod
   - Checks for existing email
   - Hashes password with bcrypt (10 rounds)
   - Creates user and auto-logs in
   - Returns user data (without password)

2. **Login** (`POST /api/auth/login`)
   - Validates credentials against database
   - Compares password hash with bcrypt
   - Creates session cookie (7-day expiry)
   - Returns user data (without password)

3. **Session Check** (`GET /api/auth/me`)
   - Returns current user if authenticated
   - Returns 401 if not authenticated

4. **Logout** (`POST /api/auth/logout`)
   - Destroys session
   - Clears session cookie

### Middleware

```typescript
// Requires authentication
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

// Requires admin privileges
function requireAdmin(req, res, next) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
  if (!req.user.isAdmin) return res.status(403).json({ message: "Forbidden" });
  return next();
}
```

### Making a User Admin

```sql
UPDATE users SET is_admin = true WHERE email = 'user@example.com';
```

---

## Frontend Architecture

### Routing

Routes are defined in `client/src/App.tsx` using Wouter:

```typescript
<Switch>
  <Route path="/" component={Dashboard} />
  <Route path="/add" component={AddBirthdayPage} />
  <Route path="/email-settings" component={EmailSettingsPage} />
  <Route path="/admin" component={AdminPage} />
  <Route component={Auth} />  // Catch-all for unauthenticated users
</Switch>
```

### Custom Hooks

| Hook | Location | Purpose |
|------|----------|---------|
| `useAuth` | `hooks/useAuth.ts` | Authentication state & mutations |
| `useBirthdays` | `hooks/useBirthdays.ts` | Birthday CRUD operations |
| `useSettings` | `hooks/useSettings.ts` | User settings management |
| `useToast` | `hooks/use-toast.ts` | Toast notifications |
| `useMobile` | `hooks/use-mobile.tsx` | Responsive breakpoint detection |

### State Management

**Server State** (TanStack Query):
```typescript
// Fetching data
const { data, isLoading } = useQuery({
  queryKey: ["/api/birthdays"],
});

// Mutations
const mutation = useMutation({
  mutationFn: async (data) => {
    const res = await apiRequest("POST", "/api/birthdays", data);
    return res.json();
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/birthdays"] });
  },
});
```

### Internationalization

Language context in `lib/i18n.tsx`:

```typescript
const { t, language, setLanguage } = useLanguage();

// Usage
<h1>{t.birthdays.title}</h1>
<button onClick={() => setLanguage("en")}>English</button>
```

Supported languages:
- `es` - Spanish (default)
- `en` - English

---

## Backend Architecture

### Storage Interface

All database operations go through the `IStorage` interface in `server/storage.ts`:

```typescript
interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSettings(userId: string, settings: {...}): Promise<User | undefined>;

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
```

### API Routes

All routes are prefixed with `/api`. See [API_REFERENCE.md](./API_REFERENCE.md) for complete documentation.

### Email Service

Located in `server/lib/emailService.ts`:

- **Development**: Uses Ethereal (captures emails without delivering)
- **Production**: Configurable SMTP via environment variables

```typescript
// Configuration priority:
// 1. SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
// 2. Fallback to Ethereal test account
```

### Reminder Service

Located in `server/lib/reminderService.ts`:

- Evaluates upcoming birthdays based on user preferences
- `findUsersWithUpcomingBirthdays()` - Finds users with birthdays matching their reminder settings
- `processAllReminders(language)` - Sends reminder emails to all eligible users
- `sendTestReminder(userId, language)` - Sends a test reminder to a specific user

---

## Adding New Features

### Adding a New API Endpoint

1. **Update schema** (if needed) in `shared/schema.ts`:
   ```typescript
   export const newTable = pgTable("new_table", {
     id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
     // ... fields
   });
   ```

2. **Update storage interface** in `server/storage.ts`:
   ```typescript
   interface IStorage {
     // Add new method
     getNewItems(): Promise<NewItem[]>;
   }

   class DatabaseStorage implements IStorage {
     async getNewItems(): Promise<NewItem[]> {
       return db.select().from(newTable);
     }
   }
   ```

3. **Add route** in `server/routes.ts`:
   ```typescript
   app.get("/api/new-items", requireAuth, async (req, res) => {
     const items = await storage.getNewItems();
     res.json(items);
   });
   ```

4. **Push schema changes**:
   ```bash
   npm run db:push
   ```

### Adding a New Frontend Page

1. **Create page component** in `client/src/pages/NewPage.tsx`

2. **Add route** in `client/src/App.tsx`:
   ```typescript
   <Route path="/new-page" component={NewPage} />
   ```

3. **Add navigation** (if needed) in `Header.tsx` or sidebar

### Adding a New Component

1. For **UI primitives**, use existing shadcn/ui components in `components/ui/`

2. For **feature components**, create in `components/` with naming: `FeatureName.tsx`

3. Follow existing patterns:
   - Use `data-testid` attributes for testability
   - Use TanStack Query for data fetching
   - Use `useForm` with Zod for forms

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | PostgreSQL connection string |
| `SESSION_SECRET` | No | `birthday-reminder-secret-key` | Session encryption key |
| `NODE_ENV` | No | `development` | Environment mode |
| `SMTP_HOST` | No | - | SMTP server host |
| `SMTP_PORT` | No | - | SMTP server port |
| `SMTP_USER` | No | - | SMTP username |
| `SMTP_PASS` | No | - | SMTP password |
| `CRON_SECRET` | No | - | Secret for cron endpoint authentication |

---

## Testing & Debugging

### Debug Endpoints

- `POST /api/debug/send-reminder` - Send test reminder email (requires auth)
  - Returns Ethereal preview URL in development
  
- `GET /api/email/status` - Check email service mode (test vs production)

### Checking Email in Development

When using Ethereal (default in development):

1. Send a test reminder
2. Check the response for `previewUrl`
3. Open the URL to view the captured email

### Logging

The server logs all requests with timestamps. Check console for:
- Request method and path
- Error stack traces
- Database operation failures

---

## Known Issues

### Neon HTTP Driver Bug

The Neon serverless HTTP driver has a known issue where empty query results cause:

```
TypeError: Cannot read properties of null (reading 'map')
```

**Workaround**: All storage methods wrap queries in try-catch and handle this specific error by falling back to re-fetching data.

### Session Storage

Currently using MemoryStore for sessions. For production deployments with multiple instances, consider using `connect-pg-simple` for PostgreSQL-backed sessions.

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build for production |
| `npm run start` | Run production build |
| `npm run db:push` | Push schema changes to database |

---

## Additional Resources

- [API Reference](./API_REFERENCE.md) - Complete API documentation
- [Product Guide](./PRODUCT_GUIDE.md) - Feature overview for product managers
- [Design Guidelines](../design_guidelines.md) - UI/UX specifications

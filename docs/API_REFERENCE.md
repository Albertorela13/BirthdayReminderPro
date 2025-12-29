# API Reference

Complete documentation for all API endpoints in the Birthday Reminder application.

## Base URL

All endpoints are prefixed with `/api`.

**Development:** `http://localhost:5000/api`  
**Production:** `https://your-domain.com/api`

---

## Authentication

### Overview

The API uses session-based authentication. After successful login, a session cookie is set that must be included in subsequent requests.

### Session Cookie

- **Name:** `connect.sid`
- **Duration:** 7 days
- **Secure:** Only in production (HTTPS required)

---

## Endpoints

### Authentication Routes

#### Register User

Creates a new user account and automatically logs them in.

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Success Response (201):**
```json
{
  "id": "uuid-string",
  "email": "user@example.com",
  "notificationEmail": null,
  "reminderDays": "1,7",
  "reminderTime": "09:00",
  "isAdmin": false,
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input or email already registered
- `500 Internal Server Error` - Registration failed

---

#### Login

Authenticates a user and creates a session.

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Success Response (200):**
```json
{
  "id": "uuid-string",
  "email": "user@example.com",
  "notificationEmail": "notifications@example.com",
  "reminderDays": "1,7",
  "reminderTime": "09:00",
  "isAdmin": false,
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid credentials
- `500 Internal Server Error` - Login failed

---

#### Logout

Destroys the current session.

```http
POST /api/auth/logout
```

**Request:** No body required

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

**Error Responses:**
- `500 Internal Server Error` - Logout failed

---

#### Get Current User

Returns the currently authenticated user.

```http
GET /api/auth/me
```

**Request:** No body required (session cookie)

**Success Response (200):**
```json
{
  "id": "uuid-string",
  "email": "user@example.com",
  "notificationEmail": null,
  "reminderDays": "1,7",
  "reminderTime": "09:00",
  "isAdmin": false,
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated

---

### Birthday Routes

All birthday routes require authentication.

#### Get All Birthdays

Returns all birthdays for the authenticated user.

```http
GET /api/birthdays
```

**Success Response (200):**
```json
[
  {
    "id": "uuid-string",
    "userId": "user-uuid",
    "name": "John Doe",
    "birthDate": "1990-06-15",
    "tag": "family",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "id": "uuid-string-2",
    "userId": "user-uuid",
    "name": "Jane Smith",
    "birthDate": "1985-12-25",
    "tag": "friends",
    "createdAt": "2024-01-16T14:20:00.000Z"
  }
]
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Failed to fetch birthdays

---

#### Create Birthday

Adds a new birthday entry.

```http
POST /api/birthdays
```

**Request Body:**
```json
{
  "name": "John Doe",
  "birthDate": "1990-06-15",
  "tag": "family"
}
```

**Field Constraints:**
- `name` (required): String, person's name
- `birthDate` (required): String, format "YYYY-MM-DD"
- `tag` (optional): One of "family", "friends", "work", "other" (default: "other")

**Success Response (201):**
```json
{
  "id": "uuid-string",
  "userId": "user-uuid",
  "name": "John Doe",
  "birthDate": "1990-06-15",
  "tag": "family",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Failed to create birthday

---

#### Update Birthday

Updates an existing birthday entry.

```http
PATCH /api/birthdays/:id
```

**URL Parameters:**
- `id` - Birthday UUID

**Request Body (all fields optional):**
```json
{
  "name": "John Smith",
  "birthDate": "1990-06-20",
  "tag": "work"
}
```

**Success Response (200):**
```json
{
  "id": "uuid-string",
  "userId": "user-uuid",
  "name": "John Smith",
  "birthDate": "1990-06-20",
  "tag": "work",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Birthday not found
- `500 Internal Server Error` - Failed to update birthday

---

#### Delete Birthday

Removes a birthday entry.

```http
DELETE /api/birthdays/:id
```

**URL Parameters:**
- `id` - Birthday UUID

**Success Response (200):**
```json
{
  "message": "Birthday deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Birthday not found
- `500 Internal Server Error` - Failed to delete birthday

---

#### Import Birthdays (Bulk)

Creates multiple birthday entries at once.

```http
POST /api/birthdays/import
```

**Request Body:**
```json
[
  {
    "name": "John Doe",
    "birthDate": "1990-06-15",
    "tag": "family"
  },
  {
    "name": "Jane Smith",
    "birthDate": "1985-12-25",
    "tag": "friends"
  }
]
```

**Success Response (201):**
```json
{
  "count": 2,
  "birthdays": [
    {
      "id": "uuid-1",
      "userId": "user-uuid",
      "name": "John Doe",
      "birthDate": "1990-06-15",
      "tag": "family",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "uuid-2",
      "userId": "user-uuid",
      "name": "Jane Smith",
      "birthDate": "1985-12-25",
      "tag": "friends",
      "createdAt": "2024-01-15T10:30:01.000Z"
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Failed to import birthdays

---

### Settings Routes

All settings routes require authentication.

#### Get User Settings

Returns the current user's notification settings.

```http
GET /api/settings
```

**Success Response (200):**
```json
{
  "notificationEmail": "notifications@example.com",
  "reminderDays": "1,7",
  "reminderTime": "09:00"
}
```

**Notes:**
- `notificationEmail` defaults to user's login email if not set
- `reminderDays` is a comma-separated string of days before birthday
- `reminderTime` is in 24-hour format (HH:MM)

---

#### Update User Settings

Updates the current user's notification settings.

```http
PATCH /api/settings
```

**Request Body (all fields optional):**
```json
{
  "notificationEmail": "notifications@example.com",
  "reminderDays": "1,3,7",
  "reminderTime": "08:00"
}
```

**Success Response (200):**
```json
{
  "notificationEmail": "notifications@example.com",
  "reminderDays": "1,3,7",
  "reminderTime": "08:00"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid email format
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - User not found
- `500 Internal Server Error` - Failed to update settings

---

### Email Routes

#### Get Email Service Status

Returns the current email service configuration.

```http
GET /api/email/status
```

**Requires:** Authentication

**Success Response (200) - Test Mode:**
```json
{
  "mode": "test",
  "ethereal": {
    "user": "test@ethereal.email",
    "pass": "ethereal-password"
  },
  "message": "Using Ethereal for testing. Emails are captured but not delivered."
}
```

**Success Response (200) - Production Mode:**
```json
{
  "mode": "production",
  "ethereal": null,
  "message": "Using production SMTP. Emails will be delivered."
}
```

---

### Debug Routes

#### Send Test Reminder

Sends a test reminder email to the authenticated user.

```http
POST /api/debug/send-reminder
```

**Requires:** Authentication

**Request Body (optional):**
```json
{
  "language": "es"
}
```

**Language Options:** "es" (Spanish, default), "en" (English)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Test email sent",
  "previewUrl": "https://ethereal.email/message/...",
  "birthdaysIncluded": [
    {
      "name": "John Doe",
      "daysUntil": 3,
      "tag": "family"
    }
  ],
  "etherealMode": true,
  "etherealCredentials": {
    "user": "test@ethereal.email",
    "pass": "ethereal-password"
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Failed to send test reminder

---

### Cron Routes

#### Process All Reminders

Processes and sends reminder emails for all users with upcoming birthdays.

```http
POST /api/cron/process-reminders
```

**Headers (optional):**
- `X-Cron-Secret: your-cron-secret` - Required if `CRON_SECRET` env var is set

**Request Body (optional):**
```json
{
  "language": "es"
}
```

**Success Response (200):**
```json
{
  "processedAt": "2024-01-15T09:00:00.000Z",
  "totalUsers": 5,
  "emailsSent": 3,
  "emailsFailed": 0,
  "details": [
    {
      "userId": "uuid-1",
      "emailSent": true,
      "birthdays": [
        { "name": "John", "daysUntil": 1 }
      ]
    }
  ]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid cron secret
- `500 Internal Server Error` - Failed to process reminders

---

### Admin Routes

All admin routes require authentication AND admin privileges.

#### Get All Users

Returns a list of all registered users with statistics.

```http
GET /api/admin/users
```

**Requires:** Admin authentication

**Success Response (200):**
```json
[
  {
    "id": "uuid-1",
    "email": "user1@example.com",
    "notificationEmail": null,
    "reminderDays": "1,7",
    "reminderTime": "09:00",
    "isAdmin": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "birthdaysCount": 15,
    "recentEmails": 3,
    "lastEmailStatus": "sent",
    "lastEmailSent": "2024-01-14T09:00:00.000Z"
  }
]
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - Not an admin
- `500 Internal Server Error` - Failed to fetch users

---

#### Get Email Logs

Returns email sending history.

```http
GET /api/admin/email-logs?limit=100
```

**Requires:** Admin authentication

**Query Parameters:**
- `limit` (optional): Number of logs to return (default: 100)

**Success Response (200):**
```json
[
  {
    "id": "uuid",
    "userId": "user-uuid",
    "recipientEmail": "user@example.com",
    "subject": "Birthday Reminders",
    "status": "sent",
    "messageId": "message-id-from-smtp",
    "errorMessage": null,
    "birthdayIds": "id1,id2,id3",
    "sentAt": "2024-01-15T09:00:00.000Z"
  }
]
```

---

#### Get Upcoming Reminders

Returns users who have birthdays matching their reminder settings.

```http
GET /api/admin/upcoming-reminders
```

**Requires:** Admin authentication

**Success Response (200):**
```json
[
  {
    "userId": "uuid-1",
    "userEmail": "user@example.com",
    "reminderDays": "1,7",
    "reminderTime": "09:00",
    "upcomingBirthdays": [
      {
        "name": "John Doe",
        "tag": "family",
        "daysUntil": 1
      }
    ]
  }
]
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "message": "Human-readable error message"
}
```

For validation errors (400):

```json
{
  "message": "Invalid input",
  "errors": {
    "fieldErrors": {
      "email": ["Invalid email format"],
      "password": ["Password too short"]
    },
    "formErrors": []
  }
}
```

---

## Data Types

### User Object

```typescript
{
  id: string;              // UUID
  email: string;           // Login email
  notificationEmail: string | null;  // Email for reminders
  reminderDays: string;    // Comma-separated days (e.g., "1,7")
  reminderTime: string;    // 24-hour format (e.g., "09:00")
  isAdmin: boolean;        // Admin privileges
  createdAt: string;       // ISO 8601 timestamp
}
```

### Birthday Object

```typescript
{
  id: string;              // UUID
  userId: string;          // Owner's user ID
  name: string;            // Person's name
  birthDate: string;       // Format: "YYYY-MM-DD"
  tag: "family" | "friends" | "work" | "other";
  createdAt: string;       // ISO 8601 timestamp
}
```

### Email Log Object

```typescript
{
  id: string;              // UUID
  userId: string;          // User who received email
  recipientEmail: string;  // Email address sent to
  subject: string;         // Email subject
  status: "pending" | "sent" | "failed" | "delivered" | "bounced";
  messageId: string | null;     // SMTP message ID
  errorMessage: string | null;  // Error details if failed
  birthdayIds: string | null;   // Comma-separated birthday IDs
  sentAt: string;          // ISO 8601 timestamp
}
```

---

## Rate Limiting

Currently, the API does not implement rate limiting. For production deployments, consider adding `express-rate-limit` middleware.

---

## Related Documentation

- [Developer Guide](./DEVELOPER_GUIDE.md) - Technical implementation details
- [Product Guide](./PRODUCT_GUIDE.md) - Feature overview for product managers

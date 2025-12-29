# Product Guide

This guide provides a comprehensive overview of the Birthday Reminder application for product managers and stakeholders.

## Table of Contents

1. [Product Overview](#product-overview)
2. [Key Features](#key-features)
3. [User Flows](#user-flows)
4. [User Roles](#user-roles)
5. [Feature Details](#feature-details)
6. [Business Logic](#business-logic)
7. [Technical Capabilities](#technical-capabilities)
8. [Roadmap Considerations](#roadmap-considerations)

---

## Product Overview

### What It Does

Birthday Reminder is a personal productivity tool that helps users track birthdays for their contacts (family, friends, colleagues) and receive timely email reminders so they never miss an important date.

### Target Users

- Individuals who want to remember birthdays of friends and family
- Professionals who want to maintain relationships with colleagues and clients
- Anyone who struggles to remember important dates

### Core Value Proposition

"Never forget a birthday again" - The app automates the remembering and reminding process, letting users focus on the celebration rather than the calendar.

### Design Philosophy

- **Clean & Modern**: Dark-mode interface inspired by productivity tools like Linear and Notion
- **Mobile-First**: Responsive design works on all devices
- **Bilingual**: Full support for Spanish (default) and English

---

## Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| User Authentication | Email/password registration and login | Complete |
| Birthday Management | Add, edit, delete birthdays with categories | Complete |
| Birthday Categories | Organize contacts as Family, Friends, Work, or Other | Complete |
| Excel Import | Bulk upload birthdays from CSV/Excel files | Complete |
| Email Reminders | Automatic notifications before birthdays | Complete |
| Reminder Settings | Customizable timing (days before, time of day) | Complete |
| Multi-Language | Spanish and English interface | Complete |
| Admin Panel | User management and email logs for admins | Complete |
| Dark Mode | Default dark theme with system colors | Complete |

---

## User Flows

### 1. New User Registration

```
Landing Page → Click "Register" → Enter email & password → 
Account created → Redirected to Dashboard
```

**User Experience:**
- Simple two-field registration (email, password)
- Automatic login after registration
- Immediate access to empty dashboard

### 2. Adding a Birthday (Manual)

```
Dashboard → Click "Add" → Fill form (name, date, category) → 
Click "Add Birthday" → Redirect to Dashboard with new entry
```

**Form Fields:**
- Name (required)
- Birth Date (required, format: dd/mm/yyyy)
- Category (Family, Friends, Work, Other)

### 3. Adding Birthdays (Bulk Import)

```
Dashboard → Click "Add" → Select "Import" tab → 
Upload CSV/Excel file → Entries parsed → 
Confirmation message → Redirect to Dashboard
```

**File Requirements:**
- CSV or Excel format
- Columns: Name, Birth Date, Category (optional)
- Date format: dd/mm/yyyy

### 4. Editing a Birthday

```
Dashboard → Click birthday card → Edit dialog opens → 
Modify fields → Click "Save" → Changes saved
```

### 5. Deleting a Birthday

```
Dashboard → Click birthday card → Click "Delete" → 
Confirmation dialog → Confirm → Entry removed
```

### 6. Configuring Email Reminders

```
Dashboard → Click "Email" in header → Email settings page → 
Configure notification email, reminder days, reminder time → 
Click "Save" → Settings updated
```

**Configurable Options:**
- Notification email (can differ from login email)
- Days before to remind (e.g., "1,7" for 1 day and 7 days before)
- Time of day to receive reminders

### 7. Filtering Birthdays

```
Dashboard → Use filter buttons → 
Filter by time (Today, This Week, This Month, All) → 
Filter by category (Family, Friends, Work, Other, All)
```

### 8. Searching Birthdays

```
Dashboard → Type in search bar → 
Results filtered by name in real-time
```

---

## User Roles

### Standard User

**Can:**
- Register and manage their own account
- Add, edit, delete their own birthdays
- Import birthdays from files
- Configure email reminder settings
- Switch interface language

**Cannot:**
- See other users' data
- Access admin functions
- Modify system settings

### Admin User

**Has all standard user capabilities, plus:**
- View list of all registered users
- See user statistics (birthday count, email activity)
- View email logs across all users
- See upcoming birthday reminders for all users

**Admin Access:**
- Admin status is assigned via database (not self-service)
- Admin menu appears in header for admin users only

---

## Feature Details

### Birthday Cards

Each birthday entry displays:
- Person's name
- Birth date
- Category tag (color-coded)
- Days until next birthday
- Age they will turn (calculated from birth year)
- "Today" or "Soon" badges for upcoming birthdays

**Color Coding:**
- Family: Blue
- Friends: Green
- Work: Orange
- Other: Gray

### Email Reminders

**How It Works:**
1. System checks daily for upcoming birthdays
2. Matches against each user's reminder preferences
3. Sends personalized emails listing upcoming celebrations
4. Logs all email activity for tracking

**Email Content:**
- Subject: Birthday reminders (localized)
- Body: List of upcoming birthdays with names and dates
- Personalized greeting
- Available in Spanish and English

### Import Feature

**Supported Formats:**
- CSV (comma-separated values)
- Excel (.xlsx, .xls)

**Column Mapping:**
| Column | Required | Example |
|--------|----------|---------|
| Name | Yes | "John Smith" |
| Birth Date | Yes | "15/06/1990" |
| Category | No | "family" |

**Validation:**
- Skips rows with missing required fields
- Reports count of successfully imported entries
- Handles date format variations

---

## Business Logic

### Birthday Calculations

**Days Until:**
- Calculates days until next occurrence of birthday
- Ignores year for annual recurrence
- "Today" = 0 days
- Handles year boundary (December → January)

**Age Calculation:**
- Uses birth year to calculate upcoming age
- Shows "Turns X years" in reminder emails

### Reminder Matching

**User Settings:**
- `reminderDays`: Comma-separated days (e.g., "1,7" means 1 day and 7 days before)
- `reminderTime`: Preferred time for notifications

**Matching Logic:**
1. For each user's birthday list
2. Calculate days until each birthday
3. Check if any match the user's `reminderDays` setting
4. If match found, include in that day's reminder email

### Data Isolation

- Each user's birthdays are isolated
- Users can only see/modify their own data
- API enforces user ID matching on all operations

---

## Technical Capabilities

### What the System Can Do

| Capability | Details |
|------------|---------|
| User Capacity | Scales with database (PostgreSQL) |
| Birthdays per User | Unlimited |
| Email Delivery | Configurable SMTP (production) |
| Languages | Spanish, English |
| Authentication | Session-based, 7-day expiry |
| Data Export | Not currently implemented |

### System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Internet connection
- Email account for reminders

### Security Features

- Passwords hashed with bcrypt
- Session-based authentication
- HTTPS in production
- No passwords stored in plain text
- Admin access controlled

---

## Roadmap Considerations

### Potential Enhancements

**User Experience:**
- Data export feature (download birthdays)
- Birthday reminders via push notifications
- Mobile app (React Native)
- Birthday gift suggestions
- Shared family calendars

**Integration:**
- Google Calendar sync
- Outlook calendar sync
- Contact import from phone
- Social media birthday import

**Communication:**
- WhatsApp reminders
- SMS reminders
- Custom message templates
- Automated birthday messages

**Features:**
- Recurring events (anniversaries)
- Photo attachments for contacts
- Notes field for gift ideas
- Group birthday celebrations

### Analytics Opportunities

- User engagement metrics (login frequency)
- Birthday entry patterns
- Email open rates (requires email service integration)
- Feature usage statistics
- User retention analysis

---

## FAQ

### For Users

**Q: How do I change my password?**
A: Currently not available through the UI. Contact support.

**Q: Can I share birthdays with family members?**
A: Not currently. Each account is separate.

**Q: What happens if I don't log in for a while?**
A: Your data is preserved. Reminders continue if email is configured.

**Q: How do I stop receiving reminders?**
A: Go to Email Settings and adjust or remove reminder days.

### For Product Managers

**Q: How are email costs managed?**
A: Uses SMTP provider (configurable). Costs depend on email volume.

**Q: What's the data retention policy?**
A: User data persists until account deletion.

**Q: How is the cron job for reminders triggered?**
A: External cron service calls `/api/cron/process-reminders` endpoint.

**Q: Can the system handle internationalization beyond Spanish/English?**
A: Yes, the i18n system supports adding new languages.

---

## Related Documentation

- [Developer Guide](./DEVELOPER_GUIDE.md) - Technical implementation details
- [API Reference](./API_REFERENCE.md) - Complete API documentation
- [Design Guidelines](../design_guidelines.md) - UI/UX specifications

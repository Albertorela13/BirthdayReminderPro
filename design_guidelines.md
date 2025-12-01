# Design Guidelines: Birthday Reminder Application

## Design Approach
**Selected Approach:** Design System (Material Design 3 / Fluent Design Hybrid)
**Justification:** Dashboard-focused utility app requiring clear information hierarchy, consistent form patterns, and data-dense layouts. Dark mode requirement aligns with modern productivity tools.

**Reference Inspiration:** Linear (clean dashboard aesthetics), Notion (friendly data management), Superhuman (sophisticated dark mode execution)

## Core Design Elements

### A. Typography
**Font Family:** Inter (Google Fonts CDN)
- **Headings:** font-semibold, tracking-tight
  - H1 (Page Title): text-3xl md:text-4xl
  - H2 (Section Headers): text-2xl
  - H3 (Card Titles): text-lg
- **Body Text:** font-normal, text-base, leading-relaxed
- **Labels:** text-sm font-medium, uppercase tracking-wide
- **Buttons:** font-medium text-sm

### B. Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section spacing: space-y-8
- Card gaps: gap-6
- Form field spacing: space-y-4
- Button padding: px-6 py-3

**Container Structure:**
- Max width: max-w-6xl mx-auto
- Page padding: px-4 md:px-8
- Dashboard grid: Single column on mobile, intelligent use of space on desktop

### C. Component Library

**Navigation/Header:**
- Fixed top navigation bar with logo, user info, logout
- Height: h-16
- Subtle border bottom
- User avatar with dropdown menu (right aligned)

**Dashboard Layout:**
- Two-column desktop layout where appropriate:
  - Left: Add Birthday form (sticky positioning)
  - Right: Birthday list
- Mobile: Stacked single column

**Birthday List Card:**
- Individual cards for each birthday entry
- Card structure: flex layout with:
  - Left: Name, date, days until/today indicator
  - Right: Delete button
- Rounded corners: rounded-xl
- Highlight "Today" birthdays with accent border-l-4

**Forms:**
- Grouped form fields with clear labels above inputs
- Input fields: rounded-lg, px-4, py-3
- Focus states: ring-2 ring-offset-2
- Submit button: full-width on mobile, auto-width on desktop
- Import section: Drag-and-drop zone for Excel files with dashed border

**Import Interface:**
- File upload area: border-2 border-dashed, rounded-lg, p-12
- Upload icon centered above text
- "Click to upload or drag and drop" messaging
- File type indicator: .xlsx, .xls

**Authentication Pages:**
- Centered card layout: max-w-md mx-auto
- Minimal distraction design
- Logo at top
- Form card with shadow-xl
- Link to switch between login/register

**Empty States:**
- Centered illustration placeholder
- "No birthdays yet" messaging
- Clear CTA to add first birthday

**Success/Error Messages:**
- Toast notifications: fixed top-right
- Slide-in animation from right
- Auto-dismiss after 3 seconds
- Icons: checkmark (success), alert (error)

### D. Microanimations
**Purposeful Motion Only:**
- Toast notifications: slide-in-right + fade
- Card hover: subtle scale (scale-[1.02]) + shadow increase
- Button hover: slight brightness increase
- Form submission: subtle loading spinner
- Delete action: fade-out before removal
- "Days until" counter: number transition when updated
- Page transitions: 200ms ease-in-out

**Interaction States:**
- Hover: transform transitions
- Active: slight scale-down (scale-[0.98])
- Focus: ring animation
- Loading: pulse effect on skeleton screens

### E. Icons
**Library:** Heroicons (CDN)
- Calendar icon for dates
- Trash icon for delete
- Plus icon for add actions
- User circle for profile
- Upload icon for import
- Check/X for success/error
- Bell icon for notifications reminder

## Dashboard-Specific Patterns

**Birthday Card Information Hierarchy:**
1. Person's name (bold, larger)
2. Date of birth (secondary text)
3. Days countdown/"Today!" badge (accent color, small)
4. Action button (subtle, right-aligned)

**Status Indicators:**
- "Today" badge: prominent, pill-shaped
- "Upcoming" (within 7 days): subtle indicator
- Past birthdays: muted opacity

**Data Density:**
- Comfortable spacing for easy scanning
- Group by: Today → This Week → This Month → Upcoming
- Collapsible sections for better organization

**Responsive Behavior:**
- Mobile: Full-width cards, stacked layout
- Tablet: 2-column form + list side-by-side
- Desktop: Optimal use of horizontal space without waste

## Critical Implementation Notes
- Dark mode as base (not a toggle, always dark)
- Smooth transitions between all states
- Loading states for all async operations
- Accessible form validation with inline errors
- Keyboard navigation support throughout
- Touch-friendly tap targets (minimum 44x44px)
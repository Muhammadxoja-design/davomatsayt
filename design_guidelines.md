# Design Guidelines: Maktab Davomat Tizimi

## Design Approach

**Selected System**: Material Design 3 with educational customization
**Rationale**: Data-intensive educational platform requiring clarity, hierarchy, and efficient information display. Material Design provides excellent component patterns for tables, forms, and dashboards while maintaining accessibility.

**Core Principles**:
- Clarity over decoration: Information must be instantly readable
- Hierarchical organization: Clear visual levels for 3-tier admin system
- Trust and professionalism: Educational institutions require credible design
- Efficiency: Quick access to daily attendance tasks
- Bilingual readiness: Uzbek primary, structured for easy translation

## Layout System

**Spacing Scale**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Dense data areas (tables): p-2, gap-2, h-8
- Standard content: p-4, gap-4, h-12
- Section separation: p-8, gap-8, my-12
- Major sections: p-12, gap-12, my-20

**Grid Structure**:
- Dashboard: 12-column responsive grid
- Statistics cards: 3-column desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Data tables: Full-width with horizontal scroll on mobile
- Forms: Single column, max-w-2xl centered

**Container Widths**:
- Dashboard content: max-w-7xl
- Forms and detail pages: max-w-4xl
- Statistical reports: max-w-6xl

## Typography

**Font Family**: 
- Primary: "Inter" (Google Fonts) - excellent readability for data
- Monospace: "JetBrains Mono" - for codes, IDs, timestamps

**Hierarchy**:
- Page titles: text-3xl font-bold (h1)
- Section headers: text-2xl font-semibold (h2)
- Card titles: text-lg font-medium (h3)
- Data labels: text-sm font-medium
- Body text: text-base font-normal
- Captions/metadata: text-xs text-muted-foreground

## Component Library

### Navigation
- **Sidebar**: Fixed left navigation (w-64), collapsible on mobile
  - Logo area at top
  - Role indicator badge
  - Main navigation items with icons
  - User profile section at bottom
- **Top bar**: Fixed header with breadcrumbs, notifications bell, shift indicator
- **Mobile menu**: Drawer overlay with full navigation

### Dashboard Cards
- **Statistics Cards**: Elevated cards (shadow-md) with:
  - Large number display (text-4xl font-bold)
  - Label and trend indicator
  - Icon in corner (subtle, decorative)
  - Consistent height (h-32)

### Data Display
- **Tables**: Striped rows, hover states, sticky headers
  - Compact mode for large datasets
  - Action buttons in last column
  - Status badges (present/absent/late/excused)
  - Sort indicators on headers
- **Student Cards**: Grid layout with photo, name, status badge
- **Attendance Sheet**: Checklist with large touch targets for mobile

### QR Code Display
- **Two distinct card designs per class**:
  1. **Statistics QR Card**: Blue accent, "Statistika" label, preview icon
  2. **Attendance QR Card**: Green accent, "Davomat olish" label, checkmark icon
- Large QR codes (300x300px minimum)
- Print button prominent
- Class name and shift clearly labeled
- Downloadable as PNG

### Forms
- **Input fields**: Outlined style, floating labels
- **Select dropdowns**: Native selects with custom styling
- **Date/time pickers**: Calendar overlay, time slots for shifts
- **Photo upload**: 
  - Drag-and-drop zone
  - Preview thumbnails
  - Progress indicator
  - Maximum 5MB validation message

### AI Chat Interface
- **Chat widget**: Bottom-right floating button (60x60px)
- **Chat panel**: Slide-up drawer (mobile) or sidebar (desktop)
  - Message bubbles: User (right, blue), AI (left, neutral)
  - Suggested prompts displayed initially
  - Loading indicator for AI responses
  - Example queries visible: "Farg'onada nechta kelmadi?"

### Notifications
- **Toast notifications**: Top-right, auto-dismiss after 5 seconds
- **Notification center**: Dropdown from bell icon
  - Unread count badge
  - Grouped by type (attendance alerts, system messages)
  - Mark as read functionality

### Status Indicators
- **Attendance badges**: 
  - Present: Green badge with checkmark
  - Absent: Red badge with X
  - Late: Yellow badge with clock
  - Excused: Blue badge with document icon
- **Shift indicator**: Pill badge in header
  - Morning: Light blue "Ertalabki smen (08:00-13:00)"
  - Afternoon: Orange "Tushdan keyingi smen (13:00-18:00)"

### Photo Gallery
- **Grid layout**: 3-4 columns, masonry style
- **Lightbox**: Full-screen view on click, navigation arrows
- **Metadata overlay**: Timestamp, uploader name, class

### Reports & Charts
- **Chart types**: Line charts (trends), bar charts (comparisons), pie charts (distribution)
- **Time range selector**: Tabs for daily/weekly/monthly/yearly
- **Export buttons**: Excel and PDF, prominent placement
- **Print view**: Clean layout optimized for printing

## Specific Features

### Login Page
- Centered card (max-w-md)
- Logo and system name at top
- Role selection (if multiple roles)
- Phone number input with validation
- Password input with show/hide toggle
- "Kirish" primary button, full width

### Dashboard (Role-specific)
- **Super Admin**: Province overview, school statistics, AI insights
- **School Admin**: School stats, class breakdown, student counts
- **Class Admin**: Today's attendance, quick photo upload, student list
- **Parent**: Children's attendance history, notifications

### QR Scanner View (Mobile)
- Full-screen camera view
- QR frame guide overlay
- Flash toggle button
- Instant redirect after successful scan
- Error message if invalid QR

### Multi-Column Strategy
- **Use 2-3 columns for**: Statistics cards, school/class grids, photo galleries
- **Single column for**: Forms, attendance lists, detailed reports, chat
- **Always stack to single column on mobile**

## Images

**Hero/Welcome Section**: 
- Dashboard welcome area: Illustration of school building or students (not photo)
- Size: Full-width banner, h-48
- Placement: Top of main dashboard, above statistics cards

**Other Images**:
- Attendance photos: Student photos during check-in (user-uploaded)
- Empty states: Friendly illustrations for no data scenarios
- AI avatar: Simple icon or illustration for chat assistant

## Accessibility
- WCAG AA contrast ratios minimum
- Keyboard navigation for all interactive elements
- Screen reader labels on icon buttons
- Focus indicators clearly visible
- Form validation messages announced

This design creates a professional, efficient educational platform with clear information hierarchy and role-appropriate experiences.
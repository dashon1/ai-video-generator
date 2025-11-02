# Create DAT 4ME - Design Specification

## Design Direction

**Theme**: Modern Professional Content Production Platform
**Visual Style**: Clean, sophisticated, and highly functional
**Color Psychology**: Trust, creativity, and productivity
**Target Audience**: Content creators, production teams, marketing professionals

## Design System

### Color Palette

#### Light Theme
- **Primary**: #6366f1 (Indigo) - Actions, CTAs
- **Secondary**: #8b5cf6 (Purple) - Accents, highlights
- **Success**: #10b981 (Green) - Completed, approved
- **Warning**: #f59e0b (Amber) - Pending, warnings
- **Error**: #ef4444 (Red) - Errors, rejections
- **Background**: #ffffff (White)
- **Surface**: #f9fafb (Gray 50)
- **Border**: #e5e7eb (Gray 200)
- **Text Primary**: #111827 (Gray 900)
- **Text Secondary**: #6b7280 (Gray 500)

#### Dark Theme
- **Primary**: #818cf8 (Indigo 400)
- **Secondary**: #a78bfa (Purple 400)
- **Success**: #34d399 (Green 400)
- **Warning**: #fbbf24 (Amber 400)
- **Error**: #f87171 (Red 400)
- **Background**: #0f172a (Slate 900)
- **Surface**: #1e293b (Slate 800)
- **Border**: #334155 (Slate 700)
- **Text Primary**: #f1f5f9 (Slate 100)
- **Text Secondary**: #94a3b8 (Slate 400)

### Typography

- **Font Family**: 'Inter', system-ui, sans-serif
- **Headings**: 
  - H1: 2.5rem (40px), font-weight: 700, line-height: 1.2
  - H2: 2rem (32px), font-weight: 600, line-height: 1.3
  - H3: 1.5rem (24px), font-weight: 600, line-height: 1.4
  - H4: 1.25rem (20px), font-weight: 600, line-height: 1.5
- **Body**: 1rem (16px), font-weight: 400, line-height: 1.5
- **Small**: 0.875rem (14px), font-weight: 400, line-height: 1.5
- **Caption**: 0.75rem (12px), font-weight: 400, line-height: 1.5

### Spacing System

- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px
- 3xl: 64px

### Border Radius

- sm: 4px
- md: 8px
- lg: 12px
- xl: 16px
- full: 9999px

### Shadows

- sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)
- md: 0 4px 6px -1px rgb(0 0 0 / 0.1)
- lg: 0 10px 15px -3px rgb(0 0 0 / 0.1)
- xl: 0 20px 25px -5px rgb(0 0 0 / 0.1)

### Animation

- **Duration**: 
  - Fast: 150ms
  - Normal: 300ms
  - Slow: 500ms
- **Easing**: cubic-bezier(0.4, 0, 0.2, 1)

## Six Unique Design Elements

### 1. Interactive Workflow Timeline
**Description**: A visually rich, interactive timeline that shows the 6-stage content production workflow with progress indicators, stage details, and completion status.

**Features**:
- Horizontal scrollable timeline with connected stages
- Animated progress transitions
- Stage-specific icons and colors
- Click to expand stage details
- Real-time progress updates
- Drag-to-reorder capability for custom workflows

**Visual Treatment**:
- Gradient backgrounds for active stages
- Subtle animations on hover and state changes
- Connected flow lines with animated progress
- Stage cards with depth and elevation

### 2. Real-time Collaboration Dashboard
**Description**: A live dashboard showing team activity, current collaborators, and real-time updates across projects.

**Features**:
- Live presence indicators (who's online)
- Activity feed with real-time updates
- User avatars with status indicators
- Typing indicators for collaborative edits
- Live cursor positions (for document editing)
- Recent changes timeline

**Visual Treatment**:
- Pulse animations for live indicators
- Smooth fade-in for new activities
- Color-coded activity types
- Avatar stack with overlap effect

### 3. AI-Powered Content Generation Panel
**Description**: An intuitive interface for generating images, videos, and audio using AI, with preview, refinement, and variation controls.

**Features**:
- Smart prompt builder with suggestions
- Real-time generation preview
- Quality and style controls
- Variation generator (create multiple versions)
- Before/after comparison slider
- Generation history with quick re-use

**Visual Treatment**:
- Gradient accents for AI features
- Shimmer effect during generation
- Grid layout for variations
- Smooth image transitions

### 4. Advanced File Management System
**Description**: A comprehensive file browser with preview capabilities, drag-and-drop upload, bulk operations, and smart organization.

**Features**:
- Grid/List view toggle
- Drag-and-drop upload with progress
- Inline preview for images/videos
- Bulk selection and operations
- Smart folders and tagging
- Search with filters
- Sort by multiple criteria

**Visual Treatment**:
- Card-based file previews
- Hover effects with quick actions
- Progress bars for uploads
- Thumbnail generation
- Smooth transitions between views

### 5. Smart Notification Center
**Description**: An intelligent notification system with categorization, priority levels, action buttons, and notification preferences.

**Features**:
- Categorized notifications (tasks, reviews, mentions, system)
- Priority levels with visual indicators
- Quick actions (approve, dismiss, snooze)
- Mark as read/unread
- Notification preferences per category
- Do Not Disturb mode
- Notification sounds and desktop notifications

**Visual Treatment**:
- Badge indicators with counts
- Slide-in panel animation
- Color-coded by type
- Icon-based categorization
- Collapsible groups

### 6. Comprehensive Analytics & Reporting Widgets
**Description**: Interactive data visualization widgets showing project progress, team performance, resource utilization, and productivity metrics.

**Features**:
- Multiple chart types (line, bar, pie, donut, area)
- Real-time data updates
- Interactive tooltips
- Export to CSV/PDF
- Date range selectors
- Comparison modes (week/month/quarter)
- Customizable metrics

**Visual Treatment**:
- Color-coded data series
- Smooth chart animations
- Responsive chart sizing
- Gradient fills for area charts
- Hover effects for data points

## Component Specifications

### Navigation

**Main Navigation**:
- Fixed top navigation bar
- Logo on the left
- Main menu items in center
- User profile, notifications, theme toggle on right
- Mobile: Hamburger menu with slide-out drawer

**Sidebar Navigation**:
- Collapsible sidebar for project/workspace navigation
- Icon-only mode when collapsed
- Grouped menu items
- Active state indicators

### Buttons

**Primary Button**:
- Background: Primary color
- Text: White
- Padding: 12px 24px
- Border radius: md
- Hover: Slightly darker background, lift shadow
- Active: Pressed state with scale transform

**Secondary Button**:
- Background: Transparent
- Border: 1px solid border color
- Text: Text primary color
- Hover: Background surface color
- Active: Pressed state

**Icon Button**:
- Size: 40px x 40px
- Border radius: full
- Hover: Background surface color
- Active: Pressed state

### Cards

**Project Card**:
- White background (light) / Surface color (dark)
- Border radius: lg
- Shadow: md
- Padding: lg
- Hover: Lift effect with larger shadow
- Contains: Thumbnail, title, progress bar, metadata, quick actions

**Asset Card**:
- Aspect ratio: 16:9 or 1:1
- Preview image/video thumbnail
- Overlay with file info on hover
- Quick action buttons
- File type badge

### Forms

**Input Fields**:
- Height: 48px
- Border: 1px solid border color
- Border radius: md
- Focus: Primary color border, shadow
- Label: Above input, text-sm, text-secondary

**Select Dropdowns**:
- Custom styled with chevron icon
- Dropdown menu with shadow-lg
- Hover states for options
- Search for long lists

**Checkboxes/Radio Buttons**:
- Custom styled with primary color
- Size: 20px x 20px
- Border radius: sm (checkbox), full (radio)
- Checked: Primary color fill with white checkmark

### Modals

**Dialog Modal**:
- Overlay: Semi-transparent background
- Content: White/Surface background
- Max-width: 600px
- Border radius: xl
- Shadow: xl
- Animation: Fade in + scale up
- Close button: Top-right corner

**Full-Screen Modal**:
- For complex operations (AI generation, file management)
- Slide in from right
- Full height, 80% width on desktop
- Mobile: Full screen

### Tables

**Data Table**:
- Striped rows (optional)
- Hover effect on rows
- Sortable columns with indicators
- Fixed header on scroll
- Row actions on hover
- Responsive: Stack on mobile

### Badges & Tags

**Status Badge**:
- Small pill-shaped indicators
- Color-coded by status
- Text: text-sm, font-medium
- Border radius: full
- Padding: 4px 12px

**Tag**:
- Similar to badge but with close button
- Used for filters, selections
- Border radius: md

## Layout Patterns

### Dashboard Layout
- Fixed header (64px height)
- Collapsible sidebar (240px expanded, 64px collapsed)
- Main content area with padding
- Right panel for details/notifications (optional)

### Project Detail Layout
- Breadcrumb navigation
- Project header with key info
- Tab navigation for sections
- Content area with appropriate spacing
- Floating action button for quick actions

### Workflow Timeline Layout
- Full-width timeline at top
- Grid of tasks/assets below
- Filters and search on left
- Stage details panel on right

## Interaction Standards

### Hover States
- Cursor: pointer for clickable elements
- Smooth transition (150ms)
- Visual feedback (background change, shadow, scale)

### Loading States
- Skeleton screens for initial load
- Spinner for actions
- Progress bars for file operations
- Optimistic UI updates where appropriate

### Empty States
- Illustrative icon or image
- Helpful message
- Call-to-action button
- Contextual help

### Error States
- Clear error message
- Suggestion for resolution
- Retry button if applicable
- Error icon with color coding

## Accessibility Standards

### WCAG 2.1 AA Compliance
- Color contrast ratio: 4.5:1 for text
- Focus indicators: Visible on all interactive elements
- Keyboard navigation: Full support
- Screen reader: ARIA labels and landmarks
- Alt text: For all images
- Form validation: Inline error messages

### Focus Management
- Logical tab order
- Skip to main content link
- Focus trap in modals
- Return focus after modal close

## Responsive Design

### Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px
- Wide: > 1440px

### Mobile Optimizations
- Stack layouts vertically
- Touch-friendly targets (min 44px)
- Bottom navigation for primary actions
- Simplified tables (card view)
- Collapsible sections

## Performance Guidelines

- Lazy load images and components
- Virtualize long lists
- Debounce search inputs
- Optimize images (WebP format)
- Code splitting by route
- Minimize bundle size
- Cache API responses

## Theme Toggle

**Implementation**:
- Icon button in navigation
- Smooth color transitions
- Persist user preference
- Respect system preference
- Instant theme switch (no page reload)

**Visual Feedback**:
- Sun icon for light mode
- Moon icon for dark mode
- Smooth icon rotation
- Color transitions with 300ms duration

---

This design specification ensures a cohesive, professional, and highly functional user experience across the Create DAT 4ME platform.

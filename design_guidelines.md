# ARVEN Marketing Intelligence - Design Guidelines

## Design Approach

**Selected Approach:** Design System + Custom Data Visualization
- **Primary Reference:** Modern SaaS Analytics Dashboards (Linear, Mixpanel, Amplitude)
- **Rationale:** Information-dense marketing intelligence platform requiring clarity, hierarchy, and custom funnel visualization while maintaining professional polish

## Core Design Elements

### A. Typography

**Font Families:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for metrics and numerical data)

**Type Scale:**
- Hero Numbers (Metrics): text-4xl to text-6xl, font-bold, tabular-nums
- Section Headings: text-2xl, font-semibold
- Card Titles: text-lg, font-medium
- Body Text: text-sm, font-normal
- Labels/Captions: text-xs, font-medium, uppercase tracking-wide
- Numerical Data: Always use tabular-nums for alignment

### B. Color System

**Primary Palette (Interface):**
- Background Base: #0A0A0A (near black)
- Background Elevated: #1A1A1A
- Gradient Primary: linear-gradient(135deg, #2D4A6F 0%, #000000 100%)
- Text Primary: #FFFFFF
- Text Secondary: #A0AEC0
- Border: #2D3748 (subtle)

**Funnel Visualization Palette:**
- Gradient Funnel: linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%)
- Funnel Stages: Use opacity variations (100%, 85%, 70%, 55%)
- Conversion Arrows: #10B981 (green for positive flow)

**Status Colors:**
- Success/Positive: #10B981 (green)
- Warning: #F59E0B (amber)
- Error/Negative: #EF4444 (red)
- Info: #3B82F6 (blue)

**Glassmorphism Effects:**
- Card Background: rgba(26, 26, 26, 0.7)
- Backdrop Filter: blur(12px) saturate(180%)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Shadow: 0 8px 32px rgba(0, 0, 0, 0.4)

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component Padding: p-6 (cards), p-8 (sections)
- Gap Between Elements: gap-4 (small), gap-6 (medium), gap-8 (large)
- Section Margins: mb-8, mb-12
- Page Padding: px-6 md:px-8 lg:px-12

**Grid Structure:**
- Dashboard Layout: Sidebar (w-64 fixed) + Main Content (flex-1)
- Card Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Metrics Row: grid-cols-2 md:grid-cols-4 lg:grid-cols-6
- Table Layout: Full width with horizontal scroll on mobile

**Breakpoints (Tailwind defaults):**
- Mobile: base (< 640px)
- Tablet: md (768px+)
- Desktop: lg (1024px+)
- Wide: xl (1280px+)

### D. Component Library

**Navigation:**
- Sidebar: Fixed left, w-64, dark gradient background (#2D4A6F → #000), glassmorphism overlay
- Logo: ARVEN brand at top (h-12), gradient text treatment matching brand
- Nav Items: Rounded hover states (bg-white/10), active state (bg-white/20), icons from Heroicons
- User Menu: Top right header, avatar + dropdown with glassmorphism

**Cards & Containers:**
- Metric Cards: Glassmorphism background, rounded-xl, shadow-lg, hover:scale-105 transition
- Large Number Display: text-4xl font-bold tabular-nums with label below (text-xs text-secondary)
- Trend Indicators: Small arrows (↑↓) with color (green/red) and percentage change
- Section Cards: p-6, rounded-lg, border border-gray-700

**Funnel Visualization (Custom Component):**
- Structure: Inverted pyramid with 3 main sections (TOP/MIDDLE/BOTTOM)
- Sections: Purple-blue gradient (#8B5CF6 → #3B82F6), progressively narrower
- Metrics Placement: Left-aligned within each funnel section
- Typography: Metric labels (text-xs uppercase), values (text-2xl font-bold)
- Connectors: Subtle arrows between stages with conversion percentages
- Conversion Box: Below funnel, 3 columns showing final conversion rates with large percentages
- Spacing: Each funnel section has py-8, metrics have gap-4

**Data Tables:**
- Header: Sticky top-0, bg-gray-800/50, backdrop-blur
- Rows: Hover bg-white/5, border-b border-gray-800
- Cells: px-4 py-3, text-sm
- Actions: Icon buttons (Heroicons) with hover states
- Thumbnails: w-12 h-12 rounded object-cover
- Status Badges: Rounded-full px-3 py-1 text-xs with status colors

**Forms & Inputs:**
- Input Fields: bg-gray-800/50, border border-gray-700, rounded-lg, px-4 py-2.5
- Focus State: ring-2 ring-blue-500, border-blue-500
- Labels: text-sm font-medium mb-2 block
- File Upload: Dashed border, drag-drop area, preview thumbnail
- Buttons: Primary (gradient background), Secondary (border + transparent), Ghost (hover bg only)

**Charts & Graphs:**
- Use Recharts library (via CDN)
- Color Scheme: Match funnel gradient (#8B5CF6 to #3B82F6)
- Grid Lines: Subtle (stroke-gray-700/30)
- Tooltips: Glassmorphism background with white text
- Bar Charts: Horizontal for rankings, rounded corners
- Line Charts: Smooth curves, gradient fill below line

**Modals & Overlays:**
- Backdrop: bg-black/70 backdrop-blur-sm
- Modal Container: Glassmorphism card, max-w-2xl, centered
- Close Button: Top-right, hover:bg-white/10
- Actions: Footer with Cancel (secondary) + Confirm (primary)

### E. Animations

**Transitions (Minimal):**
- Card Hover: transform scale-105, duration-200
- Button Hover: bg opacity change, duration-150
- Page Transitions: Fade in (opacity 0 → 1), duration-300
- Loading States: Pulse animation for skeleton loaders
- **No scroll-triggered animations** - focus on instant, responsive feel

**Loading Indicators:**
- Spinner: Rotating gradient ring (border-t-blue-500)
- Skeleton: Pulse animation on gray-800 rectangles
- Progress Bar: Indeterminate gradient animation for webhook processing

## Images

**Logo Integration:**
- ARVEN logo with gradient (blue to black) in sidebar header
- Height: h-12 to h-16 depending on context
- Always maintain aspect ratio

**Creative Thumbnails:**
- Size: w-12 h-12 (table), w-24 h-24 (detail view), w-48 h-48 (card view)
- Style: rounded or rounded-lg, object-cover
- Placeholder: Gray gradient with icon when no image

**No Hero Images:** This is a dashboard application - focus on data visualization and metrics, not marketing imagery

## Accessibility

- Maintain WCAG AA contrast ratios (white text on dark backgrounds)
- All interactive elements have focus states (ring-2 ring-blue-500)
- Form inputs have associated labels
- Icon-only buttons have aria-labels
- Tables have proper header structure
- Status indicators use both color AND text/icons
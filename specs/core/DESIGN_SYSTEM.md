# Design System — Anex Car
> Source of truth: Figma export `GYdiv5GFd2w1cGWwSYZwZ3` (manual code export).
> Visual reference: TourerTravel.com (aesthetic) × Europcar.com (UX structure).

---

## 1. Color Tokens

### Palette (actual Figma values)

| Token | Hex | Usage |
|-------|-----|-------|
| `anex-white` | `#FFFFFF` | Card surface, nav background, inputs |
| `anex-bg` | `#F9FAFB` | Page background, section alternating |
| `anex-green` | `#2B4C3F` | Primary accent — CTA highlights, active states, confirmed status |
| `anex-green-2` | `#4B6B5E` | Secondary green |
| `anex-green-3` | `#6B8A7D` | Tertiary green |
| `anex-green-light` | `#8BA99C` | Footer logo, muted green accents |
| `anex-green-pale` | `#ABC8BB` | Lightest green tint |
| `anex-charcoal` | `#1A1A1A` | Primary text, filled buttons, nav logo, footer bg |
| `anex-muted` | `#6B7280` | Secondary text, placeholders, captions |
| `anex-border` | `#E5E7EB` | All borders, input borders, dividers |
| `anex-input-bg` | `#FFFFFF` | Input field backgrounds |
| `anex-switch` | `#D1D5DB` | Toggle/switch off-state |
| `anex-overlay` | `rgba(0,0,0,0.48)` | Modal backdrop |
| `anex-error` | `#DC2626` | Form validation errors, cancelled status |
| `anex-warning` | `#D97706` | Pending status |

### CSS Custom Properties (`theme.css` / `globals.css`)

```css
:root {
  --background: #F9FAFB;
  --foreground: #1A1A1A;
  --card: #FFFFFF;
  --card-foreground: #1A1A1A;
  --primary: #1A1A1A;
  --primary-foreground: #FFFFFF;
  --accent: #2B4C3F;
  --accent-foreground: #FFFFFF;
  --muted: #F9FAFB;
  --muted-foreground: #6B7280;
  --border: #E5E7EB;
  --input-background: #FFFFFF;
  --destructive: #DC2626;
  --destructive-foreground: #FFFFFF;
  --radius: 0.5rem;
}
```

### Tailwind config extension

```ts
// tailwind.config.ts
colors: {
  anex: {
    white:        '#FFFFFF',
    bg:           '#F9FAFB',
    green:        '#2B4C3F',
    'green-2':    '#4B6B5E',
    'green-3':    '#6B8A7D',
    'green-light':'#8BA99C',
    'green-pale': '#ABC8BB',
    charcoal:     '#1A1A1A',
    muted:        '#6B7280',
    border:       '#E5E7EB',
    error:        '#DC2626',
    warning:      '#D97706',
  }
}
```

---

## 2. Typography

### Font family

```ts
// tailwind.config.ts
fontFamily: {
  sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
}
```

Import in `app/layout.tsx`:
```ts
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500'] });
```

### Font weights (semantic)

| Name | Weight | Usage |
|------|--------|-------|
| Light (normal) | 300 | Body text, nav links, headings, most UI |
| Regular (medium) | 400 | Labels, buttons, focused elements |
| Medium | 500 | Emphasized labels only |

> Rule: Default to weight 300. Use 400 only for buttons, labels, and important UI. Never use 600+ in the UI.

### Letter spacing (signature rule)

All text uses `letterSpacing: '-0.03em'` by default.
Section label headers (DESTINATIONS, CONTACT) use `letterSpacing: '0.05em'` uppercase.

### Type scale (pixel sizes used in Figma)

| Role | Size | Weight | Letter Spacing |
|------|------|--------|----------------|
| Display / Hero H1 | 64px (lg) / 52px (md) / 42px (sm) / 32px | 300 | -0.03em |
| Checkout H1 | 32px (md) / 28px (sm) | 300 | -0.03em |
| H3 section | 22–26px | 300 | -0.03em |
| Nav links | 14px | 300 | -0.03em |
| Body | 15px | 300 | -0.03em |
| Input labels | 13px | 400 | -0.03em |
| Section labels (caps) | 12–13px | 400 | 0.05em |
| Captions / metadata | 13–14px | 300 | -0.03em |

---

## 3. Spacing & Layout

| Token | Value |
|-------|-------|
| Max content width | `max-w-[1400px]` |
| Page gutter — mobile | `px-4` (16px) |
| Page gutter — tablet | `sm:px-6` (24px) |
| Page gutter — desktop | `lg:px-12` (48px) |
| Section padding Y | `py-10 md:py-14 lg:py-16` |
| Hero min-height | `min-h-[600px] md:min-h-[650px] lg:h-[calc(100vh-80px)]` |
| Nav height | `h-16 md:h-20` (64px / 80px) |

---

## 4. Border Radius

```ts
borderRadius: {
  'none': '0',
  DEFAULT: '0.5rem',   // 8px — inputs, small elements
  'lg':   '0.625rem',  // 10px — cards default (--radius)
  'xl':   '0.75rem',   // 12px — booking widget mobile
  '2xl':  '1rem',      // 16px — booking widget desktop, large cards
  'full': '9999px',    // pill buttons, badges, step indicators
}
```

---

## 5. Shadows

```ts
boxShadow: {
  none:  'none',
  sm:    '0 1px 4px rgba(0,0,0,0.06)',
  card:  '0 2px 12px rgba(0,0,0,0.06)',
  float: '0 8px 32px rgba(0,0,0,0.06)',  // booking widget, dropdowns
}
```

---

## 6. Component Specifications

### Navbar
```
bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]
fixed top-0 left-0 right-0 z-50
h-16 md:h-20
```
- **Logo**: `text-[22px] md:text-[26px]` weight 300 letterSpacing -0.03em
  - "Anex" in `#1A1A1A`, "Car" in `#2B4C3F`
- **Nav links**: `text-[14px]` weight 300 letterSpacing -0.03em, `hover:text-[#2B4C3F]`
- **Sign In button**: `bg-[#1A1A1A] text-white rounded-full px-5 py-2 hover:bg-[#2B4C3F]` text-[13px] weight 400

### Button — Primary (filled pill)
```
bg-[#1A1A1A] text-white rounded-full
px-5 py-2 (nav) / px-6 py-3 (standard) / px-8 py-4 (large)
text-[13px] (nav) / text-[14px]–text-[15px] (standard)
font-weight: 400
letterSpacing: -0.03em
hover:bg-[#2B4C3F] transition-colors duration-200
```

### Button — Green accent (CTA)
```
bg-[#2B4C3F] text-white rounded-full
px-6 py-3 text-[15px]
font-weight: 400 letterSpacing: -0.03em
hover:bg-[#4B6B5E] transition-colors duration-200
```

### Input — Bordered (default)
```
w-full border border-[#E5E7EB] rounded-lg
px-4 py-3 md:py-4
bg-white text-[14px] md:text-[15px]
font-weight: 300 letterSpacing: -0.03em
placeholder:text-[#6B7280]
focus:outline-none focus:border-[#1A1A1A] transition-colors
```

### Input Label
```
block text-[11px] md:text-[13px] mb-2 md:mb-3
font-weight: 400 letterSpacing: -0.03em
UPPERCASE
```

### Card
```
bg-white rounded-xl border border-[#E5E7EB]
shadow-none hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)]
transition-shadow duration-300 overflow-hidden
```

### Booking Widget
```
bg-white rounded-xl md:rounded-2xl
border border-[#E5E7EB]
shadow-[0_8px_32px_rgba(0,0,0,0.06)]
p-4 sm:p-6 md:p-8
max-w-[1100px] mx-auto
```

### Step Indicator (checkout)
```
w-8 h-8 rounded-full flex items-center justify-center
Active:   bg-[#2B4C3F] text-white
Inactive: bg-white border border-black/10 text-[#6B7280]
```

### Status Badge
```
Confirmed: text-[#2B4C3F]
Pending:   text-[#D97706]
Cancelled: text-[#DC2626]
```

### Footer
```
bg-[#1A1A1A] text-white
py-10 md:py-14 lg:py-16
```
- Logo: weight 300 "Anex" white + "Car" `#8BA99C`
- Body text: `text-white/60` weight 300
- Section headers: `text-white/40` weight 400 tracking `0.05em` UPPERCASE
- Bottom border: `border-white/10`
- Copyright: `text-white/30`

### Divider
```
border-0 border-t border-[#E5E7EB]
```

---

## 7. Motion / Transitions

```ts
// Used via framer-motion (motion/react)
initial={{ opacity: 0, y: 30 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.8, ease: "easeOut" }}

// Secondary elements
transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
```

Tailwind transitions: `transition-colors duration-200` on all interactive elements.

---

## 8. Z-index Scale

| Layer | Value |
|-------|-------|
| Base | 0 |
| Raised (cards on hover) | 10 |
| Sticky navbar | 50 |
| Dropdown / Popover | 100 |
| Modal backdrop | 200 |
| Modal panel | 210 |
| Toast / Notification | 300 |

---

## 9. Acceptance Criteria

- [ ] Zero use of default Tailwind blue/indigo/purple. All interactive elements use `anex-*` palette.
- [ ] Every text node renders in Inter weight 300 or 400. Never 600+.
- [ ] All headings and body text use `letterSpacing: '-0.03em'`.
- [ ] No `box-shadow` heavier than `shadow-[0_8px_32px_rgba(0,0,0,0.06)]` outside booking widget.
- [ ] All primary buttons: `bg-[#1A1A1A] rounded-full hover:bg-[#2B4C3F]`.
- [ ] All accent buttons: `bg-[#2B4C3F] rounded-full hover:bg-[#4B6B5E]`.
- [ ] Minimum touch target: 44×44px on mobile.
- [ ] Focus rings use `#2B4C3F`, never the browser default blue.
- [ ] Page background is `#F9FAFB`, not pure white.
- [ ] Logo always renders as "Anex" charcoal + "Car" green (`#2B4C3F` in nav, `#8BA99C` in dark footer).

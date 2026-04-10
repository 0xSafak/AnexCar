# Design System — Anex Car
> Derived from Figma file `XGSsT8D9sbCaQM6ygTBy4Y` (thumbnail analysis) + project brief.
> Visual reference: TourerTravel.com (aesthetic) × Europcar.com (UX structure).

---

## 1. Color Tokens

### Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `anex-white` | `#FFFFFF` | Page background, card surface |
| `anex-offwhite` | `#F9F8F6` | Section background (alternating), inputs |
| `anex-cream` | `#F2EFE9` | Subtle dividers, skeleton loaders |
| `anex-gold` | `#C8A97E` | Primary accent — CTA highlights, badges, active states |
| `anex-gold-light` | `#E4D4B8` | Hover tint on gold elements |
| `anex-gold-dark` | `#A8895E` | Pressed state, gold borders |
| `anex-charcoal` | `#1A1A1A` | Primary text, filled buttons, nav logo |
| `anex-muted` | `#6B6B6B` | Secondary text, placeholders, captions |
| `anex-subtle` | `#9E9E9E` | Disabled text, ghost icons |
| `anex-border` | `#E5E2DC` | All borders, input underlines, dividers |
| `anex-border-strong` | `#CCCAC5` | Focused borders, active tabs |
| `anex-overlay` | `rgba(26,26,26,0.48)` | Modal backdrop, image overlays |
| `anex-error` | `#C0392B` | Form validation errors |
| `anex-success` | `#2E7D32` | Booking confirmation, success states |

### Tailwind config extension

```ts
// tailwind.config.ts
colors: {
  anex: {
    white:        '#FFFFFF',
    offwhite:     '#F9F8F6',
    cream:        '#F2EFE9',
    gold:         '#C8A97E',
    'gold-light': '#E4D4B8',
    'gold-dark':  '#A8895E',
    charcoal:     '#1A1A1A',
    muted:        '#6B6B6B',
    subtle:       '#9E9E9E',
    border:       '#E5E2DC',
    'border-strong': '#CCCAC5',
    overlay:      'rgba(26,26,26,0.48)',
    error:        '#C0392B',
    success:      '#2E7D32',
  }
}
```

---

## 2. Typography

### Font family

```ts
// tailwind.config.ts
fontFamily: {
  sans: ['Outfit', 'Inter', 'sans-serif'],
}
```

Import in `app/layout.tsx`:
```ts
import { Outfit } from 'next/font/google';
const outfit = Outfit({ subsets: ['latin'], weight: ['300','400','500','600'] });
```

### Type scale

| Role | Class | Size | Weight | Line height | Letter spacing |
|------|-------|------|--------|-------------|----------------|
| Display | `text-display` | 56px / 3.5rem | 300 | 1.1 | −0.02em |
| H1 | `text-h1` | 40px / 2.5rem | 300 | 1.15 | −0.01em |
| H2 | `text-h2` | 32px / 2rem | 300 | 1.2 | 0 |
| H3 | `text-h3` | 24px / 1.5rem | 400 | 1.3 | 0 |
| H4 | `text-h4` | 18px / 1.125rem | 500 | 1.4 | 0 |
| Body LG | `text-body-lg` | 17px / 1.0625rem | 400 | 1.6 | 0 |
| Body | `text-body` | 15px / 0.9375rem | 400 | 1.6 | 0 |
| Body SM | `text-body-sm` | 13px / 0.8125rem | 400 | 1.5 | 0 |
| Label | `text-label` | 11px / 0.6875rem | 500 | 1 | 0.1em |
| Caption | `text-caption` | 12px / 0.75rem | 400 | 1.4 | 0.02em |

Labels and captions are always **uppercase**.

### Tailwind `fontSize` extension

```ts
fontSize: {
  'display': ['3.5rem',   { lineHeight: '1.1',  letterSpacing: '-0.02em', fontWeight: '300' }],
  'h1':      ['2.5rem',   { lineHeight: '1.15', letterSpacing: '-0.01em', fontWeight: '300' }],
  'h2':      ['2rem',     { lineHeight: '1.2',  letterSpacing: '0',       fontWeight: '300' }],
  'h3':      ['1.5rem',   { lineHeight: '1.3',  letterSpacing: '0',       fontWeight: '400' }],
  'h4':      ['1.125rem', { lineHeight: '1.4',  letterSpacing: '0',       fontWeight: '500' }],
  'body-lg': ['1.0625rem',{ lineHeight: '1.6',  letterSpacing: '0',       fontWeight: '400' }],
  'body':    ['0.9375rem',{ lineHeight: '1.6',  letterSpacing: '0',       fontWeight: '400' }],
  'body-sm': ['0.8125rem',{ lineHeight: '1.5',  letterSpacing: '0',       fontWeight: '400' }],
  'label':   ['0.6875rem',{ lineHeight: '1',    letterSpacing: '0.1em',   fontWeight: '500' }],
  'caption': ['0.75rem',  { lineHeight: '1.4',  letterSpacing: '0.02em',  fontWeight: '400' }],
}
```

---

## 3. Spacing

Follows Tailwind defaults (4px base unit). Preferred step values:

| Token | px | Tailwind |
|-------|----|----------|
| `space-1` | 4 | `p-1 / m-1` |
| `space-2` | 8 | `p-2 / m-2` |
| `space-3` | 12 | `p-3 / m-3` |
| `space-4` | 16 | `p-4 / m-4` |
| `space-6` | 24 | `p-6 / m-6` |
| `space-8` | 32 | `p-8 / m-8` |
| `space-12` | 48 | `p-12 / m-12` |
| `space-16` | 64 | `p-16 / m-16` |
| `space-24` | 96 | `p-24 / m-24` |
| `space-32` | 128 | `p-32 / m-32` |

---

## 4. Border Radius

```ts
borderRadius: {
  'none': '0',
  'sm':   '4px',
  DEFAULT:'8px',
  'md':   '12px',
  'lg':   '16px',
  'xl':   '24px',
  'full': '9999px',   // pill buttons, badges
}
```

---

## 5. Shadows

No heavy shadows. Maximum allowed: `shadow-sm`.

```ts
boxShadow: {
  none:  'none',
  sm:    '0 1px 4px rgba(26,26,26,0.06)',
  card:  '0 2px 12px rgba(26,26,26,0.07)',
  float: '0 8px 32px rgba(26,26,26,0.10)',  // search widget, dropdowns
}
```

---

## 6. Layout

| Token | Value |
|-------|-------|
| Max content width | `max-w-7xl` (1280px) |
| Page gutter — mobile | `px-5` (20px) |
| Page gutter — tablet | `md:px-10` (40px) |
| Page gutter — desktop | `lg:px-20` (80px) |
| Section padding Y | `py-16 md:py-24` |
| Hero min-height | `min-h-[85vh]` |
| Nav height | `h-16` (64px) |

---

## 7. Motion / Transitions

```ts
transitionDuration: { DEFAULT: '200ms', slow: '400ms' }
transitionTimingFunction: { DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)' }
```

Use sparingly. All interactive state changes: `transition-all duration-200`.

---

## 8. Component Specifications

### Navbar
```
bg-anex-white border-b border-anex-border h-16
sticky top-0 z-50
```
- **Logo**: `text-label tracking-[0.15em] uppercase text-anex-charcoal`
- **Nav links**: `text-body text-anex-muted hover:text-anex-charcoal transition-colors`
- **Active link**: `text-anex-charcoal border-b border-anex-charcoal pb-px`
- **CTA button**: See "Button — Primary" below

### Button — Primary (filled pill)
```
bg-anex-charcoal text-anex-white
rounded-full px-8 py-3
text-label tracking-widest uppercase
hover:bg-anex-muted transition-colors duration-200
focus-visible:ring-2 focus-visible:ring-anex-gold focus-visible:ring-offset-2
disabled:opacity-40 disabled:cursor-not-allowed
```

### Button — Ghost (outline pill)
```
border border-anex-charcoal text-anex-charcoal
rounded-full px-8 py-3
text-label tracking-widest uppercase
hover:bg-anex-charcoal hover:text-anex-white transition-all duration-200
```

### Button — Gold accent
```
bg-anex-gold text-anex-white
rounded-full px-8 py-3
text-label tracking-widest uppercase
hover:bg-anex-gold-dark transition-colors duration-200
```

### Input — Underline (default)
```
border-0 border-b border-anex-border rounded-none bg-transparent
py-3 text-body text-anex-charcoal placeholder:text-anex-subtle
focus:outline-none focus:border-anex-charcoal focus:ring-0
transition-colors duration-200
```

### Card
```
bg-anex-white border border-anex-border rounded-2xl shadow-none
hover:shadow-card transition-shadow duration-300
overflow-hidden
```

### Badge / Pill tag
```
inline-flex items-center gap-1
bg-anex-cream text-anex-muted
rounded-full px-3 py-1
text-caption uppercase tracking-widest
```

### Divider
```
border-0 border-t border-anex-border my-8
```

### Search Widget
```
bg-anex-white rounded-2xl shadow-float
border border-anex-border
p-6 md:p-8
```
Fields use the underline input style above. Submit uses Button — Gold accent.

### Modal Overlay
```
fixed inset-0 bg-anex-overlay z-50
flex items-center justify-center
```
Modal panel: `bg-anex-white rounded-2xl shadow-float p-8 max-w-lg w-full mx-4`

---

## 9. Z-index Scale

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

## 10. Acceptance Criteria

- [ ] Zero use of default Tailwind blue/indigo/purple. All interactive elements use `anex-*` palette.
- [ ] Every text node renders in Outfit. Fallback chain: `'Outfit', 'Inter', sans-serif`.
- [ ] No `box-shadow` heavier than `shadow-card` outside modals/floats.
- [ ] All monetary values displayed with 2 decimal places (stored as integer cents in DB).
- [ ] All button variants use `rounded-full`. No square corners on interactive elements.
- [ ] Minimum touch target: 44×44px on mobile.
- [ ] Focus rings use `anex-gold` (#C8A97E), never the browser default blue.

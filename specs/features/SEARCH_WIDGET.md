# Search Widget Spec

## Status: draft

## Purpose
The primary conversion surface. Dominates the hero section of the homepage.
Must feel premium — inspired by Europcar's search bar but with Anex's luxury aesthetic.

## Fields
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Pick-up location | Autocomplete text | Yes | IATA codes + city names |
| Drop-off location | Autocomplete text | No | Defaults to pick-up if empty |
| Pick-up date | Date picker | Yes | No past dates |
| Pick-up time | Time select | Yes | 30-min increments |
| Drop-off date | Date picker | Yes | Must be ≥ pick-up date |
| Drop-off time | Time select | Yes | 30-min increments |
| Driver age | Select | Yes | Options: 18–25, 26–65, 65+ |

## Component API
```ts
interface SearchWidgetProps {
  onSearch: (params: SearchParams) => void;
  defaultValues?: Partial<SearchParams>;
  variant?: 'hero' | 'inline'; // hero = full-width overlay, inline = compact bar
}

interface SearchParams {
  pickupLocationCode: string;
  dropoffLocationCode: string;
  pickupDatetime: string;   // ISO 8601
  dropoffDatetime: string;  // ISO 8601
  driverAgeGroup: '18-25' | '26-65' | '65+';
}
```

## Behaviour
- "Same drop-off" toggle auto-mirrors pick-up location to drop-off.
- Validation fires on submit, not on blur.
- On valid submit: navigate to `/results?[SearchParams as query string]`.
- Widget state is URL-driven (read from query string on mount).

## Styling notes
- Background: `bg-anex-white/90 backdrop-blur-sm` when overlaid on hero image.
- Submit button: primary button style from DESIGN_SYSTEM.md, full-width on mobile.
- Date/time pickers use Shadcn `Popover` + `Calendar` primitives, re-skinned to anex palette.

## Acceptance criteria
- [ ] Cannot submit with pick-up date in the past.
- [ ] Cannot submit with drop-off datetime before pick-up datetime.
- [ ] URL reflects search params so results page is shareable/bookmarkable.
- [ ] Renders correctly on 375px mobile and 1440px desktop.

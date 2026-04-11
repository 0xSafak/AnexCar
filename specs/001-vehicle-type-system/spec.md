# Feature Specification: Vehicle Universal Type System

**Feature Branch**: `001-vehicle-type-system`
**Created**: 2026-04-11
**Status**: Draft
**Input**: User description: "Define a universal language for cars for the website and BE. Normalize data from TUREV API. Include fields for technical specs (ACRISS codes), imagery, supplier info, and a nested Pricing object that supports both Net and Retail rates. Ensure it aligns with a luxury B2C UI."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Traveler sees consistent vehicle cards (Priority: P1)

A traveler searches for a rental car. The results page shows vehicle cards with
accurate, uniform information — name, photo, specs, and final price — regardless
of which supplier (Yolcu360, Renticar, or Enterprise) the inventory comes from.
The traveler has no awareness of the supplier system; they see only clean,
luxury-branded vehicle cards.

**Why this priority**: This is the primary B2C conversion surface. Inconsistent
or missing vehicle data directly causes drop-off. All downstream UI components
depend on a stable, normalized vehicle shape.

**Independent Test**: Navigate to the results page for any valid search query.
Every vehicle card displays: a photo, a vehicle name, category, transmission
type, seat count, fuel policy, and a formatted price. No card shows raw
supplier codes or blank fields.

**Acceptance Scenarios**:

1. **Given** a search with results from two different suppliers, **When** the
   results page renders, **Then** all vehicle cards display the same fields in
   the same layout, with no supplier-specific data leaking into the UI.

2. **Given** a vehicle with no secondary images, **When** its card is rendered,
   **Then** a placeholder image is shown rather than a broken image element.

3. **Given** a vehicle with a limited-kilometer inclusion, **When** displayed,
   **Then** the mileage allowance is shown as a formatted value (e.g.,
   "300 km/day"); **Given** unlimited mileage, **Then** it shows "Unlimited km".

---

### User Story 2 — System normalizes multi-supplier inventory into one shape (Priority: P2)

When the platform fetches vehicle inventory from any of its three suppliers,
the raw supplier data is immediately translated into a single, canonical vehicle
record. Downstream features (search results, checkout, voucher, B2B panel) all
consume this canonical form — never the raw supplier format.

**Why this priority**: Every feature in the platform is blocked on this
normalization layer. Without it, every component would need to handle
three different data shapes, making the system unmaintainable.

**Independent Test**: Feed a raw vehicle record from each of the three
suppliers into the normalization layer. In all three cases, the output
contains the same set of fields in the same structure, with no missing
required fields and no extraneous supplier-specific fields exposed.

**Acceptance Scenarios**:

1. **Given** a raw vehicle record from Supplier A, **When** normalized,
   **Then** the output contains: a unique vehicle identifier, ACRISS code,
   human-readable name, category, seat count, transmission type, AC flag,
   luggage capacity, door count, fuel policy, cancellation policy, at least
   one image URL, supplier identification, and a pricing block.

2. **Given** a vehicle record missing an optional field (e.g., no secondary
   images), **When** normalized, **Then** the optional field is set to its
   defined default (empty array for gallery, `null` for optional strings)
   rather than causing an error.

3. **Given** a vehicle where the supplier provides a price as a decimal value,
   **When** normalized, **Then** the stored price value is an integer in cents
   (rounded to the nearest cent), with no floating-point representation.

---

### User Story 3 — Sub-agent sees vehicles with commission-adjusted pricing (Priority: P3)

A sub-agent browses the same vehicle inventory as a B2C traveler but sees
pricing that includes their commission layer. The underlying vehicle data
(specs, images, supplier) is identical; only the pricing block differs by
role. The sub-agent also sees their own commission amount per vehicle.

**Why this priority**: The B2B panel depends on the same normalized vehicle
shape. The pricing block must be designed to accommodate role-specific views
without duplicating the vehicle record.

**Independent Test**: For the same vehicle, request pricing as a TRAVELER
and as a SUBAGENT. The vehicle specs are identical. The TRAVELER sees only
the final price. The SUBAGENT sees the final price plus a visible commission
line. The management markup is never visible to either.

**Acceptance Scenarios**:

1. **Given** a sub-agent session, **When** vehicle pricing is computed,
   **Then** the commission amount is shown as a separate, clearly labelled
   line alongside the final price.

2. **Given** any session (TRAVELER or SUBAGENT), **When** the vehicle record
   is returned, **Then** the net rate (supplier cost) and management markup
   percentage are absent from the response.

---

### Edge Cases

- What happens when a supplier returns a vehicle with an unrecognized ACRISS
  code? → The vehicle is still normalized; the ACRISS code is stored as-is,
  and the human-readable category falls back to "Other".
- What happens when a supplier returns zero images? → A defined placeholder
  image URL is used for the primary image; the gallery is empty.
- What happens when the same vehicle VIN appears from two suppliers? →
  They are treated as separate vehicle records (different supplier, different
  availability, potentially different price).
- What happens when one supplier's feed is unreachable during a search? →
  Results from the remaining available suppliers are returned. A non-blocking
  notice is displayed to the user (e.g., "Results from one provider are
  temporarily unavailable"). The search is never failed outright due to a
  single supplier being down.
- What happens when pricing calculation results in a fractional cent? →
  Round half-up to the nearest integer cent. No fractional values stored.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST represent every vehicle from every supplier
  using a single, shared data shape (the canonical Vehicle record).
- **FR-002**: Every canonical Vehicle record MUST include an ACRISS
  classification code (4-character string per industry standard).
- **FR-003**: Every canonical Vehicle record MUST include a parsed breakdown
  of the ACRISS code into human-readable fields: category, vehicle type,
  transmission, and air-conditioning status.
- **FR-004**: Every canonical Vehicle record MUST include at least one image
  URL (the primary image). If the supplier provides none, a defined placeholder
  MUST be used. The gallery MUST contain at most 4 additional images. Any
  supplier images beyond this cap MUST be discarded during normalization.
- **FR-005**: Every canonical Vehicle record MUST identify its source supplier
  by a standardized code (`YOLCU360`, `RENTICAR`, `ENTERPRISE`).
- **FR-006**: The pricing block MUST contain all of the following sub-fields:
  net rate (integer cents), management markup amount (integer cents), final
  price (integer cents), display-formatted price string, and currency code.
- **FR-007**: Net rate and management markup MUST only be included in responses
  to ADMIN-role requests. TRAVELER and SUBAGENT responses MUST omit these fields.
- **FR-008**: For SUBAGENT requests, the pricing block MUST additionally include
  the sub-agent commission amount (integer cents) and the commission percentage.
- **FR-009**: All price values within the pricing block MUST be integers
  representing cents. No decimal or floating-point price values are permitted.
- **FR-010**: Vehicle technical specifications MUST include: seat count,
  transmission type (manual/automatic), air-conditioning flag, approximate
  luggage capacity (bags), door count, and fuel policy description.
- **FR-011**: The vehicle record MUST include an availability window:
  the valid pick-up and drop-off datetime range for which the price applies.
- **FR-012**: The vehicle record MUST include a cancellation policy
  description (human-readable string).
- **FR-013**: If a vehicle offers unlimited mileage, that MUST be represented
  distinctly from a numeric kilometer limit. Both cases MUST be handled.
- **FR-014**: The normalized record MUST include a unique vehicle identifier
  that is stable for the duration of a search session. This identifier is
  derived from the supplier code and the supplier's native vehicle/rate code —
  it is never a platform-generated UUID, and it is never stored in the database.
- **FR-015**: Vehicle records MUST NOT be written to the platform database.
  They are ephemeral: computed at request time from live feed data and
  discarded after the response is sent.
- **FR-016**: If one or two supplier feeds are unreachable during a search,
  the platform MUST return results from the remaining available suppliers.
  The response MUST include a machine-readable flag indicating which suppliers
  failed, so the UI can render a non-blocking availability notice.

### Key Entities

- **Vehicle**: The canonical, supplier-agnostic unit of inventory. Contains
  all fields a UI component or business-logic function needs to operate without
  touching raw supplier data.
- **VehicleSpecs**: The physical and mechanical attributes of the vehicle
  (seats, transmission, AC, luggage, doors, ACRISS code, parsed ACRISS fields).
- **VehicleImagery**: One primary display image and up to 4 ordered gallery
  images (5 total maximum). Any supplier images beyond this cap are discarded.
  Falls back to a placeholder primary image when no images are supplied.
- **SupplierInfo**: Identifies which supplier owns this inventory record:
  code, display name. Never exposes supplier-internal pricing fields to
  non-admin consumers.
- **VehiclePricing**: The complete pricing block. Fields present vary by
  consumer role (see FR-007, FR-008). All amounts in integer cents.
- **VehicleAvailability**: The datetime window and location codes for which
  this vehicle + price combination is valid.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every vehicle card in the results page displays complete
  information (name, photo, category, transmission, seats, price) with zero
  blank or undefined fields across all three suppliers.
- **SC-002**: A vehicle record from any supplier, when normalized, produces
  output with 100% of the required fields present and correctly typed —
  verified by automated contract tests.
- **SC-003**: Net rate and management markup are verifiably absent from 100%
  of TRAVELER and SUBAGENT API responses — confirmed by role-specific
  contract tests.
- **SC-004**: All price values in normalized records are integers. Zero
  floating-point price values appear in any response — verified automatically.
- **SC-005**: The UI correctly renders the unlimited-mileage label vs. a
  numeric limit label in 100% of relevant test cases.
- **SC-006**: Normalization of a vehicle record completes in under 50ms
  for any single record, as measured without network calls.
- **SC-007**: A search response MUST contain at most 50 vehicle records in
  total across all suppliers. The result set is a flat, ordered list — no
  nested pagination structure is required at the Vehicle type level.

---

## Clarifications

### Session 2026-04-11

- Q: Are Vehicle records stored in the DB or always fetched live? → A: Always fetched live from Turevweb per search. Never written to DB. (FR-014, FR-015 updated accordingly.)
- Q: If one supplier feed fails during a search, return partial results or fail entire search? → A: Return partial results from available suppliers with a non-blocking notice. Never fail the whole search due to a single supplier outage.
- Q: Is there a cap on vehicles returned per search, and are results paginated? → A: Cap at 50 vehicles total across all suppliers, returned as a flat list. No pagination at the Vehicle type level.
- Q: Canonical term for the customer-facing price — "Final Price", "Retail Price", or "Sale Price"? → A: "Final Price" (aligns with constitution formula: `finalPriceCents`). All instances of "retail price" and "final retail price" replaced.
- Q: Should gallery images be capped in the normalized record? → A: Cap at 5 total — 1 primary image + up to 4 gallery images. Supplier extras discarded.

---

## Assumptions

- Vehicle records are ephemeral — they exist only within the scope of a
  single search request and are never persisted to the platform database.
  HTTP-layer caching (short TTL) is the only permissible caching mechanism.
- Suppliers always return at least the fields required for ACRISS code,
  vehicle name, and pricing. Records missing these are treated as invalid
  and excluded from results.
- ACRISS codes follow the standard 4-character format (EDMR, CCAR, etc.).
  Non-standard codes are passed through as-is with a fallback category label.
- Currency is always one of: EUR, USD, or TRY. Multi-currency display is
  handled by a shared formatting utility, not per-vehicle logic.
- Supplier logo assets are hosted externally and referenced by URL;
  the normalized record does not embed binary image data.
- The pick-up and drop-off locations associated with a vehicle record are
  passed through from the originating search query and are not re-derived
  from the vehicle record itself.
- Gallery images are ordered by the supplier's preferred display order.
  The platform does not reorder them.

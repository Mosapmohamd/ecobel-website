# Page override — Homepage (`/`)

Overrides `MASTER.md` for the homepage only. Pattern: Hero-Centric + Social Proof (dataset "Beauty/Spa").

## Section order
1. Announcement bar (staff-managed, optional) → promo strip (free-shipping threshold, phone)
2. Sticky header
3. **Hero:** full-bleed campaign banner carousel (edge to edge, no radius), scaled at its own ~3:1
   shape — never stretched or cropped, because the copy is baked into the art. No visible control
   bar (2026-11-11): swipe on touch, ←/→ on a focused banner; autoplay pauses on hover, focus and a
   hidden tab and is off with reduced motion; a pause button appears only when a keyboard user
   tabs to it.
4. **Category navigation:** live categories with live product counts (`/catalog/categories`) +
   routines count; tiles on surface-tint with dark-teal line icons; 2 → 3 → 4/6 columns.
5. **Trust indicators:** 4 facts (shipping, natural, cash on delivery, 14-day exchange) as a hairline
   row — not boxes.
6. **All offers** — one section (`components/HomeOffers.tsx`, 2026-11-11) with a sub-group per
   type that is running: bundles, cart discounts/gifts/free shipping, routines priced below their
   products (`savings` > 0), sale-price products. Empty types are omitted; filter chips appear when
   two or more types run → **Featured products** (staff selection only; never auto-filled) →
   **Featured routines**.
7. **Brand story:** split panel — copy + seals on primary-light (mint).
8. **Reviews** (real approved reviews of featured products; hidden when none).
9. **Closing band** on brand-deep: shop CTA + routines CTA + social/contact (replaces a newsletter —
   there is no subscription endpoint; never fake one).

## Overrides
* Sections alternate canvas / white backgrounds over the sections actually shown.
* Section header: kicker (primary-ink, label-sm, letter-spaced) + headline-md/lg + optional "view all" link
  aligned to the end.
* Best sellers: the API has no sales ranking — the "featured" staff selection is labelled
  «مختارات Eco Bel», not "best sellers".

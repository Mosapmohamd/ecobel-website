# Page override — Homepage (`/`)

Overrides `MASTER.md` for the homepage only. Pattern: Hero-Centric + Social Proof (dataset "Beauty/Spa").

## Section order
1. Announcement bar (staff-managed, optional) → promo strip (free-shipping threshold, phone)
2. Sticky header
3. **Hero:** campaign banner carousel inside the page container, `radius-lg`, previous/next + slide
   position controls always reachable by keyboard; autoplay pauses on hover/focus/reduced motion.
4. **Category navigation:** live categories with live product counts (`/catalog/categories`) +
   routines count; tiles on sand with sage line icons; 2 → 3 → 4/6 columns.
5. **Trust indicators:** 4 facts (shipping, natural, cash on delivery, 14-day exchange) as a hairline
   row — not boxes.
6. **Offers & bundles** (running promotions only) → **On-offer products** → **Featured products**
   (staff selection only; never auto-filled) → **Featured routines**.
7. **Brand story:** split panel — copy + seals on sage-light.
8. **Reviews** (real approved reviews of featured products; hidden when none).
9. **Closing band** on deep ink: shop CTA + routines CTA + social/contact (replaces a newsletter —
   there is no subscription endpoint; never fake one).

## Overrides
* Sections alternate canvas / white backgrounds over the sections actually shown.
* Section header: kicker (sage, label-sm, letter-spaced) + headline-md/lg + optional "view all" link
  aligned to the end.
* Best sellers: the API has no sales ranking — the "featured" staff selection is labelled
  «مختارات Eco Bel», not "best sellers".

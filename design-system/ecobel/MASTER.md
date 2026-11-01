# EcoBel Design System — MASTER

> **LOGIC:** When building a specific page, first check `design-system/ecobel/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file. Otherwise follow the rules below.
>
> **Source of truth in code:** `frontend/src/app/globals.css` (`@theme` tokens + component classes) and
> the fonts in `frontend/src/app/layout.tsx`. Components never hardcode a hex value — add a role here and
> in `globals.css` instead.

**Project:** EcoBel storefront (ecobel-eg.com) — Egyptian skin, hair and body care, Arabic (RTL) first
**Stack:** Next.js 16.3 (App Router) · React 19.2 · Tailwind CSS 4 (`@theme`) · FastAPI catalog API
**Generated:** 2026-11-01 with UI UX Pro Max (verified domain searches — see "Provenance")

---

## 1. Brand concept — "Botanical Atelier"

EcoBel makes natural, paraben-free care made in Egypt and sold cash-on-delivery to every governorate.
The interface should feel like a calm, well-lit apothecary shelf: warm ivory paper, ink-black type,
a deep sage that says *botanical*, and clay for anything that saves money. The **products carry the
colour** (their bottles are magenta, blue, purple and green) — the UI stays quiet around them.

* **Visual direction:** Editorial minimalism × Nature Distilled. Generous whitespace, a strong serif
  display face, hairline rules instead of boxes, photography on soft sand surfaces.
* **Voice:** warm Egyptian Arabic addressing the customer (feminine), short and concrete.
* **Not:** glassmorphism, neumorphism, gradients as decoration, neon, emoji, pastel-pink "beauty" clichés.

### Directions explored

| Direction | Verdict | Why |
|---|---|---|
| Premium Beauty (pink/lavender — dataset "Beauty/Spa/Wellness") | Rejected | Generic, competes with the magenta/purple bottles, foreground `#831843` reads purple not neutral |
| Modern Luxury (black + gold — dataset "Luxury/Premium Brand", "E-commerce Luxury") | **Adopted for actions/ink** | Near-black actions are the clearest "buy" signal and let product colour lead |
| Editorial Minimalism (dataset "Minimalism & Swiss Style") | **Adopted for layout** | Whitespace, clear type hierarchy, grid, minimal shadows — low performance and accessibility risk |
| Soft Organic (dataset "Nature Distilled") | **Adopted for warmth** | Ivory/sand/olive/terracotta; dataset lists it for "Wellness brands … spa/beauty"; matches the sage of the routines banner |
| Clean E-commerce (dataset "E-commerce" → "Vibrant & Block-based") | Rejected | Energetic/playful — wrong register for skincare |
| Liquid Glass / Glassmorphism (generator's combined pick) | Rejected | Apple-platform chrome; blur and translucency conflict with the brief |

---

## 2. Colour

All pairs measured (WCAG 2.x relative luminance). Body text ≥ 4.5:1, large text/UI ≥ 3:1.

### Brand & actions

| Role | Token | Hex | Use | Contrast |
|---|---|---|---|---|
| Primary (action) | `--color-primary` | `#1F1C18` | Primary buttons, selected chips, active pagination, count badges | white on it 16.97:1 |
| On primary | `--color-on-primary` | `#FFFFFF` | Text/icons on primary | — |
| Primary hover | `--color-primary-dark` | `#3A352F` | Hover/pressed fill; focus ring | white 12.1:1 |
| Primary light | `--color-primary-light` | `#EFE9DF` | Hover tints for quiet controls | — |
| Brand sage (text) | `--color-primary-ink` | `#4A5740` | Links, active nav, kickers, brand-hue text | 7.7 white / 7.3 canvas |
| Sage | `--color-sage` | `#56644A` | Icons, botanical accents, "in stock" mark | 6.3 white |
| Sage light | `--color-sage-light` | `#E7EBDF` | Brand tint panels, icon tiles | ink 14.0 |
| Clay (offers) | `--color-clay` | `#9A4A2A` | Sale price, discount text, offer kicker | 6.2 white / 5.9 canvas |
| Clay light | `--color-accent` | `#F6E6DC` | Offer/discount badge fill (with `--color-on-accent`) | clay 5.1 |
| On accent | `--color-on-accent` | `#7A3A20` | Text on clay-light | 7.2 |
| Deep panel | `--color-brand-deep` | `#1F1C18` | Footer, closing band | white 16.97 |
| Rating | `--color-rating` | `#8F5A0B` | Star ratings (dataset gold `#A16207`, deepened) | 5.8 white |

### Surfaces & lines

| Role | Token | Hex | Use |
|---|---|---|---|
| Canvas | `--color-canvas` | `#FBF8F3` | Page background (warm ivory) |
| Surface | `--color-surface` | `#FFFFFF` | Cards, header, inputs, dialogs |
| Surface tint | `--color-surface-tint` | `#F4EEE5` | Sand: product image wells, alternating sections, quiet panels |
| Surface muted | `--color-surface-muted` | `#ECE4D8` | Skeletons, neutral chips, inactive toggles |
| Line | `--color-line` | `#E6DED2` | Hairlines, card borders, dividers |
| Line strong | `--color-line-strong` | `#8C8273` | Input borders that must be seen (3.8:1, ≥ 3:1 non-text) |

### Text

| Role | Token | Hex | Contrast (canvas / white / sand) |
|---|---|---|---|
| Ink | `--color-ink` | `#1F1C18` | 16.0 / 17.0 / 14.7 |
| Ink secondary | `--color-ink-secondary` | `#4A4540` | 8.9 / 9.5 / 8.2 |
| Ink muted | `--color-ink-muted` | `#6B645C` | 5.5 / 5.8 / 5.05 (4.6 on surface-muted) |

### Semantic (kept apart from brand hues; always paired with an icon or text)

| Role | Hex | Contrast on white |
|---|---|---|
| Success | `#2F6B3A` (`--color-success`), strong `#24552D` | 6.4 |
| Warning | `#8A5300` | 6.3 |
| Error | `#B3261E` | 6.5 |
| Info | `#2B5C9E` | 6.7 |
| Sale price | `--color-sale` = clay `#9A4A2A` + strike-through regular price | 6.2 |

**Rules:** one action colour (ink). Clay is never a button. Sage is never a large fill behind body
text except `sage-light`. Colour never carries meaning alone (badges have words, states have icons).

---

## 3. Typography

| Role | Arabic | Latin | Weights | Source |
|---|---|---|---|---|
| Display / headings | **Noto Naskh Arabic** | **Playfair Display** | 500, 600, 700 | Dataset pairings "Arabic Elegant" (Naskh) + "Classic Elegant" (Playfair — "luxury … beauty … high-end e-commerce") |
| Body / UI | **IBM Plex Sans Arabic** | (same family, full Latin) | 400, 500, 600, 700 | google-fonts dataset: arabic + latin, 7 weights, popularity #109 |

* Loaded with `next/font/google` (self-hosted, `display: swap`), per the Next.js stack rule.
* The display stack is `Playfair Display, Noto Naskh Arabic, serif`: Playfair has no Arabic glyphs, so
  Arabic falls through to Naskh while Latin product names ("Urea Cream") get Playfair. Arabic-Indic
  digits (`ar-EG`) come from Naskh/Plex.
* Mixed text: English product names and phone numbers are wrapped with `dir="auto"` / `dir="ltr"`.
* Body text 16px minimum on mobile (`readable-font-size`), line-height 1.7 for Arabic body
  (Arabic needs more leading than Latin), 1.3–1.4 for Naskh headings.

### Type scale (`text-*` utilities)

| Token | Size / line-height | Use |
|---|---|---|
| `display` | 3.5rem / 1.25 (mobile: `headline-lg`) | Hero headline |
| `headline-lg` | 2.5rem / 1.3 | Page titles (desktop) |
| `headline-md` | 1.875rem / 1.35 | Section titles, page titles (mobile) |
| `headline-sm` | 1.375rem / 1.4 | Card group titles, prices on PDP |
| `title` | 1.125rem / 1.5 | Card titles |
| `body-lg` | 1.0625rem / 1.85 | Lead paragraphs |
| `body` | 1rem / 1.7 | Body |
| `body-sm` | 0.875rem / 1.65 | Secondary copy, meta |
| `label-lg` | 0.9375rem / 1.4 | Buttons, nav |
| `label` | 0.8125rem / 1.4 | Chips, field labels |
| `label-sm` | 0.75rem / 1.45 | Badges, kickers (never body) |

Weights: headings 600–700 (Naskh), body 400, UI labels 500–600, buttons 600.

---

## 4. Spacing, layout, breakpoints

* **Scale:** 4pt — 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 88.
* **Container:** `.page-container` max-width 1320px; inline padding 20px → 32px (≥768) → 48px (≥1024).
* **Section rhythm:** `.section` 56px block padding → 88px at ≥1024px.
* **Breakpoints (Tailwind):** base 0–639 (test at **375**), `sm` 640, `md` **768**, `lg` **1024**,
  `xl` 1280, `2xl` 1536 (test at **1440**). Mobile first.
* **Grids:** product grid 2 columns from 360px, 3 at `md`, 4 at `lg`; gap 16 → 24 (row gap 32 on desktop).
* **z-index:** content 0 · sticky header 40 · dropdowns 50 · drawers/dialogs 60 · toasts 70 · skip link 100.
* Sticky header height is reserved with `scroll-padding-top` so focused fields are never hidden
  (WCAG 2.2 *Focus Not Obscured*).

## 5. Shape & elevation

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | 4px | Badges |
| `--radius-sm` | 8px | Buttons, inputs, small tiles |
| `--radius-md` | 14px | Cards, image frames, panels |
| `--radius-lg` | 24px | Feature panels, hero frame, dialogs |
| `--radius-full` | 9999px | Chips, icon buttons, count badges |

| Shadow | Value | Use |
|---|---|---|
| `--shadow-soft` | `0 1px 2px rgb(31 28 24 / .05)` | Resting cards (optional) |
| `--shadow-raised` | `0 10px 30px -12px rgb(31 28 24 / .18)` | Card hover, dropdowns, sticky header once scrolled |
| `--shadow-overlay` | `0 24px 60px -20px rgb(31 28 24 / .35)` | Dialogs, drawers |

Hairline borders do most of the separating; shadows are reserved for things that float.

## 6. Components

### Buttons (`.btn` + variant)
| Variant | Fill / text | Hover | Use |
|---|---|---|---|
| `.btn-primary` | ink / white | `primary-dark` | The one main action per view (add to cart, checkout, submit) |
| `.btn-secondary` | transparent / ink, 1px ink border | sand fill | Secondary actions |
| `.btn-quiet` | transparent / ink | sand fill | Tertiary, toolbar |
| `.btn-on-dark` | ivory / ink | white | Primary on the deep panel |
| `.btn-outline-on-dark` | transparent / ivory, ivory border | 10% ivory fill | Secondary on the deep panel |
| `.btn-danger` | error / white | darker | Destructive |

Height 48px (`.btn-sm` 44px — still ≥ 24px WCAG target and 44px touch), radius 8px, label 15px/600,
icon gap 8px, `cursor:pointer`, disabled = 45% opacity + `not-allowed`, loading = disabled + label
change ("جاري…"). Focus: 2px canvas gap + 2px ink ring (3:1+ on every surface).

### Inputs (`.field`, `.input`)
48px tall, 8px radius, 1px `line-strong` border, white fill, 16px text (prevents iOS zoom). Label
above (never placeholder-only), 13px/600. Focus: ink border + 3px sand halo. Error: error border +
message below with `role="alert"` and `aria-describedby`.

### Cards
* **Product card:** no box. Image well on sand, radius 14px, **4:5 portrait**, `object-fit: cover`;
  wishlist button top-start; one status badge top-end (out of stock › discount › low stock).
  Below: category (label-sm, muted) → name (display font, 2 lines) → offer title / promo chips →
  price row (sale price in clay + struck regular price) → full-width "add" button.
* **Panel card (`.card`):** white, 1px line, radius 14px; hover adds `shadow-raised` only when the
  whole card is a link.
* **Routine card:** panel card with 3-up product thumbnails, numbered steps, total + savings.

### Chips (`.chip`)
Pill, 40px tall, 1px line; selected = ink fill + white text + `aria-current`/`aria-pressed`.
Collections wrap (desktop) or scroll horizontally with visible edge padding (mobile) — never clipped.

### Badges (`.badge`)
4px radius, 12px/600. Tones: `badge-sale` (clay-light/on-accent), `badge-neutral` (white + line),
`badge-sage` (sage-light/primary-ink), `badge-ink` (ink/white).

### Dialogs & drawers
White, radius 24px (dialog) / 0 on the attached edge (drawer), `shadow-overlay`, ink 40% backdrop
(no blur). Focus moves in, Escape closes, focus returns to the trigger.

### Navigation
Sticky white header with a hairline; logo at the start (right), primary nav centred on ≥1280px,
search + wishlist + cart + account at the end. Below 1280px a menu button opens a full-height
sheet. Active link = sage text + 2px underline. Counts announced in the link label.

### Footer
Deep ink panel, ivory text (11:1+), 4 columns → 2 → 1. Brand + social, shop links, categories
(live), contact + payment.

## 7. Product imagery

* Product photos are packshots on white/transparent: always on a **sand (`surface-tint`) well**, 4:5
  in grids, 1:1 in the gallery main view and cart thumbnails; `object-fit: cover` for grids, `contain`
  on the product page so labels are never cropped.
* Always `next/image` with accurate `sizes`; only the LCP image is preloaded; others lazy.
* Missing image → the brand mark at 16% on sand (never a fake product graphic).
* Campaign banners (`/public/hero`) are finished art with baked-in copy → shown whole (no overlaid
  text), framed with `radius-lg` inside the page container.

## 8. Iconography

The project's own inline SVG set (`components/Icon.tsx`, Lucide-style outline, 24px grid,
`currentColor`), stroke **1.6**. Decorative icons beside text are `aria-hidden`; icon-only
buttons have an `aria-label`. Directional icons (arrows/chevrons) point **left for "forward"** in RTL.
No emoji anywhere.

## 9. Motion

| Interaction | Duration | Easing | Property |
|---|---|---|---|
| Hover colour/border | 150ms | ease-out | colour, background, border |
| Card image hover | 400ms | ease-out | `transform: scale(1.03)` (pointer devices only) |
| Dropdown / toast in | 200ms | `cubic-bezier(.22,.61,.36,1)` | opacity, transform |
| Dialog in | 220ms | same | opacity, transform |
| Hero banner slide | 700ms | same | transform |

Max 1–2 animated elements per view; transform/opacity only; autoplay pauses on hover/focus/hidden
tab. `prefers-reduced-motion: reduce` → no slide/scale/pulse animation (static final states).

## 10. Accessibility rules

* WCAG 2.2 AA: contrast as above; visible focus on every control; skip link; landmarks (`header`,
  `nav` with labels, `main`, `footer`); one `h1` per page, no skipped levels.
* Pointer targets ≥ 44×44px for primary controls (min 24×24 for inline ones).
* Forms: visible labels, errors next to the field (`aria-describedby`, `role="alert"`), inline
  validation on blur, submit feedback (loading → success/error).
* Carousel: pause on hover/focus, previous/next buttons, slide position announced, no autoplay with
  reduced motion.
* Live counts (cart, results) announced via `role="status"`.
* RTL: `html[dir=rtl]`; layout uses logical properties (`ms/me/ps/pe/start/end`, `inset-inline`);
  numbers, prices and English names isolated with `dir="ltr"`/`dir="auto"`.
* Currency: `egp(n)` → Arabic-Indic digits + «ج.م» (`١٬٢٥٠ ج.م`) everywhere.

## 11. Anti-patterns (do not use)

Glassmorphism/backdrop blur as decoration · gradients as decoration · emoji icons · colour-only
status · placeholder-only labels · more than one primary button per view · hover-only actions ·
text under 12px · raw hex in components · animating width/height/top/left · auto-advancing content
without pause · oversized empty hero sections · decorative elements that compete with products.

## 12. Pre-delivery checklist

- [ ] No emoji icons; icons from `Icon.tsx`
- [ ] `cursor-pointer` + hover state on everything clickable (150–300ms)
- [ ] Text contrast ≥ 4.5:1 (light mode only — the store has no dark mode)
- [ ] Visible focus ring; focus never hidden by the sticky header
- [ ] `prefers-reduced-motion` respected
- [ ] Checked at 375 / 768 / 1024 / 1440; no horizontal scroll
- [ ] Arabic RTL alignment, mixed Arabic/English, EGP formatting
- [ ] Live API data only — no hardcoded counts, prices or availability

---

## Provenance (UI UX Pro Max searches, 2026-11-01)

| Query | Domain | Result used |
|---|---|---|
| `beauty skincare ecommerce premium natural` | `--design-system` | Rejected (Liquid Glass + luxury palette + Playfair/Inter) — kept only palette + Playfair; retried below |
| `nature distilled skincare wellness` / `organic beauty skincare shop` / `editorial beauty ecommerce` | `--design-system` (variance 4, motion 3, density 4) | Rejected (Soft UI + pink/lavender; Vibrant & Block-based) — not persisted |
| `beauty skincare cosmetics` | product | Beauty/Spa: Hero-Centric + Social Proof pattern |
| `editorial minimalism luxury`, `clean ecommerce minimal` | style | Minimalism & Swiss Style (layout) |
| `soft organic natural` | style | **Nature Distilled** (warmth, palette) |
| `luxury cosmetics premium` | color | **Luxury/Premium**: `#1C1917` ink, `#A16207` gold, `#FAFAF9` bg |
| `beauty skincare natural`, `organic wellness botanical` | color | Pink/lavender, florist green — rejected |
| `arabic` | typography | **Arabic Elegant**: Noto Naskh Arabic + Noto Sans Arabic |
| `elegant beauty editorial` | typography | **Classic Elegant**: Playfair Display + Inter |
| `arabic sans body` | google-fonts | **IBM Plex Sans Arabic** (chosen over Noto Sans Arabic for its Latin) |
| `Hero-Centric Social Proof` | landing | Hero + Testimonials + CTA; carousel needs pause/prev/next |
| `product grid filter sort`, `add to cart feedback`, `checkout form validation`, `focus not obscured`, `image aspect ratio layout shift`, `carousel auto rotation`, `touch target size`, `sticky header`, `skeleton loading`, `reduced motion`, `product card hover` | ux | Rules in §4, §6, §9, §10 |
| `image optimization`, `font loading`, `server components`, `suspense streaming` | stack nextjs | `next/image`, `next/font`, server-first data |
| `rtl bidirectional`, `right-to-left language localization` | ux | **No dataset match** — RTL rules in §10 are general guidance |
| `ecommerce product showcase` (landing), `ecommerce` (icons) | — | **No dataset match** |

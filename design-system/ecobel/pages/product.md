# Page override — Product details (`/products/[id]`)

* Two columns ≥1024px: gallery (start, 7/12) + buy box (end, 5/12, sticky under the header).
  Mobile: gallery → buy box → details.
* Gallery: main image 1:1 on sand, `object-fit: contain`, thumbnails row; previous/next buttons;
  only the first image preloaded.
* Buy box order: category link → h1 (display font) → rating summary (when reviews exist) → price
  (headline, clay when on offer + struck regular price + % off badge) → offer title → stock status
  with icon + words → quantity stepper (44px buttons, bounded by `max_quantity`) → primary
  "add to cart" (full width) + wishlist (secondary icon button) → trust bullets (COD, shipping,
  exchange) → product offers/bundles.
* Description: rich text in a readable column (max ~70ch); usage/ingredients appear only when the
  description contains them (no invented fields).
* Related products (same category) then reviews.

# Page override — Cart & checkout (`/cart`, `/checkout` → cart)

* Two columns ≥1024px: lines (8/12) + summary (4/12, sticky). Mobile: summary after lines, with the
  checkout button repeated at the bottom.
* Line: 1:1 thumbnail on sand (88px), name (display font) + offer title, unit price, quantity
  stepper, line total, remove (icon button with label). Bundles keep their grouped card.
* Summary: subtotal, discounts (clay, with offer names), shipping (server quote), free-shipping
  progress when below the threshold, total (headline-sm), primary checkout button.
* Checkout form: one column, visible labels, 48px inputs, inline errors, governorate select,
  cash-on-delivery as the (only) payment option shown as a selected card, submit shows loading.
* Totals, shipping and discounts always come from the server quote — never computed in the UI.
* Order confirmation: success icon, order number (LTR isolated), next steps, track link.

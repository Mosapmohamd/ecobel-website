/** For promotional copy only ("free shipping over …"). The cart and
 * checkout use the server's own figure (the quote's free_shipping_threshold,
 * from backend app/checkout.py) — keep the two in step. */
export const FREE_SHIPPING_THRESHOLD = 1000;

/** Store contact details — the one place they are written. */
export const SITE_CONTACT = {
  phone: '01508582006',
  /** E.164 form for tel: links. */
  phoneHref: 'tel:+201508582006',
  address: 'المعادي، القاهرة',
  social: {
    facebook: 'https://facebook.com/ecobel.eg',
    instagram: 'https://instagram.com/ecobel.eg',
    tiktok: 'https://tiktok.com/@ecobel.eg',
  },
} as const;

/** Running cart offers shown on the homepage (the rest: «كل العروض»). */
export const HOME_PROMOTIONS_SHOWN = 6;

/** Formats an EGP amount the same way everywhere ("١٬٢٥٠ ج.م"). The
 * non-breaking space keeps the amount and the currency on one line. */
export const egp = (n: number) => `${n.toLocaleString('ar-EG')}\u00A0ج.م`;

/** Any other number shown to customers (counts, ratings, days), in the same
 * Arabic-Indic digits as prices. Phone numbers, order numbers and codes stay
 * as typed so they can be dialled and copied. */
export const arNum = (n: number, fractionDigits?: number) =>
  n.toLocaleString('ar-EG', fractionDigits === undefined ? undefined : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });

/** sessionStorage key for "promo bar dismissed this session" (read by an
 * inline script in the root layout before first paint, and by PromoBar). */
export const PROMO_DISMISS_KEY = 'ecobel_promo_dismissed';

/** How many on-offer products the homepage shows. */
export const HOME_OFFERS_SHOWN = 8;

/** Routines priced below their products shown in the homepage offers. */
export const HOME_ROUTINE_OFFERS_SHOWN = 3;

/** Routines are their own catalog section, with their own pages. */
export const ROUTINES_PATH = '/routines';
export const ROUTINES_LABEL = 'الروتينات';

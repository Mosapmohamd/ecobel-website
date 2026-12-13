import { flushSync } from 'react-dom';

/** Motion helpers for the storefront (design-system/ecobel/MASTER.md, motion
 * rules): short, transform/opacity only, and nothing at all when the visitor
 * asks the system for reduced motion. Every helper degrades to "just do it"
 * when a browser lacks the API. Client-side only. */

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

/** Runs a React state update inside a View Transition, so elements that
 * carry a `view-transition-name` (e.g. product cards in a filtered grid)
 * glide to their new places. Without browser support, or with reduced
 * motion, the update simply happens. */
export function withViewTransition(update: () => void): void {
  const doc = (typeof document !== 'undefined' ? document : null) as ViewTransitionDocument | null;
  if (!doc?.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  try {
    doc.startViewTransition(() => flushSync(update));
  } catch {
    update();
  }
}

/** Event that opens the cart drawer (components/CartDrawer.tsx). */
export const CART_DRAWER_EVENT = 'ecobel:open-cart-drawer';

export function openCartDrawer(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CART_DRAWER_EVENT));
}

/** A small "pop" on the header cart icon (marked `data-cart-target`). */
export function bumpCartIcon(): void {
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const target = document.querySelector<HTMLElement>('[data-cart-target]');
  target?.animate?.(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
    { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
}

/** Add-to-cart feedback: a copy of the product photo arcs from the clicked
 * button to the header cart icon, then the icon pops. Looks for the photo in
 * the nearest `[data-fly-source]` (or <article>) around the button. */
export function flyToCart(source: Element | null): void {
  if (typeof document === 'undefined') return;
  const target = document.querySelector<HTMLElement>('[data-cart-target]');
  if (!source || !target || prefersReducedMotion() || typeof source.getBoundingClientRect !== 'function') {
    bumpCartIcon();
    return;
  }
  const holder = source.closest('[data-fly-source], article') ?? source;
  const img = holder.querySelector('img');
  const from = (img ?? source).getBoundingClientRect();
  const to = target.getBoundingClientRect();
  // Off-screen target (e.g. the header scrolled out on some layouts): just pop.
  if (to.bottom < 0 || to.top > window.innerHeight) {
    bumpCartIcon();
    return;
  }

  const size = 64;
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    zIndex: '90',
    pointerEvents: 'none',
    width: `${size}px`,
    height: `${size}px`,
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    borderRadius: '18px',
    background: 'var(--color-surface-tint)',
    boxShadow: 'var(--shadow-raised)',
    overflow: 'hidden',
  } satisfies Partial<CSSStyleDeclaration>);
  if (img?.currentSrc || img?.src) {
    const copy = document.createElement('img');
    copy.src = img.currentSrc || img.src;
    copy.alt = '';
    Object.assign(copy.style, { width: '100%', height: '100%', objectFit: 'contain' });
    ghost.appendChild(copy);
  }
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const done = () => {
    ghost.remove();
    bumpCartIcon();
  };
  if (typeof ghost.animate !== 'function') {
    done();
    return;
  }
  const flight = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(.75)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0.35 },
    ],
    { duration: 720, easing: 'cubic-bezier(.45,0,.7,.5)', fill: 'forwards' },
  );
  flight.onfinish = done;
  flight.oncancel = done;
}

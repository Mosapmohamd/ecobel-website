'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useCart, type CartBundleLine, type CartLine } from '@/lib/cart';
import { useToast } from '@/lib/toast';
import { egp, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { CART_DRAWER_EVENT } from '@/lib/motion';
import ProductImage from './ProductImage';
import Icon from './Icon';

const CLOSE_MS = 280;

/** Slide-out cart (opened from the header bag icon and the "added to cart"
 * toast). Every price, total and the free-shipping figure come from the
 * server's quote — the same numbers the /cart page and checkout use.
 * Editing lines here changes the real cart. The full cart page stays the
 * place for coupons, cities and checkout details. */
export default function CartDrawer() {
  const {
    lines, bundles, count, quote, quoting, quoteError, retryQuote,
    setQuantity, remove, restore, removeBundle, restoreBundle,
  } = useCart();
  const toast = useToast();
  const [state, setState] = useState<'closed' | 'open' | 'closing'>('closed');
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setState((s) => (s === 'open' ? 'closing' : s));
    setTimeout(() => {
      setState((s) => (s === 'closing' ? 'closed' : s));
      openerRef.current?.focus?.({ preventScroll: true });
    }, CLOSE_MS);
  }, []);

  // Opened by an event, so any component can open it without a shared context.
  useEffect(() => {
    const onOpen = () => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setState('open');
    };
    window.addEventListener(CART_DRAWER_EVENT, onOpen);
    return () => window.removeEventListener(CART_DRAWER_EVENT, onOpen);
  }, []);

  // While open: no page scroll behind it, Escape closes, focus moves in and stays in.
  useEffect(() => {
    if (state !== 'open') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [state, close]);

  if (state === 'closed') return null;

  const quoteLines = quote?.lines ?? [];
  const lineInfo = (productId: string) => quoteLines.find((l) => l.product_id === productId);
  const subtotal = quote?.subtotal ?? 0;
  const threshold = quote?.free_shipping_threshold ?? FREE_SHIPPING_THRESHOLD;
  const net = subtotal - (quote?.promotion_discount ?? 0) - (quote?.discount ?? 0);
  const freeShipping = !!quote && (net >= threshold || (quote.shipping_discount ?? 0) > 0);
  const progress = freeShipping ? 100 : threshold ? Math.min(100, Math.round((Math.max(0, net) / threshold) * 100)) : 0;
  const empty = lines.length === 0 && bundles.length === 0;

  function removeLine(line: CartLine, name: string) {
    const index = lines.findIndex((l) => l.productId === line.productId);
    remove(line.productId);
    toast.show(`تم حذف ${name} من السلة`, { tone: 'info', action: { label: 'تراجع', onClick: () => restore(line, index) }, duration: 6000 });
  }
  function removeBundleLine(bundle: CartBundleLine, name: string) {
    const index = bundles.findIndex((b) => b.key === bundle.key);
    removeBundle(bundle.key);
    toast.show(`تم حذف ${name} من السلة`, { tone: 'info', action: { label: 'تراجع', onClick: () => restoreBundle(bundle, index) }, duration: 6000 });
  }

  return (
    <div className="cart-drawer fixed inset-0 z-[60]" data-state={state}>
      <button type="button" className="cart-drawer-scrim absolute inset-0 w-full" aria-label="إغلاق السلة" tabIndex={-1} onClick={close} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="cart-drawer-panel absolute inset-y-0 left-0 flex w-[min(420px,92vw)] flex-col bg-surface"
        // Following any link inside (checkout, a product, the full cart) closes it.
        onClick={(e) => (e.target as HTMLElement).closest('a') && setState('closed')}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 id="cart-drawer-title" className="font-body text-headline-sm font-bold">
            السلة {count > 0 && <span className="text-body font-medium text-ink-muted tabular">({count.toLocaleString('ar-EG')})</span>}
          </h2>
          <button type="button" className="icon-btn bg-surface-tint" aria-label="إغلاق السلة" onClick={close} data-autofocus>
            <Icon name="close" size={20} />
          </button>
        </div>

        {!empty && (
          <div className="bg-surface-tint px-5 py-4" aria-live="polite">
            <p className="text-label-lg font-semibold text-ink">
              {!quote ? (
                'جاري حساب الشحن…'
              ) : freeShipping ? (
                <span className="inline-flex items-center gap-1.5 text-success"><Icon name="check" size={16} strokeWidth={2.4} />طلبك شحنه مجاني</span>
              ) : (
                <>
                  باقي <strong className="text-primary-ink tabular">{egp(Math.max(0, threshold - net))}</strong> على الشحن المجاني
                </>
              )}
            </p>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
              <div className="cart-ship-fill h-full rounded-full" style={{ width: `${progress}%`, background: freeShipping ? 'var(--color-success)' : 'var(--color-primary)' }} />
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto px-5 ${quoting ? 'opacity-70 transition-opacity' : ''}`} aria-busy={quoting}>
          {empty ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-tint text-primary-ink">
                <Icon name="bag" size={28} />
              </span>
              <p className="text-title font-semibold">السلة فاضية</p>
              <p className="text-body-sm text-ink-muted">ضيفي منتج وهتلاقيه هنا.</p>
              <Link href="/products" className="btn btn-primary btn-sm mt-2">تسوقي المنتجات</Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {lines.map((line) => {
                const info = lineInfo(line.productId);
                const product = info?.product ?? null;
                const name = product?.name ?? 'منتج';
                const max = product?.max_quantity ?? 99;
                return (
                  <li key={line.productId} className="cart-line flex gap-3.5 py-4">
                    <Link href={`/products/${line.productId}`} className="relative h-[84px] w-[68px] flex-none overflow-hidden rounded-md bg-surface-tint">
                      {product ? <ProductImage src={product.image_url} alt="" fit="contain" sizes="68px" /> : null}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/products/${line.productId}`} className="line-clamp-2 text-label-lg font-semibold leading-snug hover:text-primary-ink">
                          {product ? name : <span className="inline-block h-4 w-32 animate-pulse rounded bg-surface-muted" />}
                        </Link>
                        <button type="button" className="icon-btn -mt-2 -ml-2 h-9 w-9 text-ink-muted" aria-label={`حذف ${name} من السلة`} onClick={() => removeLine(line, name)}>
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                      {info?.issue && (
                        <p className="text-label-sm text-error">
                          {info.issue === 'insufficient_stock' ? 'الكمية المتاحة أقل من المطلوب' : info.issue === 'out_of_stock' ? 'نفد من المخزون' : 'المنتج غير متاح حاليًا'}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-full bg-surface-tint">
                          <button type="button" className="icon-btn h-9 w-9" aria-label={`زيادة كمية ${name}`} disabled={line.quantity >= max} onClick={() => setQuantity(line.productId, line.quantity + 1)}>
                            <Icon name="plus" size={14} />
                          </button>
                          <span className="w-7 text-center text-label-lg font-semibold tabular" aria-live="polite">{line.quantity.toLocaleString('ar-EG')}</span>
                          <button type="button" className="icon-btn h-9 w-9" aria-label={`تقليل كمية ${name}`} disabled={line.quantity <= 1} onClick={() => setQuantity(line.productId, line.quantity - 1)}>
                            <Icon name="minus" size={14} />
                          </button>
                        </div>
                        <span className="text-label-lg font-bold tabular">{info ? egp(info.line_total) : '…'}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
              {bundles.map((bundle, i) => {
                const priced = quote?.bundles?.[i];
                const name = priced?.name ?? 'عرض مجمّع';
                return (
                  <li key={bundle.key} className="cart-line flex items-center gap-3.5 py-4">
                    <span className="flex h-[84px] w-[68px] flex-none items-center justify-center rounded-md bg-primary-light text-primary-ink">
                      <Icon name="tag" size={22} />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="line-clamp-2 text-label-lg font-semibold">{name}</span>
                      <span className="text-label-sm text-ink-muted">
                        {bundle.quantity.toLocaleString('ar-EG')} × عرض · {bundle.items.reduce((n, it) => n + it.quantity, 0).toLocaleString('ar-EG')} منتجات
                      </span>
                      <span className="text-label-lg font-bold tabular">{priced ? egp(priced.total) : '…'}</span>
                    </div>
                    <button type="button" className="icon-btn h-9 w-9 self-start text-ink-muted" aria-label={`حذف ${name} من السلة`} onClick={() => removeBundleLine(bundle, name)}>
                      <Icon name="trash" size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {quoteError && (
            <div role="alert" className="notice notice-error my-4 flex items-center justify-between gap-3">
              <span>{quoteError}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={retryQuote}>حاولي تاني</button>
            </div>
          )}
        </div>

        {!empty && (
          <div className="flex flex-col gap-3 border-t border-line px-5 py-4">
            <div className="flex items-baseline justify-between">
              <span className="text-body text-ink-secondary">المجموع</span>
              <span className="text-title font-bold tabular">{quote ? egp(subtotal) : '…'}</span>
            </div>
            <p className="text-label-sm text-ink-muted">الشحن والكوبون بيتحسبوا في الخطوة الجاية · الدفع عند الاستلام</p>
            <Link href="/checkout" className="btn btn-primary w-full">إتمام الطلب</Link>
            <Link href="/cart" className="btn btn-quiet btn-sm w-full">عرض السلة كاملة</Link>
          </div>
        )}
      </div>
    </div>
  );
}

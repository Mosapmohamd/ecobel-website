'use client';

import Link from 'next/link';
import type { Product } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import { useToast } from '@/lib/toast';
import { pixel } from '@/lib/analytics';
import { egp } from '@/lib/constants';
import { flyToCart, openCartDrawer } from '@/lib/motion';
import ProductImage from './ProductImage';
import Icon from './Icon';
import OfferTitle from './OfferTitle';
import { PromotionChips } from './PromotionBadges';

/** The one product tile — catalog, offers, featured, related and wishlist.
 * Price and offer come from the server (`product.price` / `product.offer`).
 * Layout: design-system/ecobel/MASTER.md §6 "Product card". */
export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const wished = has(product.id);
  const outOfStock = product.max_quantity === 0;
  const onOffer = product.price < product.original_price;
  const percentOff = onOffer && product.original_price > 0 ? Math.round((1 - product.price / product.original_price) * 100) : 0;
  const href = `/products/${product.id}`;

  return (
    <article className="product-card group relative flex flex-col h-full" data-fly-source>
      <div className="relative">
        <Link href={href} className="block rounded-md" tabIndex={-1} aria-hidden="true">
          <div className="product-card-well relative aspect-[4/5] overflow-hidden rounded-md bg-surface-tint">
            <div className={`zoom-on-hover absolute inset-0 ${outOfStock ? 'opacity-60' : ''}`}>
              <ProductImage
                src={product.image_url}
                alt=""
                fit="contain"
                sizes="(max-width: 359px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 300px"
              />
            </div>
          </div>
        </Link>
        {/* One status badge, in priority order. Out-of-stock products are
            listed too (never hidden) — said up front. */}
        {outOfStock ? (
          <span className="absolute top-3 right-3 badge bg-surface text-ink border border-line">نفد من المخزون</span>
        ) : percentOff > 0 ? (
          <span className="absolute top-3 right-3 badge bg-accent text-on-accent tabular">خصم {percentOff.toLocaleString('ar-EG')}٪</span>
        ) : product.stock_status === 'low' ? (
          <span className="absolute top-3 right-3 badge bg-surface text-warning border border-line">كمية محدودة</span>
        ) : null}
        <button
          type="button"
          aria-label={wished ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} للمفضلة`}
          aria-pressed={wished}
          onClick={() => {
            toggle(product.id);
            // Removal is the one that can surprise (e.g. the card vanishes
            // from the wishlist page) — offer an undo.
            if (wished) {
              toast.show('اتشال المنتج من المفضلة', { tone: 'info', action: { label: 'تراجع', onClick: () => toggle(product.id) } });
            }
          }}
          className={`icon-btn absolute top-2 left-2 !bg-surface shadow-soft hover:!bg-surface-muted ${wished ? 'text-sale' : 'text-ink'}`}
        >
          <Icon name="heart" size={19} style={{ fill: wished ? 'currentColor' : 'none' }} />
        </button>
      </div>

      <div className="pt-4 flex flex-col flex-1">
        {product.category_name && <div className="text-label-sm font-medium text-ink-muted">{product.category_name}</div>}
        <h3 className="mt-1 font-display text-title font-semibold leading-snug line-clamp-2">
          <Link href={href} className="rounded transition-colors hover:text-primary-ink">
            {product.name}
          </Link>
        </h3>
        {onOffer && <OfferTitle offer={product.offer} className="mt-1.5" />}
        <PromotionChips promotions={product.promotions} className="mt-2" />
        <div className="mt-auto pt-3 flex flex-wrap items-baseline gap-x-2 tabular">
          <span className={`text-title font-semibold ${onOffer ? 'text-sale' : 'text-ink'}`}>
            {onOffer && <span className="sr-only">السعر بعد الخصم: </span>}
            {egp(product.price)}
          </span>
          {onOffer && (
            <span className="text-body-sm line-through text-ink-muted">
              <span className="sr-only">بدل </span>
              {egp(product.original_price)}
            </span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-3 w-full"
          disabled={outOfStock}
          onClick={(e) => {
            add(product.id, 1);
            pixel.addToCart([{ id: product.id, quantity: 1, price: product.price }]);
            flyToCart(e.currentTarget);
            toast.show(`تمت إضافة ${product.name} للسلة`, { action: { label: 'عرض السلة', onClick: openCartDrawer } });
          }}
        >
          {outOfStock ? 'نفد من المخزون' : (
            <>
              <Icon name="bag" size={17} />
              أضيفي للسلة
            </>
          )}
        </button>
      </div>
    </article>
  );
}

/** Placeholder with the card's exact shape while products load. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col animate-pulse motion-reduce:animate-none" aria-hidden="true">
      <div className="aspect-[4/5] rounded-md bg-surface-tint" />
      <div className="pt-4 flex flex-col gap-2.5">
        <div className="h-3 w-1/3 rounded bg-surface-muted" />
        <div className="h-4 w-4/5 rounded bg-surface-muted" />
        <div className="h-5 w-2/5 rounded bg-surface-muted mt-2" />
        <div className="h-11 w-full rounded bg-surface-muted mt-1" />
      </div>
    </div>
  );
}

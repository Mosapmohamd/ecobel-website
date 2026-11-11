'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Product, PromotionPublic, Routine } from '@/lib/api';
import { HOME_PROMOTIONS_SHOWN, HOME_ROUTINE_OFFERS_SHOWN, ROUTINES_PATH } from '@/lib/constants';
import ProductCard from './ProductCard';
import PromotionOfferCard from './PromotionOfferCard';
import RoutineOfferCard from './RoutineOfferCard';
import SectionHeader from './SectionHeader';
import Icon from './Icon';

type GroupKey = 'bundles' | 'cart' | 'routines' | 'products';

const GROUPS: Record<GroupKey, { chip: string; title: string; description: string; link?: { href: string; label: string } }> = {
  bundles: {
    chip: 'باقات',
    title: 'باقات بسعر خاص',
    description: 'منتجات مع بعض بسعر أقل — بتتضاف للسلة كباقة واحدة.',
  },
  cart: {
    chip: 'خصومات وهدايا',
    title: 'خصومات وهدايا وشحن مجاني',
    description: 'بتتحسب تلقائيًا في السلة لما تحققي شرط العرض.',
  },
  routines: {
    chip: 'روتينات',
    title: 'روتينات بسعر أوفر',
    description: 'الروتين كامل بسعر أقل من منتجاته لو اشتريتيها لوحدها.',
    link: { href: ROUTINES_PATH, label: 'كل الروتينات' },
  },
  products: {
    chip: 'منتجات مخفضة',
    title: 'منتجات عليها خصم',
    description: 'أسعار مخفضة على مختارات من منتجاتنا لفترة محدودة.',
    link: { href: '/products?offers=1', label: 'كل منتجات العروض' },
  },
};
const ORDER: GroupKey[] = ['bundles', 'cart', 'routines', 'products'];

const cardGrid = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6';
const productGrid = 'grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-10';

/** Bundles first (they're bought as one item), then the other cart offers,
 * each in the server's order (priority) — capped at HOME_PROMOTIONS_SHOWN. */
function homePromotions(list: PromotionPublic[]): PromotionPublic[] {
  return [...list.filter((p) => p.type === 'bundle'), ...list.filter((p) => p.type !== 'bundle')].slice(0, HOME_PROMOTIONS_SHOWN);
}

/**
 * Every running offer on one homepage section: bundles and cart offers
 * (discounts, gifts, free shipping — /promotions), routines priced below
 * their products (/catalog/routines `savings`), and products with a sale
 * price (/catalog/products?on_offer). All values come from the server; a
 * type with nothing running is left out, and the whole section hides when
 * nothing is running. Chips narrow it to one type when there are several.
 */
export default function HomeOffers({
  promotions,
  promoLoading,
  promoError,
  onRetryPromotions,
  routines,
  products,
  className = '',
}: {
  promotions: PromotionPublic[] | null;
  promoLoading: boolean;
  promoError: string | null;
  onRetryPromotions: () => void;
  routines: Routine[];
  products: Product[];
  className?: string;
}) {
  const [filter, setFilter] = useState<GroupKey | 'all'>('all');

  const groups = useMemo(() => {
    const promos = homePromotions(promotions ?? []);
    return {
      bundles: promos.filter((p) => p.type === 'bundle'),
      cart: promos.filter((p) => p.type !== 'bundle'),
      routines: routines.filter((r) => r.savings > 0 && r.is_available).slice(0, HOME_ROUTINE_OFFERS_SHOWN),
      products,
    };
  }, [promotions, routines, products]);

  const present = ORDER.filter((k) => groups[k].length > 0);
  if (!promoLoading && !promoError && present.length === 0) return null;
  // A chip for a type that has since emptied falls back to "all".
  const active = filter !== 'all' && present.includes(filter) ? filter : 'all';
  const shown = active === 'all' ? present : [active];

  return (
    <section id="offers" aria-labelledby="home-offers" className={`section scroll-mt-24 ${className}`}>
      <div className="page-container">
        <SectionHeader
          id="home-offers"
          kicker="وفّري أكتر"
          kickerTone="sale"
          title="كل العروض"
          description="الباقات والخصومات والهدايا والروتينات والمنتجات المخفضة — كلها في مكان واحد."
          link={{ href: '/products?offers=1', label: 'تسوّقي كل العروض' }}
        />

        {present.length > 1 && (
          <div role="group" aria-label="نوع العرض" className="-mt-2 mb-8 lg:mb-10 flex gap-2 overflow-x-auto scrollbar-hide">
            <button type="button" className="chip flex-none" aria-pressed={active === 'all'} onClick={() => setFilter('all')}>
              الكل
            </button>
            {present.map((k) => (
              <button key={k} type="button" className="chip flex-none" aria-pressed={active === k} onClick={() => setFilter(k)}>
                {GROUPS[k].chip}
                <span className="chip-count tabular">{groups[k].length.toLocaleString('ar-EG')}</span>
              </button>
            ))}
          </div>
        )}

        {promoError && (
          <div role="alert" className="notice notice-error mb-8 flex flex-wrap items-center justify-between gap-3">
            <span>{promoError}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRetryPromotions}>
              حاولي تاني
            </button>
          </div>
        )}

        {promoLoading && (
          <div className={`${cardGrid} mb-12`} aria-busy="true">
            <span className="sr-only" role="status">جاري تحميل العروض...</span>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-56 rounded-md animate-pulse motion-reduce:animate-none bg-surface-tint" aria-hidden="true" />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-12 lg:gap-14">
          {shown.map((k) => {
            const g = GROUPS[k];
            return (
            <div key={k} role="group" aria-labelledby={`offers-${k}`} data-offer-group={k}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <h3 id={`offers-${k}`} className="text-headline-sm">{g.title}</h3>
                  <p className="mt-1 text-body-sm text-ink-muted">{g.description}</p>
                </div>
                {g.link && (
                  <Link href={g.link.href} className="flex-none inline-flex items-center gap-1.5 min-h-11 text-label font-semibold text-ink link-underline">
                    {g.link.label}
                    <Icon name="arrowLeft" size={14} />
                  </Link>
                )}
              </div>
              {k === 'products' ? (
                <div className={productGrid}>
                  {groups.products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              ) : (
                <div className={cardGrid}>
                  {k === 'routines'
                    ? groups.routines.map((r) => <RoutineOfferCard key={r.id} routine={r} />)
                    : (k === 'bundles' ? groups.bundles : groups.cart).map((p) => <PromotionOfferCard key={p.id} promotion={p} />)}
                </div>
              )}
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { catalogApi, type Category, type Product, type PromotionPublic, type Routine } from '@/lib/api';
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard';
import RoutineCard from '@/components/RoutineCard';
import HeroCarousel from '@/components/HeroCarousel';
import CategoryIconRow from '@/components/CategoryIconRow';
import TrustStrip from '@/components/TrustStrip';
import BrandStory from '@/components/BrandStory';
import HomeReviews from '@/components/HomeReviews';
import ClosingCta from '@/components/ClosingCta';
import SectionHeader from '@/components/SectionHeader';
import HomeOffers from '@/components/HomeOffers';
import { HOME_OFFERS_SHOWN, ROUTINES_PATH } from '@/lib/constants';
import { HERO_SLIDES, buildHeroSlides } from '@/lib/heroSlides';
import { routineOffersOf } from '@/lib/offers';
import { withViewTransition } from '@/lib/motion';

type Tone = 'surface' | 'tint';
const productGrid = 'grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-10';

export interface HomeData {
  categories: Category[];
  /** Exactly what staff featured in the accounting system, in order. */
  featured: Product[];
  featuredRoutines: Routine[];
  offers: Product[];
  routineCount: number;
  /** Routines priced below their products (server `savings` > 0). */
  routineOffers: Routine[];
}

/** The homepage. Rendered on the server with `initialData` (so first paint
 * and search engines get the real content); if that's missing it loads in
 * the browser exactly as before. */
export default function HomeClient({
  initialData,
  initialPromotions = null,
}: {
  initialData: HomeData | null;
  /** Running cart offers from the server; null → loaded in the browser. */
  initialPromotions?: PromotionPublic[] | null;
}) {
  const [data, setData] = useState<HomeData | null>(initialData);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Category filter over the featured products (filters in place, no reload).
  const [featuredCat, setFeaturedCat] = useState('all');

  useEffect(() => {
    if (initialData && attempt === 0) return; // already rendered on the server
    let cancelled = false;
    Promise.all([
      catalogApi.categories(),
      catalogApi.featuredProducts(),
      catalogApi.featuredRoutines(),
      catalogApi.products({ onOffer: true, limit: HOME_OFFERS_SHOWN }),
      catalogApi.routines(),
    ])
      .then(([categories, featured, featuredRoutines, offers, routines]) => {
        if (cancelled) return;
        setData({ categories, featured, featuredRoutines, offers: offers.items, routineCount: routines.length, routineOffers: routineOffersOf(routines) });
        setLoadError(null);
      })
      .catch((err) => !cancelled && setLoadError(err instanceof Error ? err.message : 'تعذر تحميل المنتجات'));
    return () => {
      cancelled = true;
    };
  }, [attempt, initialData]);

  // Cart offers (bundles, discounts, gifts, free shipping) — their own
  // request, so a failure here never hides the rest of the page.
  const [promotions, setPromotions] = useState<PromotionPublic[] | null>(initialPromotions);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoAttempt, setPromoAttempt] = useState(0);
  useEffect(() => {
    if (initialPromotions && promoAttempt === 0) return; // already rendered on the server
    let cancelled = false;
    catalogApi
      .promotions()
      .then((list) => {
        if (cancelled) return;
        setPromotions(list);
        setPromoError(null);
      })
      .catch(() => !cancelled && setPromoError('تعذر تحميل العروض'));
    return () => {
      cancelled = true;
    };
  }, [promoAttempt, initialPromotions]);
  const promoLoading = promotions === null && promoError === null;

  const heroSlides = useMemo(() => buildHeroSlides(HERO_SLIDES, data?.categories ?? []), [data]);
  const reviewProductIds = useMemo(() => (data?.featured ?? []).map((p) => p.id).slice(0, 3), [data]);

  const loading = data === null && loadError === null;
  const featured = data?.featured ?? [];
  const offers = data?.offers ?? [];
  const routineOffers = data?.routineOffers ?? [];
  const featuredRoutines = data?.featuredRoutines ?? [];
  // Chips only for categories that actually have a featured product.
  const featuredCats: [string, string][] = [];
  featured.forEach((p) => {
    if (p.category_id && !featuredCats.some(([cid]) => cid === p.category_id)) featuredCats.push([p.category_id, p.category_name]);
  });
  const activeCat = featuredCats.some(([cid]) => cid === featuredCat) ? featuredCat : 'all';
  const shownFeatured = activeCat === 'all' ? featured : featured.filter((p) => p.category_id === activeCat);

  // Alternate section backgrounds over the sections actually shown, so two
  // tinted sections never sit next to each other.
  const shownSections = [
    'categories',
    ...(promoLoading || promoError || (promotions?.length ?? 0) > 0 || offers.length > 0 || routineOffers.some((r) => r.is_available) ? ['offers'] : []),
    ...(loading || loadError || featured.length > 0 ? ['featured'] : []),
    ...(featuredRoutines.length > 0 ? ['routines'] : []),
    'brand',
    'reviews',
  ];
  const toneOf = (key: string): Tone => (shownSections.indexOf(key) % 2 === 0 ? 'tint' : 'surface');
  const bg = (t: Tone) => (t === 'tint' ? 'bg-canvas' : 'bg-surface');

  return (
    <div>
      {/* The banners are images, so the page's heading is for screen readers and search engines. */}
      <h1 className="sr-only">Eco Bel — منتجات طبيعية للعناية بالبشرة والشعر والجسم</h1>
      <HeroCarousel slides={heroSlides} />

      <TrustStrip />

      <CategoryIconRow categories={data?.categories ?? []} routinesCount={data?.routineCount ?? 0} tone={toneOf('categories')} />

      {/* Every running offer in one section — bundles, cart discounts/gifts/
          free shipping, routines priced below their products and sale-price
          products. A type with nothing running is left out; nothing at all →
          the section is hidden (the server never sends drafts, scheduled,
          ended or used-up offers). */}
      <HomeOffers
        className={bg(toneOf('offers'))}
        promotions={promotions}
        promoLoading={promoLoading}
        promoError={promoError}
        onRetryPromotions={() => { setPromoError(null); setPromotions(null); setPromoAttempt((n) => n + 1); }}
        routines={routineOffers}
        products={offers}
      />

      {/* Featured products — only the staff selection. Fewer than 8 → fewer
          cards; none → the section is hidden (never filled automatically). */}
      {(loading || loadError || featured.length > 0) && (
        <section aria-labelledby="home-featured" className={`section ${bg(toneOf('featured'))}`}>
          <div className="page-container">
            <SectionHeader
              id="home-featured"
              kicker="مختارات Eco Bel"
              title="منتجات مختارة لكِ"
              description="اختيارات فريقنا من أكتر المنتجات اللي بنحبها ونرشحها."
              link={{ href: '/products', label: 'مشاهدة الكل' }}
            />
            {loading ? (
              <div className={productGrid} aria-busy="true">
                <span className="sr-only" role="status">جاري تحميل المنتجات...</span>
                {Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : loadError ? (
              <div role="alert" className="notice notice-error flex flex-wrap items-center justify-between gap-3">
                <span>{loadError}</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setLoadError(null); setAttempt((n) => n + 1); }}>
                  حاولي تاني
                </button>
              </div>
            ) : (
              <>
                {featuredCats.length > 1 && (
                  <div role="group" aria-label="فلترة المختارات حسب الفئة" className="reveal -mx-1 mb-8 flex gap-2 overflow-x-auto scrollbar-hide px-1 pb-1">
                    {[['all', 'الكل'] as [string, string], ...featuredCats].map(([cid, label]) => (
                      <button
                        key={cid}
                        type="button"
                        className="chip"
                        aria-pressed={activeCat === cid}
                        onClick={() => activeCat !== cid && withViewTransition(() => setFeaturedCat(cid))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                <div className={productGrid}>
                  {/* Each card has its own view-transition name, so filtering
                      slides the cards to their new places (lib/motion.ts). */}
                  {shownFeatured.map((p) => (
                    <div key={p.id} className="h-full" style={{ viewTransitionName: `fp-${p.id}` } as CSSProperties}>
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {featuredRoutines.length > 0 && (
        <section aria-labelledby="home-routines" className={`section ${bg(toneOf('routines'))}`}>
          <div className="page-container">
            <SectionHeader
              id="home-routines"
              align="center"
              kicker="مجموعات مختارة بعناية"
              title="روتين العناية المتكامل"
              description="خطوات متناغمة لنتيجة أوضح — أضيفي الروتين كامل للسلة بضغطة واحدة."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {featuredRoutines.map((r) => <RoutineCard key={r.id} routine={r} />)}
            </div>
            {(data?.routineCount ?? 0) > featuredRoutines.length && (
              <div className="mt-8 text-center">
                <Link href={ROUTINES_PATH} className="btn btn-secondary">
                  كل الروتينات ({(data?.routineCount ?? 0).toLocaleString('ar-EG')})
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      <BrandStory tone={toneOf('brand')} />

      <HomeReviews productIds={reviewProductIds} tone={toneOf('reviews')} />

      <ClosingCta />
    </div>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { catalogApi, reviewApi, type Product, type ReviewSummary } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import { useToast } from '@/lib/toast';
import { pixel } from '@/lib/analytics';
import ProductCard from '@/components/ProductCard';
import ProductGallery from '@/components/ProductGallery';
import RichDescription from '@/components/RichDescription';
import ReviewsSection, { Stars } from '@/components/ReviewsSection';
import Icon, { type IconName } from '@/components/Icon';
import OfferTitle from '@/components/OfferTitle';
import { PromotionList } from '@/components/PromotionBadges';
import { arNum, egp, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { flyToCart, openCartDrawer } from '@/lib/motion';

/** Store-wide policies (the same ones the trust strip states). */
const GUARANTEES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'شحن لكل المحافظات', text: `مجاني للطلبات فوق ${egp(FREE_SHIPPING_THRESHOLD)}` },
  { icon: 'cash', title: 'الدفع عند الاستلام', text: 'ادفعي لما الطلب يوصلك' },
  { icon: 'return', title: `استبدال خلال ${arNum(14)} يوم`, text: 'استبدال سهل بدون تعقيد' },
  { icon: 'leaf', title: 'مكونات طبيعية', text: 'تركيبات آمنة بدون مواد ضارة' },
];

/** The product page's interactive part. The server passes what it already
 * fetched (`initial*`, so the HTML has the real product — no layout shift);
 * anything it couldn't fetch is loaded here, exactly as before. */
export default function ProductDetailClient({
  id,
  initialProduct,
  initialRelated,
  initialReviews,
}: {
  id: string;
  initialProduct: Product | null;
  initialRelated: Product[] | null;
  initialReviews: ReviewSummary | null;
}) {
  const [state, setState] = useState<{ id: string; product: Product | null; error: string | null } | null>(
    initialProduct ? { id, product: initialProduct, error: null } : null,
  );
  const [related, setRelated] = useState<Product[]>(initialRelated ?? []);
  const [attempt, setAttempt] = useState(0);
  const [reviews, setReviews] = useState<{ id: string; summary: ReviewSummary } | null>(
    initialReviews ? { id, summary: initialReviews } : null,
  );
  const [qty, setQty] = useState<{ id: string; value: number }>({ id, value: 1 });
  const [added, setAdded] = useState(false);
  // Sticky add-to-cart bar: shown once the main button has scrolled up out of view.
  const [showBar, setShowBar] = useState(false);
  const barObserver = useRef<IntersectionObserver | null>(null);
  const watchAddButton = useCallback((el: HTMLButtonElement | null) => {
    barObserver.current?.disconnect();
    barObserver.current = null;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShowBar(false);
      return;
    }
    barObserver.current = new IntersectionObserver(([entry]) => {
      setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    barObserver.current.observe(el);
  }, []);
  useEffect(() => () => barObserver.current?.disconnect(), []);
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;
    if (!initialProduct || attempt > 0) {
      catalogApi
        .product(id)
        .then((product) => !cancelled && setState({ id, product, error: null }))
        .catch((err) => !cancelled && setState({ id, product: null, error: err instanceof Error ? err.message : 'المنتج غير موجود' }));
    }
    if (!initialRelated) {
      catalogApi.related(id).then((r) => !cancelled && setRelated(r)).catch(() => !cancelled && setRelated([]));
    }
    return () => {
      cancelled = true;
    };
  }, [id, initialProduct, initialRelated, attempt]);

  const loadReviews = useCallback(() => {
    reviewApi.list(id).then((summary) => setReviews({ id, summary })).catch(() => {});
  }, [id]);
  useEffect(() => {
    if (!initialReviews) loadReviews();
  }, [loadReviews, initialReviews]);

  const current = state?.id === id ? state : null;
  const summary = reviews?.id === id ? reviews.summary : null;
  const quantity = qty.id === id ? qty.value : 1;

  const viewed = current?.product;
  useEffect(() => {
    if (viewed) pixel.viewContent({ id: viewed.id, price: viewed.price });
  }, [viewed]);

  if (current?.error || (current && !current.product)) {
    return (
      <div className="page-container py-16 text-center">
        <p role="alert" className="text-body text-ink-muted">{current.error ?? 'المنتج غير موجود'}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {current.error && (
            <button type="button" className="btn btn-primary" onClick={() => { setState(null); setAttempt((a) => a + 1); }}>
              حاولي تاني
            </button>
          )}
          <Link href="/products" className="btn btn-secondary inline-flex">الرجوع للمنتجات</Link>
        </div>
      </div>
    );
  }

  const product = current?.product;
  if (!product) {
    return (
      <div className="page-container py-12" aria-busy="true">
        <span className="sr-only" role="status">جاري التحميل...</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 animate-pulse motion-reduce:animate-none" aria-hidden="true">
          <div className="aspect-square rounded-lg bg-surface-tint" />
          <div className="flex flex-col gap-4">
            <div className="h-4 w-1/4 rounded bg-surface-muted" />
            <div className="h-9 w-3/4 rounded bg-surface-muted" />
            <div className="h-24 rounded bg-surface-tint" />
            <div className="h-12 rounded bg-surface-muted" />
          </div>
        </div>
      </div>
    );
  }

  const wished = has(product.id);
  const onOffer = product.price < product.original_price;
  const percentOff = onOffer ? Math.round((1 - product.price / product.original_price) * 100) : 0;
  const available = product.max_quantity > 0;
  // Older API responses have no `images`: fall back to the main photo.
  const gallery = product.images?.length ? product.images : product.image_url ? [product.image_url] : [];
  const setQuantity = (value: number) => setQty({ id, value: Math.max(1, Math.min(product.max_quantity, value)) });
  const addToCart = (source: HTMLElement) => {
    add(product.id, quantity);
    pixel.addToCart([{ id: product.id, quantity, price: product.price }]);
    flyToCart(source);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    toast.show(`تمت إضافة ${product.name} للسلة`, { action: { label: 'عرض السلة', onClick: openCartDrawer } });
  };

  return (
    <div>
      <nav aria-label="مسار التصفح" className="page-container pt-5 pb-1 flex flex-wrap items-center gap-1.5 text-body-sm text-ink-muted">
        <Link href="/" className="rounded hover:text-ink transition-colors">الرئيسية</Link>
        <Icon name="chevronLeft" size={14} />
        <Link href={`/products?category=${product.category_id}`} className="rounded hover:text-ink transition-colors">{product.category_name}</Link>
        <Icon name="chevronLeft" size={14} />
        <span className="text-ink line-clamp-1" aria-current="page">{product.name}</span>
      </nav>

      <div className="page-container py-6 lg:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="md:sticky md:top-28 lg:col-span-7" data-fly-source>
            <ProductGallery
              images={gallery}
              name={product.name}
              badge={percentOff > 0 && (
                <span className="absolute top-4 right-4 z-[1] badge bg-accent text-on-accent">خصم {percentOff.toLocaleString('ar-EG')}٪</span>
              )}
            />
          </div>

          <div className="lg:col-span-5 lg:pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href={`/products?category=${product.category_id}`} className="kicker !mb-0 rounded hover:underline">
                {product.category_name}
              </Link>
              {available ? (
                <span className={`badge ${product.stock_status === 'low' ? 'bg-surface-tint text-warning' : 'bg-primary-light text-success-strong'}`}>
                  <Icon name={product.stock_status === 'low' ? 'box' : 'checkCircle'} size={13} />
                  {product.stock_status === 'low' ? 'كمية محدودة' : 'متوفر وجاهز للشحن'}
                </span>
              ) : (
                <span className="badge bg-surface-tint text-error">
                  <Icon name="close" size={13} />
                  نفد من المخزون
                </span>
              )}
            </div>
            <h1 className="mt-3 text-headline-md lg:text-headline-lg font-semibold text-start">{product.name}</h1>

            {summary && summary.review_count > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-body-sm">
                <Stars value={summary.average_rating} />
                <span className="font-semibold tabular">{arNum(summary.average_rating, 1)}</span>
                <span className="text-ink-muted underline">{summary.review_count.toLocaleString('ar-EG')} تقييم</span>
              </a>
            )}

            <div className="mt-6 py-5 border-y border-line">
              <div className="flex flex-wrap items-baseline gap-3 tabular">
                <span className={`font-display text-headline-md font-semibold ${onOffer ? 'text-sale' : 'text-ink'}`}>{egp(product.price)}</span>
                {onOffer && (
                  <>
                    <span className="text-body line-through text-ink-muted">{egp(product.original_price)}</span>
                    <span className="badge bg-accent text-on-accent">وفّري {egp(product.original_price - product.price)}</span>
                  </>
                )}
              </div>
              {onOffer && <OfferTitle offer={product.offer} className="mt-2" />}
              <PromotionList promotions={product.promotions} />
            </div>

            {product.short_description && (
              <p className="mt-6 text-body-lg text-ink-secondary whitespace-pre-line" data-testid="short-description">{product.short_description}</p>
            )}

            {available ? (
              <div className="mt-7 flex flex-wrap items-stretch gap-3">
                {/* Below lg the button gets its own full-width line, so its label
                    (with the running total) is never cut off on phones/tablets. */}
                <div className="flex items-center border border-line-strong rounded flex-none bg-surface">
                  <button
                    type="button"
                    className="w-12 h-12 flex items-center justify-center rounded-r transition-colors hover:bg-surface-tint disabled:opacity-40"
                    aria-label="زيادة الكمية"
                    disabled={quantity >= product.max_quantity}
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                  <span className="w-9 text-center font-semibold tabular" aria-live="polite">{quantity.toLocaleString('ar-EG')}</span>
                  <button
                    type="button"
                    className="w-12 h-12 flex items-center justify-center rounded-l transition-colors hover:bg-surface-tint disabled:opacity-40"
                    aria-label="تقليل الكمية"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                  >
                    <Icon name="minus" size={16} />
                  </button>
                </div>
                <button
                  ref={watchAddButton}
                  type="button"
                  className={`btn btn-primary order-last grow basis-full min-w-0 lg:order-none lg:basis-0 ${added ? 'btn-added' : ''}`}
                  onClick={(e) => addToCart(e.currentTarget)}
                >
                  {added ? (
                    <>
                      <Icon name="check" size={18} strokeWidth={2.5} className="pop-in" />
                      تمت الإضافة للسلة
                    </>
                  ) : (
                    <>
                      <Icon name="bag" size={18} />
                      <span className="truncate">أضيفي للسلة — {egp(product.price * quantity)}</span>
                    </>
                  )}
                </button>
                <WishlistButton wished={wished} name={product.name} onToggle={() => toggle(product.id)} />
              </div>
            ) : (
              <div className="mt-7 flex items-stretch gap-3">
                <p className="flex-1 notice notice-info">المنتج ده نفد حاليًا — ضيفيه للمفضلة عشان ترجعيله بسهولة.</p>
                <WishlistButton wished={wished} name={product.name} onToggle={() => toggle(product.id)} />
              </div>
            )}

            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-md bg-surface-tint p-5">
              {GUARANTEES.map((g) => (
                <li key={g.title} className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-surface flex items-center justify-center flex-none text-primary-ink">
                    <Icon name={g.icon} size={19} />
                  </span>
                  <span>
                    <span className="block text-label font-semibold">{g.title}</span>
                    <span className="block text-label-sm text-ink-muted">{g.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {product.description && (
          <section aria-labelledby="description-title" className="mt-16 lg:mt-24 pt-10 border-t border-line grid lg:grid-cols-12 gap-6 lg:gap-14" data-testid="full-description">
            <div className="lg:col-span-4">
              <span className="kicker">عن المنتج</span>
              <h2 id="description-title" className="text-headline-md lg:text-headline-lg">تفاصيل المنتج</h2>
            </div>
            <div className="lg:col-span-8 max-w-3xl">
              <RichDescription text={product.description} />
            </div>
          </section>
        )}

        <div className="mt-16 lg:mt-24 pt-10 border-t border-line">
          <ReviewsSection productId={product.id} summary={summary} onSubmitted={loadReviews} />
        </div>
      </div>

      {available && (
        <div className="sticky-buy" data-show={showBar ? '' : undefined} aria-hidden={!showBar} inert={!showBar}>
          <div className="page-container flex h-[72px] items-center gap-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-label-lg font-semibold">{product.name}</span>
              <span className={`block text-label-lg font-bold tabular ${onOffer ? 'text-sale' : 'text-primary-ink'}`}>{egp(product.price * quantity)}</span>
            </span>
            <button type="button" className={`btn btn-primary flex-none ${added ? 'btn-added' : ''}`} onClick={(e) => addToCart(e.currentTarget)}>
              {added ? <><Icon name="check" size={18} strokeWidth={2.5} className="pop-in" />تمت الإضافة</> : <><Icon name="bag" size={18} />أضيفي للسلة</>}
            </button>
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section bg-surface border-t border-line">
          <div className="page-container">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="kicker">من نفس الفئة</span>
                <h2 id="related-title" className="text-headline-md lg:text-headline-lg">منتجات مشابهة</h2>
              </div>
              <Link href={`/products?category=${product.category_id}`} className="inline-flex items-center gap-1.5 min-h-11 text-label-lg font-semibold text-ink link-underline">
                كل {product.category_name}
              </Link>
            </div>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 lg:gap-x-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function WishlistButton({ wished, name, onToggle }: { wished: boolean; name: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={`btn btn-secondary flex-none !px-0 w-12 ${wished ? '!text-sale !border-sale' : ''}`}
      aria-label={wished ? `إزالة ${name} من المفضلة` : `إضافة ${name} للمفضلة`}
      aria-pressed={wished}
      onClick={onToggle}
    >
      <Icon name="heart" size={20} style={{ fill: wished ? 'currentColor' : 'none' }} />
    </button>
  );
}

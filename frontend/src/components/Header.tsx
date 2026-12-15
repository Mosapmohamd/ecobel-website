'use client';

import { Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import { useAuth } from '@/lib/auth';
import { catalogApi, type Category } from '@/lib/api';
import { ROUTINES_LABEL, ROUTINES_PATH } from '@/lib/constants';
import Icon from './Icon';
import { openCartDrawer } from '@/lib/motion';

// `offers`: the catalog is showing only discounted items (?offers=1).
type Match = (pathname: string, offers: boolean) => boolean;
const NAV: { href: string; label: string; match: Match }[] = [
  { href: '/', label: 'الرئيسية', match: (p) => p === '/' },
  { href: '/products', label: 'كل المنتجات', match: (p, offers) => p.startsWith('/products') && !offers },
  { href: '/products?offers=1', label: 'العروض', match: (p, offers) => p === '/products' && offers },
  { href: ROUTINES_PATH, label: ROUTINES_LABEL, match: (p) => p.startsWith(ROUTINES_PATH) },
];
const NAV_AFTER: { href: string; label: string; match: Match }[] = [
  { href: '/about', label: 'عن الشركة', match: (p) => p.startsWith('/about') },
  { href: '/track', label: 'تتبع طلبك', match: (p) => p.startsWith('/track') },
];

/** Renders nav links with their active state. Reading the query string
 * needs a Suspense boundary; the fallback (used when the page is prerendered)
 * is the same links judged by the path alone. */
function NavLinks({ items, render }: { items: typeof NAV; render: (n: (typeof NAV)[number], active: boolean) => ReactNode }) {
  const pathname = usePathname();
  const byPath = <>{items.map((n) => render(n, n.match(pathname, false)))}</>;
  return (
    <Suspense fallback={byPath}>
      <NavLinksWithQuery items={items} render={render} pathname={pathname} />
    </Suspense>
  );
}

function NavLinksWithQuery({ items, render, pathname }: { items: typeof NAV; render: (n: (typeof NAV)[number], active: boolean) => ReactNode; pathname: string }) {
  const offers = useSearchParams().get('offers') === '1';
  return <>{items.map((n) => render(n, n.match(pathname, offers)))}</>;
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`relative py-2 text-label-lg transition-colors ${
        active ? 'font-semibold text-ink' : 'font-medium text-ink-secondary hover:text-ink'
      }`}
    >
      {label}
      <span
        aria-hidden
        className={`absolute -bottom-0.5 inset-x-0 h-px bg-ink origin-right transition-transform duration-200 ${active ? 'scale-x-100' : 'scale-x-0'}`}
      />
    </Link>
  );
}

function CountBadge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute top-1 left-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-primary text-on-primary text-[11px] font-semibold leading-none ring-2 ring-surface tabular"
    >
      {n.toLocaleString('ar-EG')}
    </span>
  );
}

/** Desktop "الفئات" menu: opens on hover, on keyboard focus and on click/tap
 * (so touch screens wide enough for the desktop nav can open it too). */
function CategoriesMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const itemClass =
    'flex items-center justify-between gap-3 rounded px-3 py-2.5 text-body-sm text-ink-secondary transition-colors hover:bg-surface-tint hover:text-ink';

  return (
    <div ref={ref} className="relative group h-full flex items-center" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 py-2 text-label-lg font-medium text-ink-secondary hover:text-ink transition-colors"
      >
        الفئات
        <Icon name="chevronDown" size={15} className={`transition-transform group-hover:rotate-180 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div
        className={`absolute top-full right-0 z-50 w-64 pt-3 ${open ? 'block' : 'hidden'} group-hover:block group-focus-within:block`}
        onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
      >
        <div className="menu-in rounded-md border border-line bg-surface p-2 shadow-raised">
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} className={itemClass}>
              {c.name}
              <Icon name="chevronLeft" size={14} className="text-ink-muted" />
            </Link>
          ))}
          <div className="my-1.5 h-px bg-line" />
          <Link href={ROUTINES_PATH} className={itemClass}>
            {ROUTINES_LABEL}
            <Icon name="chevronLeft" size={14} className="text-ink-muted" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Header({ initialCategories = null }: { initialCategories?: Category[] | null }) {
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const { customer, token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>(initialCategories ?? []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Server-rendered with the page; fetched here only if the server couldn't.
  useEffect(() => {
    if (initialCategories) return;
    catalogApi.categories().then(setCategories).catch(() => {});
  }, [initialCategories]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    // Escape closes the menu and puts focus back on its toggle (otherwise
    // focus would be lost with the removed menu link).
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setMobileMenuOpen(false);
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  const searchBox = (
    <form onSubmit={handleSearch} className="relative w-full" role="search">
      <span className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-ink-muted">
        <Icon name="search" size={18} />
      </span>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="ابحثي عن منتج..."
        aria-label="بحث في المنتجات"
        className="w-full h-11 pr-11 pl-4 rounded-full border border-transparent bg-surface-tint text-body text-ink outline-none transition-colors placeholder:text-ink-muted hover:border-line focus:bg-surface focus:border-ink"
      />
    </form>
  );

  // A kept session counts even while its profile is still loading/unavailable.
  const accountHref = token ? '/account' : '/account/login';
  const accountLabel = token ? 'حسابي' : 'تسجيل الدخول';
  const onCartPages = pathname.startsWith('/cart') || pathname.startsWith('/checkout');

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="page-container h-16 lg:h-[76px] flex items-center justify-between gap-3 lg:gap-8">
        <div className="flex items-center gap-1 flex-none">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="icon-btn xl:hidden! -mr-2.5"
          >
            <Icon name={mobileMenuOpen ? 'close' : 'menu'} size={22} />
          </button>

          <Link href="/" className="flex items-center gap-2.5 rounded" aria-label="Eco Bel — الصفحة الرئيسية">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/ecobel-mark-black.png" alt="" width={42} height={28} className="h-7 w-auto" />
            <span className="flex flex-col leading-none">
              <span dir="ltr" className="font-display text-[24px] font-semibold tracking-tight text-ink">Eco Bel</span>
              <span className="hidden min-[400px]:block text-[11px] font-medium text-primary-ink mt-1">عناية طبيعية · صنع في مصر</span>
            </span>
          </Link>
        </div>

        <nav aria-label="القائمة الرئيسية" className="hidden xl:flex items-center gap-8 h-full flex-none">
          <NavLinks items={NAV} render={(n, active) => <NavLink key={n.href} href={n.href} label={n.label} active={active} />} />
          {categories.length > 0 && <CategoriesMenu categories={categories} />}
          <NavLinks items={NAV_AFTER} render={(n, active) => <NavLink key={n.href} href={n.href} label={n.label} active={active} />} />
        </nav>

        <div className="flex items-center justify-end gap-2 lg:gap-3 flex-1 min-w-0">
          <div className="hidden md:block w-full max-w-[260px]">{searchBox}</div>
          <div className="flex items-center flex-none text-ink -ml-2.5">
            <Link href={accountHref} aria-label={accountLabel} className="icon-btn relative">
              <Icon name="user" size={21} />
              {/* Signed in: a small teal dot (the label says it too). */}
              {customer && <span aria-hidden="true" className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full bg-primary-dark ring-2 ring-surface" />}
            </Link>
            <Link href="/wishlist" className="icon-btn relative" aria-label={`المفضلة${wishCount ? ` (${wishCount})` : ''}`}>
              <Icon name="heart" size={21} />
              <CountBadge n={wishCount} />
            </Link>
            <Link
              href="/cart"
              data-cart-target
              className="icon-btn relative"
              aria-label={`السلة${count ? ` (${count})` : ''}`}
              aria-haspopup={onCartPages ? undefined : 'dialog'}
              onClick={(e) => {
                // A plain click opens the slide-out cart; new-tab clicks, and the
                // cart/checkout pages themselves, keep the normal link.
                if (onCartPages || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                openCartDrawer();
              }}
            >
              <Icon name="bag" size={21} />
              <CountBadge n={count} />
            </Link>
          </div>
        </div>
      </div>

      <div className="md:hidden page-container pb-3">{searchBox}</div>

      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="menu-in xl:hidden border-t border-line bg-surface max-h-[calc(100dvh-8rem)] overflow-y-auto shadow-raised"
          onClick={(e) => (e.target as HTMLElement).closest('a') && setMobileMenuOpen(false)}
        >
          <div className="page-container py-5">
            {customer && <p className="mb-2 text-body-sm text-ink-muted">أهلًا {customer.name.split(' ')[0]}</p>}
            <nav aria-label="القائمة الرئيسية" className="flex flex-col text-body font-medium mb-6">
              <NavLinks
                items={[...NAV, ...NAV_AFTER]}
                render={(n, active) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between py-3.5 border-b border-line ${active ? 'text-primary-ink font-semibold' : 'text-ink'}`}
                  >
                    {n.label}
                    <Icon name="chevronLeft" size={16} className="text-ink-muted" />
                  </Link>
                )}
              />
              <Link href={accountHref} className="flex items-center justify-between py-3.5 border-b border-line text-ink">
                {accountLabel}
                <Icon name="user" size={16} className="text-ink-muted" />
              </Link>
            </nav>
            {categories.length > 0 && (
              <>
                <div className="kicker">الفئات</div>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link key={c.id} href={`/products?category=${c.id}`} className="chip">
                      {c.name}
                    </Link>
                  ))}
                  <Link href={ROUTINES_PATH} className="chip">
                    {ROUTINES_LABEL}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

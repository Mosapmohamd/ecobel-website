import Link from 'next/link';
import { ROUTINES_PATH, SITE_CONTACT } from '@/lib/constants';
import Icon from './Icon';

/** Last homepage section: one clear next step before the footer, plus the
 * real ways to stay in touch (the API has no newsletter endpoint, so there
 * is no sign-up form that would go nowhere). */
export default function ClosingCta() {
  return (
    <section aria-labelledby="home-closing-cta" className="section bg-canvas">
      <div className="page-container">
        <div className="rounded-lg bg-brand-deep text-canvas px-6 py-12 sm:px-10 lg:px-16 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="kicker !text-canvas/75">عناية طبيعية كل يوم</span>
            <h2 id="home-closing-cta" className="text-headline-md lg:text-headline-lg text-canvas">ابدئي روتينك الطبيعي النهارده</h2>
            <p className="mt-3 text-body-lg text-canvas/80 max-w-lg">
              اختاري منتجاتك أو روتين جاهز متكامل، وادفعي عند الاستلام.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/products" className="btn btn-on-dark">
                تسوقي كل المنتجات
                <Icon name="arrowLeft" size={18} />
              </Link>
              <Link href={ROUTINES_PATH} className="btn btn-outline-on-dark">
                اكتشفي الروتينات
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 lg:border-r lg:border-canvas/15 lg:pr-10">
            <h3 className="font-body text-label-lg font-semibold text-canvas">تابعينا واسألينا</h3>
            <p className="mt-2 text-body-sm text-canvas/80">نصايح العناية والعروض الجديدة أول بأول على صفحاتنا — ولو عندك سؤال كلمينا.</p>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              <li><a className="btn btn-outline-on-dark btn-sm" href={SITE_CONTACT.social.instagram} target="_blank" rel="noopener noreferrer">إنستجرام</a></li>
              <li><a className="btn btn-outline-on-dark btn-sm" href={SITE_CONTACT.social.facebook} target="_blank" rel="noopener noreferrer">فيسبوك</a></li>
              <li><a className="btn btn-outline-on-dark btn-sm" href={SITE_CONTACT.social.tiktok} target="_blank" rel="noopener noreferrer">تيك توك</a></li>
              <li>
                <a className="btn btn-outline-on-dark btn-sm" href={SITE_CONTACT.phoneHref}>
                  <Icon name="phone" size={15} />
                  <span dir="ltr">{SITE_CONTACT.phone}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

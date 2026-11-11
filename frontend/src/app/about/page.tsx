import type { Metadata } from 'next';
import Link from 'next/link';
import Icon, { type IconName } from '@/components/Icon';
import { FREE_SHIPPING_THRESHOLD, ROUTINES_PATH, SITE_CONTACT } from '@/lib/constants';

const DESCRIPTION = 'Eco Bel علامة مصرية للعناية بالبشرة والشعر بمكونات طبيعية وآمنة — من المعادي، القاهرة، بنشحن لكل محافظات مصر.';

export const metadata: Metadata = {
  title: 'قصتنا',
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: { title: 'قصتنا', description: DESCRIPTION, url: '/about' },
};

const VALUES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'leaf', title: 'مكونات طبيعية', text: 'تركيبات مدروسة بدون بارابين أو مواد ضارة' },
  { icon: 'truck', title: 'شحن لكل المحافظات', text: `مجانًا فوق ${FREE_SHIPPING_THRESHOLD.toLocaleString('ar-EG')} جنيه` },
  { icon: 'cash', title: 'الدفع عند الاستلام', text: 'تدفعي براحتك لما يوصلك الطلب' },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-surface-tint">
        <div className="page-container py-14 lg:py-24 grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <span className="kicker">عن Eco Bel</span>
            <h1 className="text-headline-lg lg:text-display font-semibold">قصتنا</h1>
          </div>
          <p className="lg:col-span-5 text-body-lg text-ink-secondary">
            علامة مصرية للعناية بالبشرة والشعر والجسم، بتؤمن إن الجمال الحقيقي مبنيّ على مكونات طبيعية وآمنة.
          </p>
        </div>
      </section>

      <section className="page-container py-14 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-4">
          <span className="kicker">الفكرة</span>
          <h2 className="text-headline-md">جمال من غير مواد قاسية</h2>
        </div>
        <div className="lg:col-span-8 max-w-2xl flex flex-col gap-6 text-body-lg text-ink-secondary">
          <p>
            Eco Bel علامة مصرية للعناية بالبشرة والشعر، بدأت من فكرة بسيطة: الجمال الحقيقي مبنيّ على
            مكونات طبيعية وآمنة، مش على مواد كيميائية قاسية. كل منتج بنقدّمه بيتصمم بعناية عشان يجمع
            بين الفعالية والأمان على بشرتك وشعرك.
          </p>
          <p>
            بنشتغل على فئتين رئيسيتين — العناية بالبشرة والعناية بالشعر — وبنحرص إن كل تركيبة تكون
            مدروسة، من غير بارابين أو مواد ضارة، عشان تقدري تستخدمي منتجاتنا بثقة كل يوم.
          </p>
          <p>
            مقرّنا في المعادي، القاهرة، وبنشحن لكل محافظات مصر مع الدفع عند الاستلام عشان تجربة تسوق
            مريحة وآمنة.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/products" className="btn btn-primary">
              تسوقي المنتجات
              <Icon name="arrowLeft" size={17} />
            </Link>
            <Link href={ROUTINES_PATH} className="btn btn-secondary">الروتينات الجاهزة</Link>
          </div>
        </div>
      </section>

      <section aria-label="ليه Eco Bel" className="page-container pb-14 lg:pb-20">
        <ul className="grid grid-cols-1 sm:grid-cols-3 border-y border-line">
          {VALUES.map((v, i) => (
            <li key={v.title} className={`flex items-start gap-4 py-8 sm:px-6 ${i > 0 ? 'border-t sm:border-t-0 sm:border-r border-line' : ''}`}>
              <span className="flex-none w-12 h-12 rounded-full flex items-center justify-center bg-primary-light text-primary-ink">
                <Icon name={v.icon} size={22} />
              </span>
              <span>
                <span className="block text-title font-semibold">{v.title}</span>
                <span className="block mt-1 text-body-sm text-ink-muted">{v.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-brand-deep text-canvas">
        <div className="page-container py-14 lg:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-headline-md text-canvas">تواصلي معنا</h2>
            <p className="mt-2 text-body text-canvas/80 flex items-center gap-2">
              <Icon name="pin" size={17} />
              {SITE_CONTACT.address}
            </p>
          </div>
          <a href={SITE_CONTACT.phoneHref} className="btn btn-on-dark">
            <Icon name="phone" size={17} />
            <span dir="ltr">{SITE_CONTACT.phone}</span>
          </a>
        </div>
      </section>
    </div>
  );
}

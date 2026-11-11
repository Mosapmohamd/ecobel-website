import Link from 'next/link';
import { SITE_CONTACT } from '@/lib/constants';
import Icon, { type IconName } from './Icon';

/** Only facts the brand already states about itself (About page). */
const SEALS: { icon: IconName; label: string; text: string }[] = [
  { icon: 'pin', label: 'علامة مصرية', text: `من ${SITE_CONTACT.address}` },
  { icon: 'leaf', label: 'بدون بارابين', text: 'ولا مواد ضارة' },
  { icon: 'truck', label: 'لكل المحافظات', text: 'والدفع عند الاستلام' },
];

export default function BrandStory({ tone = 'surface' }: { tone?: 'surface' | 'tint' }) {
  return (
    <section aria-labelledby="home-brand-story" className={`section ${tone === 'tint' ? 'bg-canvas' : 'bg-surface'}`}>
      <div className="page-container">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-lg bg-primary-light px-6 py-10 sm:px-10 lg:px-16 lg:py-16">
          <div className="lg:col-span-7">
            <span className="kicker">قصة Eco Bel</span>
            <h2 id="home-brand-story" className="text-headline-md lg:text-headline-lg">
              علامة مصرية، بمكونات طبيعية وآمنة
            </h2>
            <p className="mt-4 text-body-lg text-ink-secondary max-w-xl">
              كل منتج بنقدّمه بيتصمم بعناية عشان يجمع بين الفعالية والأمان على بشرتك وشعرك — من غير بارابين أو مواد ضارة.
              مقرّنا في {SITE_CONTACT.address}، وبنشحن لكل محافظات مصر مع الدفع عند الاستلام.
            </p>
            <Link href="/about" className="btn btn-secondary mt-7">
              تعرفي على قصتنا
              <Icon name="arrowLeft" size={17} />
            </Link>
          </div>

          <ul className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {SEALS.map((s) => (
              <li key={s.label} className="flex items-center gap-4 rounded-md bg-surface px-5 py-4">
                <span className="flex-none w-11 h-11 rounded-full bg-primary-light flex items-center justify-center text-primary-ink">
                  <Icon name={s.icon} size={20} />
                </span>
                <span>
                  <span className="block text-label-lg font-semibold">{s.label}</span>
                  <span className="block text-body-sm text-ink-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

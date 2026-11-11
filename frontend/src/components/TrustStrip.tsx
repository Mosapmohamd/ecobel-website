import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import Icon, { type IconName } from './Icon';

/** Four purchase facts the store actually offers — a hairline row, not boxes. */
const ITEMS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'شحن لكل المحافظات', text: `مجاني للطلبات فوق ${FREE_SHIPPING_THRESHOLD.toLocaleString('ar-EG')} ج.م` },
  { icon: 'leaf', title: 'مكونات طبيعية', text: 'تركيبات آمنة بدون مواد ضارة' },
  { icon: 'cash', title: 'الدفع عند الاستلام', text: 'ادفعي لما الطلب يوصلك' },
  { icon: 'return', title: 'استبدال خلال 14 يوم', text: 'استبدال سهل بدون تعقيد' },
];

export default function TrustStrip() {
  return (
    <section aria-label="مميزات الشراء من Eco Bel" className="bg-canvas pt-8 lg:pt-12">
      <div className="page-container">
        <ul className="grid grid-cols-2 lg:grid-cols-4 border-y border-line">
          {ITEMS.map((item, i) => (
            <li
              key={item.title}
              className={[
                'flex flex-col sm:flex-row sm:items-center gap-3 py-5 sm:py-6 px-3 sm:px-5',
                i % 2 === 1 ? 'border-r border-line' : '',
                i >= 2 ? 'border-t border-line lg:border-t-0' : '',
                i === 2 ? 'lg:border-r' : '',
              ].join(' ')}
            >
              <span className="flex-none w-11 h-11 rounded-full flex items-center justify-center bg-primary-light text-primary-ink">
                <Icon name={item.icon} size={21} />
              </span>
              <div className="min-w-0">
                <div className="text-label-lg font-semibold">{item.title}</div>
                <div className="text-body-sm mt-0.5 text-ink-muted">{item.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import Link from 'next/link';
import Icon from './Icon';

/** Kicker + heading (+ optional "see all" link) at the top of every
 * homepage/catalog section. `align="center"` for editorial sections. */
export default function SectionHeader({
  kicker,
  title,
  description,
  link,
  align = 'start',
  kickerTone = 'primary',
  id,
}: {
  kicker?: string;
  title: string;
  description?: string;
  link?: { href: string; label: string };
  align?: 'start' | 'center';
  /** `sale` → the offer colour (--color-sale). */
  kickerTone?: 'primary' | 'sale';
  /** id for the heading, so the section can be `aria-labelledby` it. */
  id?: string;
}) {
  const centered = align === 'center';
  return (
    <div className={`reveal mb-8 lg:mb-10 flex gap-4 ${centered ? 'flex-col items-center text-center' : 'flex-wrap items-end justify-between'}`}>
      <div className={centered ? 'max-w-2xl flex flex-col items-center' : 'min-w-0 max-w-2xl'}>
        {kicker && <span className={`kicker ${kickerTone === 'sale' ? '!text-sale' : ''}`}>{kicker}</span>}
        <h2 id={id} className="text-headline-md lg:text-headline-lg">{title}</h2>
        {description && <p className="mt-2 text-body text-ink-muted">{description}</p>}
      </div>
      {link && (
        <Link href={link.href} className="flex-none inline-flex items-center gap-1.5 min-h-11 text-label-lg font-semibold text-ink link-underline">
          {link.label}
          <Icon name="arrowLeft" size={16} />
        </Link>
      )}
    </div>
  );
}

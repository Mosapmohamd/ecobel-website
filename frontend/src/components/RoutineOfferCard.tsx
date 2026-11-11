import Link from 'next/link';
import type { Routine } from '@/lib/api';
import { egp, ROUTINES_PATH } from '@/lib/constants';
import Icon from './Icon';
import { stepsLabel } from './RoutineCard';

/** A routine priced below its products bought one by one, as an offer card
 * (same shell as PromotionOfferCard). Prices and savings are the server's. */
export default function RoutineOfferCard({ routine: r }: { routine: Routine }) {
  const href = `${ROUTINES_PATH}/${r.id}`;
  return (
    <article className="card p-5 flex flex-col h-full" data-testid="routine-offer-card">
      <div className="flex items-center justify-between gap-2">
        <span className="badge bg-accent text-on-accent inline-flex items-center gap-1">
          <Icon name="leaf" size={12} />
          روتين
        </span>
        <span className="text-body-sm text-ink-muted">روتين من {stepsLabel(r.items.length)}</span>
      </div>
      <h3 className="mt-3 font-display text-title font-bold leading-snug">{r.name}</h3>
      <p className="mt-1 text-headline-sm font-bold text-sale leading-snug">وفّري {egp(r.savings)}</p>
      <p className="text-body-sm text-ink-secondary">
        الروتين كامل بـ <span className="font-bold text-ink tabular">{egp(r.total)}</span>{' '}
        <span className="line-through text-ink-muted tabular">{egp(r.regular_total)}</span>
      </p>
      {r.description && <p className="mt-2 text-body-sm text-ink-muted line-clamp-2">{r.description}</p>}
      <div className="mt-auto pt-4">
        <Link href={href} className="btn btn-primary btn-sm w-full" aria-label={`شوفي الروتين: ${r.name}`}>
          شوفي الروتين
          <Icon name="chevronLeft" size={16} />
        </Link>
      </div>
    </article>
  );
}

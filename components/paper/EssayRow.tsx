import Link from 'next/link';
import type { Essay } from '@/lib/server/essays.server';
import PaperPlate from './PaperPlate';

export default function EssayRow({ essay, label }: { essay: Essay; label?: string }) {
  const { title, excerpt, date, displayDate } = essay.metadata;
  const shown = displayDate ?? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <li>
      <Link href={`/essays/${essay.id}`} className="paper-row" data-tilt-root>
        <PaperPlate scene={essay.id} variant="thumb" decorative />
        <div className="paper-row-text">
          {label && <span className="paper-row-label">{label}</span>}
          <span className="paper-row-title">{title}</span>
          {excerpt && <span className="paper-row-excerpt">{excerpt}</span>}
        </div>
        <span className="paper-row-date">{shown}</span>
      </Link>
    </li>
  );
}

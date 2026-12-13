import { getCategoryStyle } from './categoryStyles';

function EventPoster({
  category,
  eventCode,
  dimmed = false,
  shape = 'portrait',
}: {
  category: string;
  eventCode: string;
  dimmed?: boolean;
  /** portrait for poster rows (landing), wide for list cards so they aren't overly tall. */
  shape?: 'portrait' | 'wide';
}) {
  const { gradient, Icon } = getCategoryStyle(category);

  return (
    <div
      aria-hidden="true"
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} ${
        shape === 'portrait' ? 'aspect-[3/4] rounded-xl' : 'aspect-[16/9]'
      } ${dimmed ? 'opacity-60 grayscale' : ''}`}
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-black/15" />
      <Icon className="h-16 w-16 text-white/90 drop-shadow-lg" strokeWidth={1.5} />
      <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-xs font-semibold uppercase tracking-widest text-white/80">
        {eventCode}
      </span>
    </div>
  );
}

export default EventPoster;

import { Drama, Laugh, Lightbulb, Music, Ticket, Trophy, type LucideIcon } from 'lucide-react';

interface CategoryStyle {
  gradient: string;
  Icon: LucideIcon;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  Music: { gradient: 'from-fuchsia-600 via-purple-700 to-indigo-900', Icon: Music },
  Comedy: { gradient: 'from-amber-400 via-orange-500 to-rose-600', Icon: Laugh },
  Sports: { gradient: 'from-emerald-500 via-teal-600 to-cyan-900', Icon: Trophy },
  Theatre: { gradient: 'from-rose-500 via-red-700 to-stone-900', Icon: Drama },
  Workshop: { gradient: 'from-sky-500 via-blue-600 to-indigo-900', Icon: Lightbulb },
};

const DEFAULT_STYLE: CategoryStyle = { gradient: 'from-brand-500 via-brand-700 to-ink-900', Icon: Ticket };

export function getCategoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLES[category] ?? DEFAULT_STYLE;
}

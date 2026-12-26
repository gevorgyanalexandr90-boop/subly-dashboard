import {
  Bot,
  Briefcase,
  Clapperboard,
  Cloud,
  HeartPulse,
  Music,
  Palette,
  Shapes,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryId } from '@/types';

interface Category {
  id: CategoryId;
  /** A CSS variable, so the color follows the theme. */
  color: string;
  icon: LucideIcon;
}

/** Order matters: neighbors in stacked charts stay distinct for color-blind readers. */
export const CATEGORIES: Category[] = [
  { id: 'entertainment', color: 'var(--cat-entertainment)', icon: Clapperboard },
  { id: 'design', color: 'var(--cat-design)', icon: Palette },
  { id: 'ai', color: 'var(--cat-ai)', icon: Bot },
  { id: 'shopping', color: 'var(--cat-shopping)', icon: ShoppingBag },
  { id: 'music', color: 'var(--cat-music)', icon: Music },
  { id: 'health', color: 'var(--cat-health)', icon: HeartPulse },
  { id: 'productivity', color: 'var(--cat-productivity)', icon: Briefcase },
  { id: 'storage', color: 'var(--cat-storage)', icon: Cloud },
  { id: 'other', color: 'var(--cat-other)', icon: Shapes },
];

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id);

const byId = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;

export const categoryById = (id: CategoryId) => byId[id];
export const categoryColor = (id: CategoryId) => byId[id].color;

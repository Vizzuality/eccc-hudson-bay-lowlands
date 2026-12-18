import {
  BirdIcon,
  HandHeartIcon,
  LayersIcon,
  LeafIcon,
  PickaxeIcon,
} from "lucide-react";

const CATEGORY_ICON_MAP = {
  0: LayersIcon,
  1: LeafIcon,
  2: HandHeartIcon,
  3: PickaxeIcon,
  4: BirdIcon,
} as const;

const CATEGORY_ORDER = [2, 1, 4, 3];

type CategoryIconId = keyof typeof CATEGORY_ICON_MAP;

type CategoryIconComponent = (typeof CATEGORY_ICON_MAP)[CategoryIconId];

function hasCategoryIcon(id: number): id is CategoryIconId {
  return id in CATEGORY_ICON_MAP;
}

export function getCategoryIcon(id: number): CategoryIconComponent | null {
  return hasCategoryIcon(id) ? CATEGORY_ICON_MAP[id] : null;
}

function categoryRank(id: number): number {
  const rank = CATEGORY_ORDER.indexOf(id);
  return rank === -1 ? CATEGORY_ORDER.length : rank;
}

export function sortByCategoryOrder<T extends { id: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => categoryRank(a.id) - categoryRank(b.id));
}

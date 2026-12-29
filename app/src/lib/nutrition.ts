import { uid } from './id';
import type { FoodEntry, FoodPortion, Meal, SavedMeal } from './types';

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snacks' },
];

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Local midnight of a YYYY-MM-DD day, or null if it isn't a real date. */
export function parseDay(key: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? '');
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return dayKey(d) === key ? d : null;
}

export type FoodTotals = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  count: number;
  /** Foods logged without calories, so the total is known to be too low. */
  missingKcal: number;
};

export function dayTotals(entries: FoodPortion[]): FoodTotals {
  const t: FoodTotals = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, count: entries.length, missingKcal: 0 };
  for (const e of entries) {
    t.kcal += e.kcal ?? 0;
    t.proteinG += e.proteinG ?? 0;
    t.carbsG += e.carbsG ?? 0;
    t.fatG += e.fatG ?? 0;
    if (e.kcal === undefined) t.missingKcal++;
  }
  return t;
}

/** At most one decimal: 10.5 g, 50 g. */
export const formatGrams = (g: number) => `${Math.round(g * 10) / 10} g`;

/** "Protein 10 g · Carbs 50 g · Fat 5 g", leaving out values that aren't known. */
export function formatMacros(v: Pick<FoodEntry, 'proteinG' | 'carbsG' | 'fatG'>): string {
  const parts: [string, number | undefined][] = [
    ['Protein', v.proteinG],
    ['Carbs', v.carbsG],
    ['Fat', v.fatG],
  ];
  return parts.flatMap(([label, g]) => (g === undefined ? [] : [`${label} ${formatGrams(g)}`])).join(' · ');
}

/** Log entries for every food in a saved meal, in order. */
export function entriesFromMeal(saved: SavedMeal, day: string, meal: Meal, now = Date.now()): FoodEntry[] {
  return saved.foods.map((f, i) => ({ ...f, id: uid(), day, meal, createdAt: now + i }));
}

/** Foods logged before, each name once with its latest values. Expects entries newest first. */
export function recentFoods(entries: FoodEntry[], query: string, limit = 8): FoodEntry[] {
  const q = query.trim().toLowerCase();
  const seen = new Set<string>();
  const out: FoodEntry[] = [];
  for (const e of entries) {
    const name = e.name.trim().toLowerCase();
    if (seen.has(name) || !name.includes(q)) continue;
    seen.add(name);
    out.push(e);
    if (out.length === limit) break;
  }
  return out;
}

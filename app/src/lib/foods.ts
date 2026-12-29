import type { FoodEntry } from './types';

export type FoodGroup = 'Protein' | 'Carbs' | 'Veg & fruit' | 'Fats';
export const FOOD_GROUPS: FoodGroup[] = ['Protein', 'Carbs', 'Veg & fruit', 'Fats'];

/** A built-in food, with USDA values per 100 g. */
export interface CommonFood {
  name: string;
  group: FoodGroup;
  /** USDA FoodData Central entry the values come from: https://fdc.nal.usda.gov/food-details/<fdcId>/nutrients */
  fdcId: number;
  /** g, ml, or a piece such as "slice". */
  unit: string;
  /** Weight of one unit in grams. */
  unitGrams: number;
  /** Amount filled in when the food is picked. */
  portion: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const food = (
  group: FoodGroup,
  name: string,
  fdcId: number,
  portion: string,
  [kcal, proteinG, carbsG, fatG]: [number, number, number, number],
  [unit, unitGrams]: [string, number] = ['g', 1],
): CommonFood => ({ group, name, fdcId, portion, unit, unitGrams, kcal, proteinG, carbsG, fatG });

/**
 * Per 100 g: kcal, protein, carbs, fat, from USDA FoodData Central (SR Legacy). Piece weights are
 * USDA's too (a whey scoop is its 1/3 cup, 32 g). Names say cooked or dry, because the weight differs a lot.
 */
export const COMMON_FOODS: CommonFood[] = [
  food('Protein', 'Chicken breast (cooked)', 171477, '150 g', [165, 31, 0, 3.57]),
  food('Protein', 'Chicken thigh (cooked, no skin)', 172388, '150 g', [179, 24.8, 0, 8.15]),
  food('Protein', 'Turkey breast (cooked)', 171496, '150 g', [147, 30.1, 0, 2.08]),
  food('Protein', 'Lean ground beef (10% fat, cooked)', 174031, '150 g', [217, 26.1, 0, 11.8]),
  food('Protein', 'Steak, sirloin (cooked, lean)', 168634, '200 g', [183, 30.6, 0, 5.79]),
  food('Protein', 'Salmon (cooked)', 175168, '150 g', [206, 22.1, 0, 12.4]),
  food('Protein', 'Cod (cooked)', 171956, '150 g', [105, 22.8, 0, 0.86]),
  food('Protein', 'Tuna (canned in water, drained)', 173709, '120 g', [86, 19.4, 0, 0.96]),
  food('Protein', 'Shrimp (cooked)', 175180, '150 g', [99, 24, 0.2, 0.28]),
  food('Protein', 'Eggs', 171287, '2 large', [143, 12.6, 0.72, 9.51], ['large', 50]),
  food('Protein', 'Egg whites', 172183, '4 large', [52, 10.9, 0.73, 0.17], ['large', 33]),
  food('Protein', 'Whey protein', 173180, '1 scoop', [352, 78.1, 6.25, 1.56], ['scoop', 32]),
  food('Protein', 'Greek yogurt (0% fat)', 170894, '200 g', [59, 10.2, 3.6, 0.39]),
  food('Protein', 'Cottage cheese (2% fat)', 172182, '200 g', [81, 10.4, 4.76, 2.27]),
  food('Protein', 'Milk (2% fat)', 171267, '250 ml', [50, 3.3, 4.8, 1.98], ['ml', 1.03]),
  food('Protein', 'Tofu (firm)', 172475, '150 g', [144, 17.3, 2.78, 8.72]),
  food('Carbs', 'White rice (cooked)', 168878, '200 g', [130, 2.69, 28.2, 0.28]),
  food('Carbs', 'Brown rice (cooked)', 169704, '200 g', [123, 2.74, 25.6, 0.97]),
  food('Carbs', 'Potatoes (boiled)', 170438, '250 g', [87, 1.87, 20.1, 0.1]),
  food('Carbs', 'Sweet potato (baked)', 168483, '200 g', [90, 2.01, 20.7, 0.15]),
  food('Carbs', 'Oats (dry)', 173904, '80 g', [379, 13.2, 67.7, 6.52]),
  food('Carbs', 'Pasta (cooked)', 168928, '200 g', [158, 5.8, 30.9, 0.93]),
  food('Carbs', 'Quinoa (cooked)', 168917, '200 g', [120, 4.4, 21.3, 1.92]),
  food('Carbs', 'Whole wheat bread', 172688, '2 slices', [252, 12.4, 42.7, 3.5], ['slice', 32]),
  food('Carbs', 'Rice cakes', 170250, '2 cakes', [387, 8.2, 81.5, 2.8], ['cake', 9]),
  food('Carbs', 'Lentils (cooked)', 172421, '200 g', [116, 9.02, 20.1, 0.38]),
  food('Carbs', 'Black beans (cooked)', 173735, '150 g', [132, 8.86, 23.7, 0.54]),
  food('Veg & fruit', 'Broccoli (cooked)', 169967, '150 g', [35, 2.38, 7.18, 0.41]),
  food('Veg & fruit', 'Green beans (cooked)', 169141, '150 g', [35, 1.89, 7.88, 0.28]),
  food('Veg & fruit', 'Asparagus (cooked)', 168390, '150 g', [22, 2.4, 4.11, 0.22]),
  food('Veg & fruit', 'Spinach (raw)', 168462, '50 g', [23, 2.86, 3.63, 0.39]),
  food('Veg & fruit', 'Banana', 173944, '1 medium', [89, 1.09, 22.8, 0.33], ['medium', 118]),
  food('Veg & fruit', 'Apple', 171688, '1 medium', [52, 0.26, 13.8, 0.17], ['medium', 182]),
  food('Veg & fruit', 'Blueberries', 171711, '100 g', [57, 0.74, 14.5, 0.33]),
  food('Fats', 'Peanut butter', 172470, '30 g', [598, 22.2, 22.3, 51.4]),
  food('Fats', 'Almonds', 170567, '30 g', [579, 21.2, 21.6, 49.9]),
  food('Fats', 'Avocado', 171705, '100 g', [160, 2, 8.53, 14.7]),
  food('Fats', 'Olive oil', 171413, '10 g', [884, 0, 0, 100]),
];

export type Nutrition = Pick<FoodEntry, 'kcal' | 'proteinG' | 'carbsG' | 'fatG'>;

/** Nutrition for "2 slices", "2" (in the food's unit) or "60 g"; null when the unit is another one. */
export function nutritionFor(f: CommonFood, amount: string): Nutrition | null {
  const m = /^(\d+(?:[.,]\d+)?)\s*([a-z]*)$/i.exec(amount.trim());
  if (!m) return null;
  const unit = m[2].toLowerCase();
  if (unit && unit !== 'g' && unit !== f.unit && unit !== `${f.unit}s`) return null;
  const x = (Number(m[1].replace(',', '.')) * (unit === 'g' ? 1 : f.unitGrams)) / 100;
  const g = (v: number) => Math.round(v * x * 10) / 10;
  return { kcal: Math.round(f.kcal * x), proteinG: g(f.proteinG), carbsG: g(f.carbsG), fatG: g(f.fatG) };
}

/** Adds the food's unit to a bare number, so "180" is stored as "180 g" and "3" as "3 slices". */
export function withUnit(f: CommonFood, amount: string): string {
  const a = amount.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(a)) return a;
  const plural = ['slice', 'cake', 'scoop'].includes(f.unit) && Number(a.replace(',', '.')) !== 1;
  return `${a} ${f.unit}${plural ? 's' : ''}`;
}

/** Built-in foods whose name has every typed word; with nothing typed, the chosen group. */
export function searchFoods(query: string, group: FoodGroup): CommonFood[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return COMMON_FOODS.filter((f) => f.group === group);
  return COMMON_FOODS.filter((f) => words.every((w) => f.name.toLowerCase().includes(w)));
}

/** The built-in food a logged one came from, unless its values were changed by hand. */
export function sourceFood(e: Pick<FoodEntry, 'name' | 'amount'> & Nutrition): CommonFood | null {
  const f = COMMON_FOODS.find((c) => c.name === e.name);
  const v = f && nutritionFor(f, e.amount);
  return v && v.kcal === e.kcal && v.proteinG === e.proteinG && v.carbsG === e.carbsG && v.fatG === e.fatG ? f : null;
}

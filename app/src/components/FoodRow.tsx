import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { formatGrams, formatMacros, type FoodTotals } from '../lib/nutrition';
import type { FoodPortion } from '../lib/types';
import { Body, styles, useTheme } from './ui';

/** A food with its amount and values; tapping it opens it for editing. */
export function FoodRow({ food, onPress }: { food: FoodPortion; onPress: () => void }) {
  const t = useTheme();
  const details = [food.amount, formatMacros(food)].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint="Opens this food to edit or delete it"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}
    >
      <View style={{ flex: 1 }}>
        <Body style={{ fontWeight: '600' }}>{food.name}</Body>
        {details ? <Body muted style={{ fontSize: 13 }}>{details}</Body> : null}
      </View>
      <Body muted={food.kcal === undefined}>{food.kcal === undefined ? '– kcal' : `${Math.round(food.kcal)} kcal`}</Body>
      <Ionicons name="chevron-forward" size={16} color={t.muted} />
    </Pressable>
  );
}

/** Protein, carbs and fat side by side. */
export function Macros({ totals }: { totals: FoodTotals }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {([['Protein', totals.proteinG], ['Carbs', totals.carbsG], ['Fat', totals.fatG]] as const).map(([label, grams]) => (
        <View key={label} style={{ flex: 1 }}>
          <Text style={[styles.label, { color: t.muted }]}>{label}</Text>
          <Text style={{ color: t.text, fontSize: 18, fontWeight: '700' }}>{formatGrams(grams)}</Text>
        </View>
      ))}
    </View>
  );
}

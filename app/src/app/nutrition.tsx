import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodRow, Macros } from '../components/FoodRow';
import { Body, Button, Card, H2, Screen, styles, useTheme } from '../components/ui';
import { addDays, relativeDayLabel } from '../lib/calendar';
import { dayKey, dayTotals, MEALS, parseDay } from '../lib/nutrition';
import { useStore } from '../lib/store';
import type { SavedMeal } from '../lib/types';

/** Food log: what the user ate on one day, by meal, with the day's totals. */
export default function NutritionScreen() {
  const { ready, user, foodEntries, savedMeals } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const todayKey = dayKey(new Date());
  // null = today, so the page moves on by itself after midnight.
  const [selected, setSelected] = useState<string | null>(null);
  const day = selected ?? todayKey;
  const date = parseDay(day)!;
  const isToday = day === todayKey;

  // Logged order within the day (the store keeps the newest first).
  const entries = useMemo(() => foodEntries.filter((f) => f.day === day).reverse(), [foodEntries, day]);
  const totals = dayTotals(entries);

  if (!ready) return <Screen />;
  if (!user) return <Redirect href="/" />;

  const move = (n: number) => {
    const next = dayKey(addDays(date, n));
    setSelected(next >= todayKey ? null : next);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 + insets.bottom, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <DayButton icon="chevron-back" label="Previous day" onPress={() => move(-1)} />
          <Pressable onPress={() => setSelected(null)} disabled={isToday} accessibilityRole="button" accessibilityHint="Goes back to today" style={{ alignItems: 'center' }}>
            <H2>{relativeDayLabel(date)}</H2>
            <Body muted style={{ fontSize: 13 }}>
              {date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
            </Body>
          </Pressable>
          <DayButton icon="chevron-forward" label="Next day" disabled={isToday} onPress={() => move(1)} />
        </View>

        <Card style={{ gap: 12 }}>
          <View>
            <Text style={[styles.label, { color: t.muted }]}>Calories</Text>
            <Text style={{ color: t.text, fontSize: 32, fontWeight: '800' }}>{Math.round(totals.kcal)} kcal</Text>
            {totals.missingKcal ? (
              <Body muted style={{ fontSize: 13 }}>
                Not counting {totals.missingKcal} food{totals.missingKcal === 1 ? '' : 's'} logged without calories.
              </Body>
            ) : null}
          </View>
          <Macros totals={totals} />
        </Card>

        {MEALS.map((m) => {
          const foods = entries.filter((e) => e.meal === m.id);
          return (
            <Card key={m.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <H2>{m.label}</H2>
                </View>
                {foods.length ? <Body muted>{Math.round(dayTotals(foods).kcal)} kcal</Body> : null}
                <Button
                  title="+ Add"
                  variant="secondary"
                  accessibilityLabel={`Add food to ${m.label}`}
                  onPress={() => router.push({ pathname: '/food/[id]', params: { id: 'new', day, meal: m.id } })}
                />
              </View>
              {foods.map((f) => (
                <FoodRow key={f.id} food={f} onPress={() => router.push({ pathname: '/food/[id]', params: { id: f.id } })} />
              ))}
              {foods.length ? (
                <Button
                  title="Save as meal"
                  variant="ghost"
                  accessibilityLabel={`Save ${m.label} as a meal`}
                  onPress={() => router.push({ pathname: '/meal/[id]', params: { id: 'new', day, meal: m.id } })}
                  style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }}
                />
              ) : null}
            </Card>
          );
        })}

        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <H2>My meals</H2>
            </View>
            <Button
              title="+ New"
              variant="secondary"
              accessibilityLabel="New meal"
              onPress={() => router.push({ pathname: '/meal/[id]', params: { id: 'new' } })}
            />
          </View>
          {savedMeals.length ? null : (
            <Body muted style={{ fontSize: 13 }}>Save foods you eat together, then log them in one tap with + Add.</Body>
          )}
          {savedMeals.map((m) => (
            <SavedMealRow key={m.id} meal={m} />
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}

function DayButton({ icon, label, disabled, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}
    >
      <Ionicons name={icon} size={24} color={t.primary} />
    </Pressable>
  );
}

function SavedMealRow({ meal }: { meal: SavedMeal }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/meal/[id]', params: { id: meal.id } })}
      accessibilityRole="button"
      accessibilityHint="Opens this meal to edit or delete it"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}
    >
      <View style={{ flex: 1 }}>
        <Body style={{ fontWeight: '600' }}>{meal.name}</Body>
        <Body muted style={{ fontSize: 13 }} numberOfLines={2}>{meal.foods.map((f) => f.name).join(', ')}</Body>
      </View>
      <Body>{Math.round(dayTotals(meal.foods).kcal)} kcal</Body>
      <Ionicons name="chevron-forward" size={16} color={t.muted} />
    </Pressable>
  );
}

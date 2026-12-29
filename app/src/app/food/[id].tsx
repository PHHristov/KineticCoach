import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { FoodForm } from '../../components/FoodForm';
import { Body, Chip, Screen, styles, useTheme } from '../../components/ui';
import { relativeDayLabel } from '../../lib/calendar';
import { confirm } from '../../lib/confirm';
import { uid } from '../../lib/id';
import { dayKey, dayTotals, entriesFromMeal, MEALS, parseDay } from '../../lib/nutrition';
import { useStore } from '../../lib/store';
import type { FoodEntry, Meal, SavedMeal } from '../../lib/types';

/** Log a food or a saved meal (id = "new", with the day and meal to put it in), or edit a logged food. */
export default function FoodScreen() {
  const { id, day, meal } = useLocalSearchParams<{ id: string; day?: string; meal?: string }>();
  const { ready, user, foodEntries } = useStore();
  if (!ready) return <Screen />;
  if (!user) return <Redirect href="/" />;
  const existing = foodEntries.find((f) => f.id === id);
  return (
    <LogFood
      key={id}
      existing={existing}
      day={existing?.day ?? (parseDay(day) ? day! : dayKey(new Date()))}
      initialMeal={existing?.meal ?? MEALS.find((m) => m.id === meal)?.id ?? 'snack'}
    />
  );
}

const close = () => (router.canGoBack() ? router.back() : router.replace('/nutrition'));

function LogFood({ existing, day, initialMeal }: { existing?: FoodEntry; day: string; initialMeal: Meal }) {
  const { savedMeals, saveFoodEntry, saveFoodEntries, deleteFoodEntry } = useStore();
  const t = useTheme();
  const [meal, setMeal] = useState(initialMeal);

  const logMeal = (m: SavedMeal) => {
    saveFoodEntries(entriesFromMeal(m, day, meal));
    close();
  };

  const remove = async () => {
    if (!existing || !(await confirm(`Delete ${existing.name}?`, 'It will be removed from your food log.', 'Delete'))) return;
    close();
    deleteFoodEntry(existing.id);
  };

  const mealSuggestions = (query: string) => {
    const q = query.trim().toLowerCase();
    const matches = savedMeals.filter((m) => m.name.toLowerCase().includes(q));
    if (!matches.length) return null;
    return (
      <View style={{ gap: 6 }}>
        <Text style={[styles.label, { color: t.muted }]}>My meals (tap to log all foods)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {matches.map((m) => (
            <Chip key={m.id} label={`${m.name} · ${Math.round(dayTotals(m.foods).kcal)} kcal`} onPress={() => logMeal(m)} />
          ))}
        </View>
      </View>
    );
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: existing ? 'Edit food' : 'Log food' }} />
      <FoodForm
        existing={existing}
        submitTitle={existing ? 'Save' : 'Log food'}
        onSubmit={(food) => {
          saveFoodEntry({ ...food, id: existing?.id ?? uid(), day, meal, createdAt: existing?.createdAt ?? Date.now() });
          close();
        }}
        onDelete={existing ? remove : undefined}
        suggestions={mealSuggestions}
        top={
          <View style={{ gap: 8 }}>
            <Body muted>{relativeDayLabel(parseDay(day)!)}</Body>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {MEALS.map((m) => (
                <Chip key={m.id} label={m.label} active={meal === m.id} onPress={() => setMeal(m.id)} />
              ))}
            </View>
          </View>
        }
      />
    </Screen>
  );
}

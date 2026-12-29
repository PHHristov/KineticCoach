import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodForm } from '../../components/FoodForm';
import { FoodRow, Macros } from '../../components/FoodRow';
import { Body, Button, Card, Field, H2, Screen, styles, useTheme } from '../../components/ui';
import { confirm } from '../../lib/confirm';
import { uid } from '../../lib/id';
import { dayTotals } from '../../lib/nutrition';
import { useStore } from '../../lib/store';
import type { FoodPortion, SavedMeal } from '../../lib/types';

/** Create a saved meal (id = "new", optionally from the foods logged on `day` under `meal`) or edit one. */
export default function MealScreen() {
  const { id, day, meal } = useLocalSearchParams<{ id: string; day?: string; meal?: string }>();
  const { ready, user, savedMeals, foodEntries } = useStore();
  if (!ready) return <Screen />;
  if (!user) return <Redirect href="/" />;
  const existing = savedMeals.find((m) => m.id === id);
  // The log keeps the newest first; a meal lists its foods in the order they were logged.
  const logged = foodEntries.filter((f) => f.day === day && f.meal === meal).reverse();
  const initialFoods = existing?.foods ?? logged.map(({ day: _day, meal: _meal, createdAt: _at, ...food }) => ({ ...food, id: uid() }));
  return <MealEditor key={id} existing={existing} initialFoods={initialFoods} />;
}

const close = () => (router.canGoBack() ? router.back() : router.replace('/nutrition'));

function MealEditor({ existing, initialFoods }: { existing?: SavedMeal; initialFoods: FoodPortion[] }) {
  const { saveMeal, deleteMeal } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(existing?.name ?? '');
  const [foods, setFoods] = useState(initialFoods);
  // The food form: `food` is the one being edited (none = adding), and `n` gives each opening a fresh
  // form. Both stay after closing, so the sheet keeps its content while it slides away.
  const [form, setForm] = useState<{ n: number; food?: FoodPortion }>({ n: 0 });
  const [formOpen, setFormOpen] = useState(false);
  const editingFood = form.food;
  const openForm = (food?: FoodPortion) => {
    setForm({ n: form.n + 1, food });
    setFormOpen(true);
  };
  const totals = dayTotals(foods);
  const valid = name.trim().length > 0 && foods.length > 0;

  const submitFood = (food: Omit<FoodPortion, 'id'>) => {
    setFoods(editingFood ? foods.map((f) => (f.id === editingFood.id ? { ...food, id: f.id } : f)) : [...foods, { ...food, id: uid() }]);
    setFormOpen(false);
  };

  const save = () => {
    if (!valid) return;
    const now = Date.now();
    saveMeal({ id: existing?.id ?? uid(), name: name.trim(), foods, createdAt: existing?.createdAt ?? now, updatedAt: now });
    close();
  };

  const remove = async () => {
    if (!existing || !(await confirm(`Delete ${existing.name}?`, 'Days you already logged it on keep their foods.', 'Delete'))) return;
    close();
    deleteMeal(existing.id);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: existing ? 'Edit meal' : 'New meal' }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 + insets.bottom, maxWidth: 560, width: '100%', alignSelf: 'center' }}
      >
        <Field label="Meal name" value={name} onChangeText={setName} placeholder="e.g. Chicken, rice and broccoli" autoFocus={!existing} />

        <Card style={{ gap: 12 }}>
          <View>
            <Text style={[styles.label, { color: t.muted }]}>Whole meal</Text>
            <Text style={{ color: t.text, fontSize: 28, fontWeight: '800' }}>{Math.round(totals.kcal)} kcal</Text>
            {totals.missingKcal ? (
              <Body muted style={{ fontSize: 13 }}>
                Not counting {totals.missingKcal} food{totals.missingKcal === 1 ? '' : 's'} without calories.
              </Body>
            ) : null}
          </View>
          <Macros totals={totals} />
        </Card>

        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <H2>Foods</H2>
            </View>
            <Button title="+ Add food" variant="secondary" onPress={() => openForm()} />
          </View>
          {foods.length ? null : <Body muted>Add at least one food.</Body>}
          {foods.map((f) => (
            <FoodRow key={f.id} food={f} onPress={() => openForm(f)} />
          ))}
        </Card>

        <Button big title="Save meal" disabled={!valid} onPress={save} />
        {existing ? <Button title="Delete" variant="danger" onPress={remove} /> : null}
      </ScrollView>

      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <Screen style={{ paddingTop: insets.top }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12 }}>
            <H2>{editingFood ? 'Edit food' : 'Add food'}</H2>
            <Button title="Cancel" variant="ghost" onPress={() => setFormOpen(false)} />
          </View>
          <FoodForm
            key={form.n}
            existing={editingFood}
            submitTitle={editingFood ? 'Done' : 'Add to meal'}
            onSubmit={submitFood}
            onDelete={
              editingFood
                ? () => {
                    setFoods(foods.filter((f) => f.id !== editingFood.id));
                    setFormOpen(false);
                  }
                : undefined
            }
          />
        </Screen>
      </Modal>
    </Screen>
  );
}

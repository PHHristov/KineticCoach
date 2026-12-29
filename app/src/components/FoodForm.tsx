import { useState, type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FOOD_GROUPS, nutritionFor, searchFoods, sourceFood, withUnit, type CommonFood, type FoodGroup, type Nutrition } from '../lib/foods';
import { recentFoods } from '../lib/nutrition';
import { parseOptional } from '../lib/parse';
import { useStore } from '../lib/store';
import type { FoodPortion } from '../lib/types';
import { Body, Button, Card, Chip, Field, styles, useTheme } from './ui';

const text = (v: number | undefined) => v?.toString() ?? '';

/**
 * Form for one food and its amount: search the built-in and earlier foods, or type the values.
 * Used to log a food and to put one in a saved meal.
 */
export function FoodForm({
  existing,
  submitTitle,
  onSubmit,
  onDelete,
  top,
  suggestions,
}: {
  existing?: FoodPortion;
  submitTitle: string;
  onSubmit: (food: Omit<FoodPortion, 'id'>) => void;
  onDelete?: () => void;
  /** Shown above the food name. */
  top?: ReactNode;
  /** Extra suggestions shown first while no food is picked, given what is typed. */
  suggestions?: (query: string) => ReactNode;
}) {
  const { foodEntries } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(existing?.name ?? '');
  const [amount, setAmount] = useState(existing?.amount ?? '');
  const [kcal, setKcal] = useState(text(existing?.kcal));
  const [protein, setProtein] = useState(text(existing?.proteinG));
  const [carbs, setCarbs] = useState(text(existing?.carbsG));
  const [fat, setFat] = useState(text(existing?.fatG));
  const [group, setGroup] = useState<FoodGroup>('Protein');
  // The built-in food the values are calculated from; null once the user changes a value or the name.
  const [source, setSource] = useState<CommonFood | null>(existing ? sourceFood(existing) : null);

  const k = parseOptional(kcal, 0, 10000);
  const p = parseOptional(protein, 0, 1000);
  const c = parseOptional(carbs, 0, 1000);
  const f = parseOptional(fat, 0, 1000);
  const errors = [
    k.error && `Calories: ${k.error}`,
    p.error && `Protein: ${p.error}`,
    c.error && `Carbs: ${c.error}`,
    f.error && `Fat: ${f.error}`,
  ].filter((e): e is string => !!e);
  const valid = name.trim().length > 0 && !errors.length;

  // Once a built-in food is picked, the lists make way for its amount and values.
  const picking = !existing && !source;
  const recent = picking ? recentFoods(foodEntries, name) : [];
  const common = picking ? searchFoods(name, group).filter((c) => !recent.some((e) => e.name === c.name)) : [];
  const unreadableAmount = !!source && !!amount.trim() && !nutritionFor(source, amount);

  const setValues = (v: Nutrition) => {
    setKcal(text(v.kcal));
    setProtein(text(v.proteinG));
    setCarbs(text(v.carbsG));
    setFat(text(v.fatG));
  };

  const fill = (e: FoodPortion) => {
    setName(e.name);
    setAmount(e.amount);
    setValues(e);
    setSource(sourceFood(e));
  };

  const pick = (c: CommonFood) => {
    setName(c.name);
    setAmount(c.portion);
    setValues(nutritionFor(c, c.portion) ?? {});
    setSource(c);
  };

  const changeAmount = (a: string) => {
    setAmount(a);
    if (source) setValues(nutritionFor(source, a) ?? {});
  };

  /** Typing in a field by hand stops the automatic calculation. */
  const byHand = (set: (v: string) => void) => (v: string) => {
    set(v);
    setSource(null);
  };

  const save = () => {
    if (!valid) return;
    onSubmit({
      name: name.trim(),
      amount: source ? withUnit(source, amount) : amount.trim(),
      kcal: k.value,
      proteinG: p.value,
      carbsG: c.value,
      fatG: f.value,
    });
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 + insets.bottom, maxWidth: 560, width: '100%', alignSelf: 'center' }}
    >
      {top}

      <Field label="Food" value={name} onChangeText={byHand(setName)} placeholder="e.g. Chicken and rice" autoFocus={!existing} />
      {picking ? suggestions?.(name) : null}
      {recent.length ? (
        <View style={{ gap: 6 }}>
          <Text style={[styles.label, { color: t.muted }]}>Eaten before</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {recent.map((e) => (
              <Chip key={e.id} label={e.kcal === undefined ? e.name : `${e.name} · ${Math.round(e.kcal)} kcal`} onPress={() => fill(e)} />
            ))}
          </View>
        </View>
      ) : null}

      {picking && (common.length || !name.trim()) ? (
        <View style={{ gap: 8 }}>
          <Text style={[styles.label, { color: t.muted }]}>Common foods</Text>
          {name.trim() ? null : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {FOOD_GROUPS.map((g) => (
                <Chip key={g} label={g} active={group === g} onPress={() => setGroup(g)} />
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {common.map((c) => (
              <Chip key={c.name} label={c.name} onPress={() => pick(c)} />
            ))}
          </View>
        </View>
      ) : null}

      <Card style={{ gap: 12 }}>
        <Body muted style={{ fontSize: 13 }}>
          {source
            ? 'Change the amount and the values follow. They are USDA averages; check the label if you need them exact.'
            : 'Optional. Enter the values for the whole amount.'}
        </Body>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field label="Amount" value={amount} onChangeText={changeAmount} placeholder="e.g. 150 g" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Calories (kcal)" value={kcal} onChangeText={byHand(setKcal)} keyboardType="decimal-pad" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field label="Protein (g)" value={protein} onChangeText={byHand(setProtein)} keyboardType="decimal-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Carbs (g)" value={carbs} onChangeText={byHand(setCarbs)} keyboardType="decimal-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Fat (g)" value={fat} onChangeText={byHand(setFat)} keyboardType="decimal-pad" />
          </View>
        </View>
        {unreadableAmount ? (
          <Text style={{ color: t.danger, fontSize: 13 }}>Enter the amount like "{source.portion}"{source.unit === 'g' ? '' : ' or in grams, like "100 g",'} to calculate the values.</Text>
        ) : null}
        {errors.map((e) => (
          <Text key={e} style={{ color: t.danger, fontSize: 13 }}>
            {e}
          </Text>
        ))}
      </Card>

      <Button big title={submitTitle} disabled={!valid} onPress={save} />
      {onDelete ? <Button title="Delete" variant="danger" onPress={onDelete} /> : null}
    </ScrollView>
  );
}

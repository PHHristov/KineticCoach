import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseGuide } from './pose/ExerciseGuide';
import { Body, Button, Card, Chip, H1, H2, Screen, useTheme } from './ui';
import { MAT_LEVELS, type MatLevel, type MatSession } from '../lib/mat';
import { estimateWorkout } from '../lib/plan';
import { howToFor } from '../lib/pose/exercises';
import { setVoiceEnabled } from '../lib/voice';
import { useStore } from '../lib/store';
import { PLAN_TEMPLATES, type PlanTemplate } from '../lib/templates';
import type { Exercise } from '../lib/types';

const minutes = (sec: number) => `${Math.max(1, Math.round(sec / 60))} min`;

/** A tab for one mat practice (Pilates or yoga): your own workouts, ready-made sessions and plans, and the exercises. */
export function MatTab({
  type,
  kind,
  intro,
  sessions: allSessions,
  exercises,
  exerciseWord,
}: {
  type: 'Pilates' | 'Yoga';
  kind: PlanTemplate['kind'];
  intro: string;
  sessions: MatSession[];
  exercises: Exercise[];
  /** What this practice calls an exercise, singular ("exercise", "pose"). */
  exerciseWord: string;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { workouts, plans, settings, saveWorkouts, savePlan } = useStore();
  const [level, setLevel] = useState<MatLevel | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [watching, setWatching] = useState<{ id: string; name: string } | null>(null);
  const watchingGuide = watching ? howToFor(watching.id) : undefined;

  // One preview copy per session, for its length and exercise list (not saved).
  const previews = useMemo(() => new Map(allSessions.map((s) => [s.id, s.build()])), [allSessions]);
  // Workouts that belong to a plan are listed with the plan, not here.
  const inPlans = new Set(plans.flatMap((p) => p.workoutIds));
  const mine = workouts.filter((w) => w.type === type && !inPlans.has(w.id));
  const matPlans = PLAN_TEMPLATES.filter((p) => p.kind === kind);
  const sessions = allSessions.filter((s) => !level || s.level === level);

  const openSession = (s: MatSession) => {
    const have = mine.find((w) => w.name === s.name);
    if (have) {
      router.push({ pathname: '/workout/[id]', params: { id: have.id } });
      return;
    }
    const w = s.build();
    saveWorkouts([w]);
    router.push({ pathname: '/workout/[id]', params: { id: w.id } });
  };

  const openPlan = (tpl: PlanTemplate) => {
    const have = plans.find((p) => p.name === tpl.name);
    if (have) {
      router.push({ pathname: '/plan/[id]', params: { id: have.id } });
      return;
    }
    const { plan, workouts: ws } = tpl.build();
    saveWorkouts(ws);
    savePlan(plan);
    router.push({ pathname: '/plan/[id]', params: { id: plan.id } });
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 + insets.bottom, maxWidth: 720, width: '100%', alignSelf: 'center' }}
      >
        <H1>{type}</H1>
        <Body muted>{intro}</Body>

        {mine.length ? (
          <View style={{ gap: 10, marginTop: 8 }}>
            <H2>Your {type} workouts</H2>
            {mine.map((w) => (
              <Pressable key={w.id} accessibilityRole="link" onPress={() => router.push({ pathname: '/workout/[id]', params: { id: w.id } })}>
                <Card>
                  <H2>{w.name}</H2>
                  <Body muted>
                    {w.items.length} {exerciseWord}s · ~{minutes(estimateWorkout(w).totalSec)}
                  </Body>
                </Card>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={{ gap: 10, marginTop: 8 }}>
          <H2>Sessions</H2>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip label="All" active={!level} onPress={() => setLevel(null)} />
            {MAT_LEVELS.map((l) => (
              <Chip key={l} label={l} active={level === l} onPress={() => setLevel(l)} />
            ))}
          </View>
          {sessions.map((s) => {
            const preview = previews.get(s.id)!;
            const have = mine.some((w) => w.name === s.name);
            return (
              <Card key={s.id} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <H2>{s.name}</H2>
                  <Text style={{ color: t.primary, fontWeight: '800', fontSize: 12 }}>{s.level.toUpperCase()}</Text>
                </View>
                <Body muted>
                  ~{minutes(estimateWorkout(preview).totalSec)} · {preview.items.length} {exerciseWord}s
                </Body>
                <Body>{s.summary}</Body>
                <Body muted style={{ fontSize: 13 }} numberOfLines={2}>
                  {preview.items.map((i) => i.exerciseName).join(' · ')}
                </Body>
                <Button title={have ? 'Open' : 'Add and open'} accessibilityLabel={`${have ? 'Open' : 'Add and open'} ${s.name}`} variant={have ? 'secondary' : 'primary'} onPress={() => openSession(s)} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
              </Card>
            );
          })}
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <H2>Plans</H2>
          <Body muted style={{ fontSize: 13 }}>A week of {type} sessions. Pick your days and they appear on your calendar.</Body>
          {matPlans.map((tpl) => {
            const have = plans.some((p) => p.name === tpl.name);
            return (
              <Card key={tpl.id} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <H2>{tpl.name}</H2>
                  <Text style={{ color: t.primary, fontWeight: '800', fontSize: 12 }}>{tpl.daysPerWeek} DAYS/WEEK</Text>
                </View>
                <Body muted>{tpl.summary}</Body>
                <Button title={have ? 'Open' : 'Add to my plans'} accessibilityLabel={have ? `Open ${tpl.name}` : `Add ${tpl.name} to my plans`} variant={have ? 'secondary' : 'primary'} onPress={() => openPlan(tpl)} style={{ alignSelf: 'flex-start' }} />
              </Card>
            );
          })}
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <H2>{exerciseWord[0].toUpperCase() + exerciseWord.slice(1)}s</H2>
          <Body muted style={{ fontSize: 13 }}>
            Tap one to see how to do it; ▶ marks the ones with an animated demo. They're also in the exercise library for your own workouts.
          </Body>
          <Card style={{ paddingVertical: 4 }}>
            {exercises.map((e, i) => {
              const expanded = open === e.id;
              const hasDemo = !!howToFor(e.id);
              return (
                <View key={e.id} style={{ paddingVertical: 12, gap: 4, borderTopWidth: i ? 1 : 0, borderTopColor: t.border }}>
                  <Pressable onPress={() => setOpen(expanded ? null : e.id)} accessibilityRole="button" accessibilityState={{ expanded }} style={{ gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <Text style={{ color: t.text, fontSize: 16, fontWeight: '700', flex: 1 }}>
                        {e.name}
                        {hasDemo ? <Text style={{ color: t.primary }}>  ▶</Text> : null}
                      </Text>
                      <Text style={{ color: t.muted, fontSize: 12 }}>{e.defaultMode === 'time' ? 'TIMED' : 'REPS'} {expanded ? '▲' : '▼'}</Text>
                    </View>
                    {expanded && e.description ? <Body muted>{e.description}</Body> : null}
                  </Pressable>
                  {/* Outside the row's Pressable: a button can't sit inside another button. */}
                  {expanded && hasDemo ? (
                    <Button title="▶ Watch how" variant="secondary" onPress={() => setWatching({ id: e.id, name: e.name })} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
                  ) : null}
                </View>
              );
            })}
          </Card>
        </View>
      </ScrollView>
      {watching && watchingGuide ? (
        <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setWatching(null)}>
          <ExerciseGuide
            name={watching.name}
            guide={watchingGuide.guide}
            joint={watchingGuide.joint}
            voice={settings.voiceEnabled}
            onClose={() => {
              setWatching(null);
              setVoiceEnabled(settings.voiceEnabled);
            }}
          />
        </Modal>
      ) : null}
    </Screen>
  );
}

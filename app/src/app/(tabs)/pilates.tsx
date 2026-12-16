import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseGuide } from '../../components/pose/ExerciseGuide';
import { Body, Button, Card, Chip, H1, H2, Screen, useTheme } from '../../components/ui';
import { PILATES_EXERCISES, PILATES_SESSIONS, type PilatesLevel, type PilatesSession } from '../../lib/pilates';
import { estimateWorkout } from '../../lib/plan';
import { howToFor } from '../../lib/pose/exercises';
import { setVoiceEnabled } from '../../lib/voice';
import { useStore } from '../../lib/store';
import { PLAN_TEMPLATES, type PlanTemplate } from '../../lib/templates';

const minutes = (sec: number) => `${Math.max(1, Math.round(sec / 60))} min`;

const LEVELS: PilatesLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

/** Mat Pilates: ready-made sessions and plans, your own Pilates workouts, and the exercises. */
export default function PilatesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { workouts, plans, settings, saveWorkouts, savePlan } = useStore();
  const [level, setLevel] = useState<PilatesLevel | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [watching, setWatching] = useState<{ id: string; name: string } | null>(null);
  const watchingGuide = watching ? howToFor(watching.id) : undefined;

  // One preview copy per session, for its length and exercise list (not saved).
  const previews = useMemo(() => new Map(PILATES_SESSIONS.map((s) => [s.id, s.build()])), []);
  // Workouts that belong to a plan are listed with the plan, not here.
  const inPlans = new Set(plans.flatMap((p) => p.workoutIds));
  const mine = workouts.filter((w) => w.type === 'Pilates' && !inPlans.has(w.id));
  const pilatesPlans = PLAN_TEMPLATES.filter((p) => p.kind === 'pilates');
  const sessions = PILATES_SESSIONS.filter((s) => !level || s.level === level);

  const openSession = (s: PilatesSession) => {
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
        <H1>Pilates</H1>
        <Body muted>Mat Pilates: slow, controlled moves, steady breathing and a strong centre. All you need is a mat.</Body>

        {mine.length ? (
          <View style={{ gap: 10, marginTop: 8 }}>
            <H2>Your Pilates workouts</H2>
            {mine.map((w) => (
              <Pressable key={w.id} accessibilityRole="link" onPress={() => router.push({ pathname: '/workout/[id]', params: { id: w.id } })}>
                <Card>
                  <H2>{w.name}</H2>
                  <Body muted>
                    {w.items.length} exercises · ~{minutes(estimateWorkout(w).totalSec)}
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
            {LEVELS.map((l) => (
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
                  ~{minutes(estimateWorkout(preview).totalSec)} · {preview.items.length} exercises
                </Body>
                <Body>{s.summary}</Body>
                <Body muted style={{ fontSize: 13 }} numberOfLines={2}>
                  {preview.items.map((i) => i.exerciseName).join(' · ')}
                </Body>
                <Button title={have ? 'Open' : 'Add and open'} variant={have ? 'secondary' : 'primary'} onPress={() => openSession(s)} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
              </Card>
            );
          })}
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <H2>Plans</H2>
          <Body muted style={{ fontSize: 13 }}>A week of Pilates sessions. Pick your days and they appear on your calendar.</Body>
          {pilatesPlans.map((tpl) => {
            const have = plans.some((p) => p.name === tpl.name);
            return (
              <Card key={tpl.id} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <H2>{tpl.name}</H2>
                  <Text style={{ color: t.primary, fontWeight: '800', fontSize: 12 }}>{tpl.daysPerWeek} DAYS/WEEK</Text>
                </View>
                <Body muted>{tpl.summary}</Body>
                <Button title={have ? 'Open' : 'Add to my plans'} variant={have ? 'secondary' : 'primary'} onPress={() => openPlan(tpl)} style={{ alignSelf: 'flex-start' }} />
              </Card>
            );
          })}
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <H2>Exercises</H2>
          <Body muted style={{ fontSize: 13 }}>
            Tap an exercise to see how to do it; ▶ marks the ones with an animated demo. They're also in the exercise library for your own workouts.
          </Body>
          <Card style={{ paddingVertical: 4 }}>
            {PILATES_EXERCISES.map((e, i) => {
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

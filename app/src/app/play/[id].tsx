import { useScreenAwake } from '../../lib/keepAwake';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, H2, Screen, useTheme } from '../../components/ui';
import { FinishScreen, type PersonalBest } from '../../components/FinishScreen';
import { ExercisesLeft, SetProgressBar } from '../../components/WorkoutProgress';
import { ExerciseGuide } from '../../components/pose/ExerciseGuide';
import { WorkoutFormCheck } from '../../components/pose/WorkoutFormCheck';
import { confirm } from '../../lib/confirm';
import { isBodyweight } from '../../lib/exercises';
import { formatDuration, uid } from '../../lib/id';
import { buildSteps, type Step } from '../../lib/plan';
import { formExerciseFor, howToFor } from '../../lib/pose/exercises';
import { garminSupported, sendWatchCue, sendWatchState, useWatchMessages, type WatchCommand, type WatchState } from '../../lib/garmin';
import { useStore } from '../../lib/store';
import { setVolume } from '../../lib/stats';
import type { CompletedSession, LoggedSet, WorkoutItem } from '../../lib/types';
import { say, setVoiceEnabled, stopVoice } from '../../lib/voice';

/* ---------- spoken cues ---------- */

function workPhrase(item: WorkoutItem) {
  const load = item.weightKg > 0 ? ` at ${item.weightKg} kilos` : '';
  return item.mode === 'reps' ? `${item.reps} ${item.exerciseName}${load}` : `${item.exerciseName}, ${item.durationSec} seconds${load}`;
}

function announce(step: Step): string {
  switch (step.kind) {
    case 'prep':
      return `Get ready. First up: ${workPhrase(step.next)}.`;
    case 'work':
      return step.item.sets > 1
        ? `Set ${step.setNumber} of ${step.item.sets}. ${workPhrase(step.item)}. Go!`
        : `${workPhrase(step.item)}. Go!`;
    case 'rest':
      if (step.active) return `${step.active.exerciseName}, ${step.durationSec} seconds. Keep moving!`;
      return step.betweenExercises
        ? `Rest ${step.durationSec} seconds. Next: ${step.next.exerciseName}.`
        : `Rest ${step.durationSec} seconds.`;
  }
}

/* ---------- screen ---------- */

export default function Player() {
  useScreenAwake();
  const { id, demo } = useLocalSearchParams<{ id: string; demo?: string }>();
  const { workouts, settings, updateSettings, logSession, ready, schedule, plans, history } = useStore();
  const workout = workouts.find((w) => w.id === id);
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const steps = useMemo(() => (workout ? buildSteps(workout, settings.prepSec) : []), [workout, settings.prepSec]);
  const totalSets = useMemo(() => steps.filter((s) => s.kind === 'work').length, [steps]);

  const [index, setIndex] = useState(0);
  const [stepStart, setStepStart] = useState(() => Date.now());
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [extraSec, setExtraSec] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);
  const [voiceOn, setVoiceOn] = useState(settings.voiceEnabled);
  const [howToOpen, setHowToOpen] = useState(false);
  /** The workout starts once the user has chosen camera on/off on the start screen. */
  const [started, setStarted] = useState(false);
  const [cameraOn, setCameraOn] = useState(settings.formCheckInWorkout);

  const startedAt = useRef(Date.now());
  const finishedAt = useRef(Date.now());
  const [personalBests, setPersonalBests] = useState<PersonalBest[]>([]);
  const stats = useRef({ workSec: 0, restSec: 0 });
  const lastSpokenSecond = useRef<number | null>(null);
  /** Sets the user finished, keyed by step index so redoing a set replaces it. */
  const logged = useRef(new Map<number, LoggedSet>());
  /** What the user entered for the current set. */
  const [entry, setEntry] = useState({ reps: 0, weightKg: 0 });
  /** Weight control opened on a body-weight exercise ("+ Add weight"). */
  const [addWeight, setAddWeight] = useState(false);
  /** Reps the camera counted in the current set; kept here so turning the camera off and on doesn't reset it. */
  const cameraReps = useRef({ index: -1, n: 0 });
  const [cameraRepCount, setCameraRepCount] = useState(0);
  /** Latest heart rate from the Garmin watch. */
  const [heartRate, setHeartRate] = useState<{ bpm: number; at: number } | null>(null);

  const step: Step | undefined = steps[index];
  const elapsed = ((pausedAt ?? now) - stepStart) / 1000;
  const duration = step && step.kind !== 'work' ? step.durationSec + extraSec : step?.durationSec;
  const remaining = duration !== undefined ? Math.max(0, duration - elapsed) : undefined;
  // Body-weight moves hide the weight control unless a weight is set or asked for.
  const showWeight =
    step?.kind === 'work' && (!isBodyweight(step.item.exerciseId) || step.item.weightKg > 0 || entry.weightKg > 0 || addWeight);

  useEffect(() => {
    setVoiceEnabled(voiceOn);
  }, [voiceOn]);

  // Settings load after the first render: until the workout starts, follow the saved choices.
  useEffect(() => {
    if (!ready || started) return;
    setVoiceOn(settings.voiceEnabled);
    setCameraOn(settings.formCheckInWorkout);
  }, [ready, settings.voiceEnabled, settings.formCheckInWorkout]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    if (cameraOn !== settings.formCheckInWorkout) updateSettings({ formCheckInWorkout: cameraOn });
    const ts = Date.now();
    startedAt.current = ts;
    setStepStart(ts);
    setNow(ts);
    setStarted(true);
  };

  useEffect(() => () => stopVoice(), []);

  // Clock.
  useEffect(() => {
    if (!started || finished || pausedAt !== null) return;
    const h = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(h);
  }, [started, finished, pausedAt]);

  // Announce each new step.
  useEffect(() => {
    if (step && started && !finished) say(announce(step));
    lastSpokenSecond.current = null;
  }, [index, started, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Prefill weight/reps for each new set: what was entered for this set before (after Back),
  // else the previous set of the same exercise in this session, else the workout's targets.
  useEffect(() => {
    cameraReps.current = { index, n: 0 }; // a new (or redone) set counts from zero
    setCameraRepCount(0);
    setAddWeight(false);
    if (!step || step.kind !== 'work') return;
    const again = logged.current.get(index);
    if (again) {
      setEntry({ reps: Math.max(1, again.reps), weightKg: again.weightKg });
      return;
    }
    let prev: LoggedSet | undefined;
    for (const [k, set] of logged.current) {
      const s = steps[k];
      if (k < index && s?.kind === 'work' && s.itemIndex === step.itemIndex) prev = set;
    }
    setEntry({ reps: Math.max(1, prev?.reps ?? step.item.reps), weightKg: prev?.weightKg ?? step.item.weightKg });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const recordStep = useCallback(
    (completed: boolean) => {
      if (!step) return;
      const spent = Math.max(0, elapsed);
      if (step.kind === 'work') {
        stats.current.workSec += spent;
        if (completed && (step.item.mode !== 'reps' || entry.reps >= 1)) {
          logged.current.set(index, {
            exerciseId: step.item.exerciseId,
            exerciseName: step.item.exerciseName,
            setNumber: step.setNumber,
            mode: step.item.mode,
            reps: step.item.mode === 'reps' ? entry.reps : 0,
            weightKg: entry.weightKg,
            durationSec: step.item.mode === 'time' ? Math.round(Math.min(spent, step.durationSec ?? spent)) : Math.round(spent),
            at: Date.now(),
          });
        }
      } else if (step.kind === 'rest') {
        stats.current.restSec += spent;
      }
    },
    [step, elapsed, index, entry],
  );

  const saveSession = useCallback((endedEarly = false) => {
    if (!workout) return;
    const sets = [...logged.current.entries()].sort((a, b) => a[0] - b[0]).map(([, s]) => s);
    logSession({
      id: uid(),
      workoutId: workout.id,
      workoutName: workout.name,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
      workSec: Math.round(stats.current.workSec),
      restSec: Math.round(stats.current.restSec),
      completedSets: sets.length,
      totalSets,
      sets,
      planId: schedule && plans.find((p) => p.id === schedule.planId)?.workoutIds.includes(workout.id) ? schedule.planId : undefined,
      endedEarly,
    });
  }, [workout, logSession, totalSets, schedule, plans]);

  const finish = useCallback(() => {
    finishedAt.current = Date.now();
    // Personal bests are judged against history from before this session is saved.
    const pbs = findPersonalBests([...logged.current.values()], history);
    setPersonalBests(pbs);
    setFinished(true);
    say(pbs.length ? `Workout complete. New personal best on ${pbs[0].exerciseName}! Great job!` : 'Workout complete. Great job!');
    saveSession();
  }, [saveSession, history]);

  const goTo = useCallback(
    (next: number, completed: boolean) => {
      recordStep(completed);
      if (next >= steps.length) {
        finish();
        return;
      }
      const ts = Date.now();
      setIndex(Math.max(0, next));
      setStepStart(ts);
      setNow(ts);
      setExtraSec(0);
      setPausedAt((p) => (p !== null ? ts : null));
    },
    [recordStep, steps.length, finish],
  );

  // Auto-advance timed steps and speak the countdown.
  useEffect(() => {
    if (!started || finished || pausedAt !== null || remaining === undefined || !step) return;
    const whole = Math.ceil(remaining);
    if (remaining <= 0) {
      goTo(index + 1, true);
      return;
    }
    if (lastSpokenSecond.current === whole) return;
    if (settings.countdownBeeps && whole <= 3) {
      lastSpokenSecond.current = whole;
      say(String(whole));
    } else if (step.kind === 'rest' && whole === 10 && (duration ?? 0) > 15) {
      lastSpokenSecond.current = whole;
      say('10 seconds');
    } else if (step.kind === 'work' && whole === Math.ceil((duration ?? 0) / 2) && (duration ?? 0) >= 30) {
      lastSpokenSecond.current = whole;
      say('Halfway');
    }
  }, [remaining, started, finished, pausedAt, step, index, goTo, settings.countdownBeeps, duration]);

  const togglePause = () => {
    if (pausedAt === null) {
      setPausedAt(Date.now());
      stopVoice();
    } else {
      const ts = Date.now();
      setStepStart((s) => s + (ts - pausedAt));
      setPausedAt(null);
      setNow(ts);
    }
  };

  const quit = async () => {
    const n = logged.current.size;
    const message = n
      ? `The ${n} set${n === 1 ? '' : 's'} you logged will be saved to your history.`
      : 'No sets were logged, so nothing will be saved.';
    if (finished || (await confirm('End workout?', message, 'End'))) {
      stopVoice();
      if (!finished && n) saveSession(true);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    }
  };

  /* ---------- Garmin watch remote ---------- */

  // What the watch shows; it counts the seconds itself, so this is only sent when something changes.
  const watchState = (): WatchState => {
    if (!workout || !step || !started) return { phase: 'idle' };
    if (finished) return { phase: 'done', workout: workout.name };
    const base = { workout: workout.name, paused: pausedAt !== null };
    const left = remaining !== undefined ? Math.ceil(remaining) : -1;
    if (step.kind === 'work') {
      const counted = cameraOn && !!formExerciseFor(step.item.exerciseId);
      return {
        ...base,
        phase: 'work',
        name: step.item.exerciseName,
        set: step.setNumber,
        sets: step.item.sets,
        mode: step.item.mode,
        target: step.item.mode === 'reps' ? step.item.reps : 0,
        reps: step.item.mode === 'reps' && counted ? cameraRepCount : -1,
        remaining: step.item.mode === 'time' ? left : -1,
        elapsed: Math.floor(elapsed),
        kg10: Math.round(entry.weightKg * 10),
        logReps: step.item.mode === 'reps' ? entry.reps : -1,
      };
    }
    if (step.kind === 'rest') {
      return {
        ...base,
        phase: step.active ? 'active' : 'rest',
        name: step.active ? step.active.exerciseName : 'Rest',
        next: step.next.exerciseName,
        set: step.nextSetNumber,
        sets: step.next.sets,
        remaining: left,
      };
    }
    return { ...base, phase: 'prep', name: step.next.exerciseName, next: step.next.exerciseName, remaining: left };
  };
  const latestWatchState = useRef(watchState);
  latestWatchState.current = watchState;

  useEffect(() => {
    if (garminSupported) sendWatchState(latestWatchState.current());
  }, [started, finished, index, pausedAt, extraSec, cameraRepCount, cameraOn, entry.weightKg, entry.reps]);
  // Leaving the player tells the watch there's no workout any more.
  useEffect(() => () => sendWatchState({ phase: 'idle' }), []);

  const endFromWatch = () => {
    const n = logged.current.size;
    stopVoice();
    if (!finished && n) saveSession(true);
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  useWatchMessages({
    onHello: () => sendWatchState(latestWatchState.current()),
    onHeartRate: (bpm) => setHeartRate({ bpm, at: Date.now() }),
    onSetLog: (weightKg, reps) => {
      if (step?.kind !== 'work') return;
      const clamp = (n: number, min = 0) => Math.min(1000, Math.max(min, n));
      setEntry((e) => ({ weightKg: clamp(weightKg), reps: step.item.mode === 'reps' && reps >= 0 ? clamp(Math.round(reps), 1) : e.reps }));
    },
    onCommand: (cmd: WatchCommand) => {
      if (!step || finished) return;
      if (!started) {
        // START on the watch while the phone shows the start screen begins the workout.
        if (cmd === 'done' || cmd === 'resume') start();
        return;
      }
      switch (cmd) {
        case 'done':
          if (step.kind === 'work' && step.item.mode === 'reps') goTo(index + 1, true);
          break;
        case 'pause':
          if (pausedAt === null) togglePause();
          break;
        case 'resume':
          if (pausedAt !== null) togglePause();
          break;
        case 'skip':
          goTo(index + 1, false);
          break;
        case 'back':
          if (index > 0) goTo(index - 1, false);
          break;
        case 'add15':
          if (step.kind === 'rest') setExtraSec((x) => x + 15);
          break;
        case 'end':
          endFromWatch();
          break;
      }
    },
  });

  if (!ready) return <Screen />;
  if (!workout || steps.length === 0) {
    return (
      <Screen style={{ padding: 24, paddingTop: insets.top + 24, gap: 12 }}>
        <H2>This workout has no exercises.</H2>
        <Button title="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (finished) {
    return (
      <FinishScreen
        workoutName={workout.name}
        totalSec={(finishedAt.current - startedAt.current) / 1000}
        workSec={stats.current.workSec}
        restSec={stats.current.restSec}
        setsDone={logged.current.size}
        totalSets={totalSets}
        volumeKg={[...logged.current.values()].reduce((n, s) => n + setVolume(s), 0)}
        personalBests={personalBests}
        onDone={() => router.dismissTo('/')}
      />
    );
  }

  if (!started) {
    const checkable = [...new Set(workout.items.filter((it) => formExerciseFor(it.exerciseId)).map((it) => it.exerciseName))];
    return (
      <StartScreen
        name={workout.name}
        color={t.prep}
        checkable={checkable}
        cameraOn={cameraOn}
        onCamera={setCameraOn}
        onStart={start}
        onCancel={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        insets={insets}
      />
    );
  }

  // Active rest (cardio between sets) gets the "get ready" purple so it reads as work, not a break.
  const color = step.kind === 'work' ? t.work : step.kind === 'rest' ? (step.active ? t.prep : t.rest) : t.prep;
  const stepFraction = duration ? Math.min(1, elapsed / duration) : 0;
  // The camera watches the set in progress; during rests and "get ready" it shows what's next.
  const watched =
    step.kind === 'work'
      ? { id: step.item.exerciseId, name: step.item.exerciseName }
      : step.kind === 'rest' && step.active
        ? { id: step.active.exerciseId, name: step.active.exerciseName }
        : { id: step.next.exerciseId, name: step.next.exerciseName };
  // With the camera on, the step info is shown smaller so the camera gets most of the screen.
  const c = cameraOn;
  const howTo = howToFor(watched.id);
  const openHowTo = () => {
    // Watching the demo shouldn't eat into the set or the rest.
    if (pausedAt === null) togglePause();
    setHowToOpen(true);
  };

  return (
    <Screen style={{ backgroundColor: color }}>
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16, paddingHorizontal: c ? 12 : 20, maxWidth: c ? 900 : 640, width: '100%', alignSelf: 'center' }}>
        {/* top bar */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Pressable onPress={quit} accessibilityRole="button" accessibilityLabel="End workout" hitSlop={12}>
            <Text style={pill}>✕ End</Text>
          </Pressable>
          <Text style={{ color: '#fff', fontWeight: '700', opacity: 0.9, flexShrink: 1 }} numberOfLines={1}>
            {workout.name}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {heartRate && now - heartRate.at < 20000 ? (
              <Text style={pill} accessibilityLabel={`Heart rate ${heartRate.bpm} beats per minute`}>
                ♥ {heartRate.bpm}
              </Text>
            ) : null}
            {howTo ? (
              <Pressable onPress={openHowTo} accessibilityRole="button" accessibilityLabel={`How to do ${watched.name}`} hitSlop={12}>
                <Text style={pill}>▶ How to</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setCameraOn((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: cameraOn }} accessibilityLabel="Camera form check" hitSlop={12}>
              <Text style={[pill, cameraOn ? { backgroundColor: '#fff', color } : null]}>{cameraOn ? '📷 On' : '📷 Off'}</Text>
            </Pressable>
            <Pressable onPress={() => setVoiceOn((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: voiceOn }} accessibilityLabel="Voice commands" hitSlop={12}>
              <Text style={pill}>{voiceOn ? '🔊' : '🔇'}</Text>
            </Pressable>
          </View>
        </View>
        <SetProgressBar steps={steps} index={index} fraction={stepFraction} />

        {c ? (
          <View style={{ flex: 1, minHeight: 240, marginTop: 10 }}>
            <WorkoutFormCheck
              exerciseId={watched.id}
              exerciseName={watched.name}
              setKey={index}
              counting={step.kind === 'work' && pausedAt === null}
              onRep={() => {
                const counted = cameraReps.current.index === index ? cameraReps.current.n + 1 : 1;
                cameraReps.current = { index, n: counted };
                setCameraRepCount(counted);
                if (step.kind === 'work' && step.item.mode === 'reps') setEntry((e) => ({ ...e, reps: counted }));
                return counted;
              }}
              repCount={cameraRepCount}
              onCue={sendWatchCue}
              demo={demo === '1'}
            />
          </View>
        ) : null}

        {/* main */}
        <View
          style={
            c
              ? { flexShrink: 0, alignItems: 'center', gap: 4, paddingVertical: 8 }
              : { flexGrow: 1, flexShrink: 0, justifyContent: 'center', alignItems: 'center', gap: 10, paddingVertical: 12 }
          }
        >
          <Text style={big.label}>
            {step.kind === 'work' ? 'WORK' : step.kind === 'rest' ? (step.active ? 'ACTIVE REST' : 'REST') : 'GET READY'}
            {pausedAt !== null ? ' · PAUSED' : ''}
          </Text>
          {step.kind === 'work' ? (
            <>
              <Text style={[big.title, c && small.title]} accessibilityRole="header">{step.item.exerciseName}</Text>
              <Text style={[big.sub, c && small.sub]}>
                Set {step.setNumber} of {step.item.sets}
                {c && step.item.mode === 'reps' ? ` · target ${step.item.reps} reps · ${formatDuration(elapsed)}` : ''}
              </Text>
              {step.item.mode === 'reps' ? (
                c ? null : <Text style={big.sub}>Target {step.item.reps} reps · {formatDuration(elapsed)}</Text>
              ) : (
                <Text style={[big.timer, c && small.timer]} accessibilityLiveRegion="polite">{formatDuration(Math.ceil(remaining ?? 0))}</Text>
              )}
              <View style={{ flexDirection: 'row', gap: 12, marginTop: c ? 2 : 6, alignItems: 'flex-end' }}>
                {showWeight ? (
                  <SetInput
                    label="Weight"
                    unit="kg"
                    value={entry.weightKg}
                    step={2.5}
                    max={1000}
                    compact={c}
                    onChange={(weightKg) => setEntry((e) => ({ ...e, weightKg }))}
                  />
                ) : null}
                {step.item.mode === 'reps' ? (
                  <SetInput label="Reps" value={entry.reps} step={1} min={1} max={1000} compact={c} onChange={(reps) => setEntry((e) => ({ ...e, reps }))} />
                ) : null}
              </View>
              {showWeight ? null : (
                <Pressable onPress={() => setAddWeight(true)} accessibilityRole="button" hitSlop={8}>
                  <Text style={[pill, { marginTop: c ? 2 : 8 }]}>+ Add weight</Text>
                </Pressable>
              )}
            </>
          ) : (
            <>
              {step.kind === 'rest' && step.active ? (
                <Text style={[big.title, c && small.title]} accessibilityRole="header">{step.active.exerciseName}</Text>
              ) : null}
              <Text style={[big.timer, c && small.timer]} accessibilityLiveRegion="polite">{formatDuration(Math.ceil(remaining ?? 0))}</Text>
              <Text style={[big.sub, c && small.sub]}>
                {step.kind === 'rest' && step.active ? 'Then: ' : 'Next: '}
                {step.next.exerciseName}
                {step.kind === 'rest' && step.next.sets > 1 ? ` · set ${step.nextSetNumber} of ${step.next.sets}` : ''}
              </Text>
              {step.kind === 'rest' ? (
                <Pressable onPress={() => setExtraSec((x) => x + 15)} accessibilityRole="button" hitSlop={8}>
                  <Text style={[pill, { marginTop: c ? 2 : 8 }]}>+15s rest</Text>
                </Pressable>
              ) : null}
            </>
          )}
        </View>

        {/* exercises left (no room for it next to the camera) */}
        {c ? null : <ExercisesLeft steps={steps} index={index} />}

        {/* controls */}
        <View style={{ gap: 10 }}>
          {step.kind === 'work' && step.item.mode === 'reps' ? (
            <Pressable onPress={() => goTo(index + 1, true)} accessibilityRole="button" style={[primaryBtn, c && { paddingVertical: 14 }]}>
              <Text style={{ color: color, fontSize: 20, fontWeight: '800' }}>✓ Set done</Text>
            </Pressable>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <CtrlButton label="⏮ Back" onPress={() => goTo(index - 1, false)} disabled={index === 0} compact={c} />
            <CtrlButton label={pausedAt === null ? '❚❚ Pause' : '▶ Resume'} onPress={togglePause} compact={c} />
            <CtrlButton label="Skip ⏭" onPress={() => goTo(index + 1, false)} compact={c} />
          </View>
        </View>
      </View>
      {howTo ? (
        <Modal visible={howToOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setHowToOpen(false)}>
          <ExerciseGuide
            name={watched.name}
            guide={howTo.guide}
            joint={howTo.joint}
            voice={voiceOn}
            onClose={() => {
              setHowToOpen(false);
              // The guide has its own voice switch; put the player's back.
              setVoiceEnabled(voiceOn);
            }}
          />
        </Modal>
      ) : null}
    </Screen>
  );
}

/** Shown before the clock starts: choose whether the camera checks your form during this workout. */
function StartScreen({
  name,
  color,
  checkable,
  cameraOn,
  onCamera,
  onStart,
  onCancel,
  insets,
}: {
  name: string;
  color: string;
  /** Exercises in this workout the camera can check. */
  checkable: string[];
  cameraOn: boolean;
  onCamera: (on: boolean) => void;
  onStart: () => void;
  onCancel: () => void;
  insets: { top: number; bottom: number };
}) {
  const option = (on: boolean, title: string, text: string) => {
    const selected = cameraOn === on;
    return (
      <Pressable
        onPress={() => onCamera(on)}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        aria-checked={selected}
        style={{
          backgroundColor: selected ? '#fff' : 'rgba(255,255,255,0.15)',
          borderRadius: 16,
          padding: 16,
          gap: 4,
          borderWidth: 2,
          borderColor: selected ? '#fff' : 'rgba(255,255,255,0.3)',
        }}
      >
        <Text style={{ color: selected ? color : '#fff', fontSize: 18, fontWeight: '900' }}>
          {selected ? '● ' : '○ '}
          {title}
        </Text>
        <Text style={{ color: selected ? '#333' : '#fff', opacity: selected ? 1 : 0.9, fontSize: 14, lineHeight: 20 }}>{text}</Text>
      </Pressable>
    );
  };
  return (
    <Screen style={{ backgroundColor: color }}>
      <View style={{ flex: 1, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16, paddingHorizontal: 20, maxWidth: 640, width: '100%', alignSelf: 'center', gap: 14 }}>
        <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Text style={pill}>✕ Cancel</Text>
        </Pressable>
        <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
          <Text style={big.label}>READY TO START</Text>
          <Text style={[big.title, { textAlign: 'left' }]} accessibilityRole="header">{name}</Text>
          <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700', marginTop: 6 }}>Use the camera to check your form?</Text>
          <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
            {option(
              true,
              '📷 Camera on',
              checkable.length
                ? `Counts reps and calls out form problems live on ${checkable.join(', ')}. Prop your phone 2–3 m away so your whole body is in view. Video stays on your device.`
                : 'No exercise in this workout has a form check yet (squats and bicep curls do), so the camera will only show body tracking.',
            )}
            {option(false, 'Camera off', 'Just the timer and voice coaching. You can turn the camera on at any point during the workout.')}
          </View>
        </View>
        <Pressable onPress={onStart} accessibilityRole="button" style={primaryBtn}>
          <Text style={{ color, fontSize: 20, fontWeight: '800' }}>▶ Start workout</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

/** Exercises where this session's heaviest set beats every earlier logged set. */
function findPersonalBests(sets: LoggedSet[], history: CompletedSession[]): PersonalBest[] {
  const top = new Map<string, LoggedSet>();
  for (const s of sets) {
    if (s.weightKg > 0 && s.weightKg > (top.get(s.exerciseId)?.weightKg ?? 0)) top.set(s.exerciseId, s);
  }
  const result: PersonalBest[] = [];
  for (const [exerciseId, s] of top) {
    let previous = 0;
    for (const session of history) {
      for (const p of session.sets ?? []) if (p.exerciseId === exerciseId) previous = Math.max(previous, p.weightKg);
    }
    // Only a real improvement counts; a first-ever session has nothing to beat.
    if (previous > 0 && s.weightKg > previous) result.push({ exerciseName: s.exerciseName, weightKg: s.weightKg, previousKg: previous });
  }
  return result;
}

/** Big − value + control for logging a set, styled for the coloured player background. */
function SetInput({
  label,
  unit,
  value,
  step,
  min = 0,
  max,
  compact,
  onChange,
}: {
  label: string;
  unit?: string;
  value: number;
  step: number;
  min?: number;
  max: number;
  compact?: boolean;
  onChange: (n: number) => void;
}) {
  const set = (n: number) => onChange(Math.round(Math.min(max, Math.max(min, n)) * 100) / 100);
  const btn = { width: 44, height: compact ? 42 : 52, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Text style={{ color: '#fff', opacity: 0.85, fontWeight: '800', fontSize: 12, letterSpacing: 1 }}>{label.toUpperCase()}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14 }}>
        <Pressable onPress={() => set(value - step)} style={btn} accessibilityRole="button" accessibilityLabel={`Decrease ${label}`}>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '700' }}>−</Text>
        </Pressable>
        <Text
          style={{ color: '#fff', fontSize: compact ? 24 : 30, fontWeight: '800', minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] }}
          accessibilityLabel={`${label} ${value}${unit ? ' ' + unit : ''}`}
        >
          {value}
          {unit ? <Text style={{ fontSize: 15, fontWeight: '700' }}> {unit}</Text> : null}
        </Text>
        <Pressable onPress={() => set(value + step)} style={btn} accessibilityRole="button" accessibilityLabel={`Increase ${label}`}>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '700' }}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

function CtrlButton({ label, onPress, disabled, compact }: { label: string; onPress: () => void; disabled?: boolean; compact?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1,
        paddingVertical: compact ? 12 : 16,
        borderRadius: 14,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

const pill = {
  color: '#fff',
  fontWeight: '700' as const,
  backgroundColor: 'rgba(255,255,255,0.2)',
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 999,
  overflow: 'hidden' as const,
};

const primaryBtn = {
  backgroundColor: '#fff',
  paddingVertical: 20,
  borderRadius: 16,
  alignItems: 'center' as const,
};

const big = {
  label: { color: '#fff', opacity: 0.85, fontWeight: '800' as const, letterSpacing: 2, fontSize: 14 },
  title: { color: '#fff', fontWeight: '800' as const, fontSize: 34, textAlign: 'center' as const },
  sub: { color: '#fff', opacity: 0.9, fontSize: 18, textAlign: 'center' as const },
  timer: { color: '#fff', fontWeight: '800' as const, fontSize: 96, fontVariant: ['tabular-nums' as const], letterSpacing: -2 },
};

/** Smaller step text while the camera takes most of the screen. */
const small = {
  title: { fontSize: 24 },
  sub: { fontSize: 15 },
  timer: { fontSize: 52, letterSpacing: -1 },
};

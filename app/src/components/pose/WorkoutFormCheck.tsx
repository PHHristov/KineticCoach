import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import type { LiveState, PoseAnalyzer, RepBase } from '../../lib/pose/analyzer';
import { formExerciseFor, type FormExercise } from '../../lib/pose/exercises';
import type { PoseFrame } from '../../lib/pose/landmarks';
import { uid } from '../../lib/id';
import { useStore } from '../../lib/store';
import { say } from '../../lib/voice';
import PoseCamera from './PoseCamera';
import type { CameraStatus } from './types';

const GREEN = '#22C55E';
const RED = '#EF4444';
const PANEL = 'rgba(0,0,0,0.62)';

type Props = {
  /** Library exercise the camera should watch (the current set, or the next one during rests). */
  exerciseId: string;
  exerciseName: string;
  /** Changes for every set, so each set is counted and saved on its own. */
  setKey: number;
  /** True while a set is in progress (not resting, not paused): only then are reps counted. */
  counting: boolean;
  /** Called each time the camera counts a rep (both arms of an alternating curl count once); returns the set's new count. */
  onRep?: () => number;
  /** Reps counted in this set so far (kept by the player, so it survives turning the camera off and on). */
  repCount?: number;
  /** Called with each spoken form cue (e.g. to show it on a watch). */
  onCue?: (text: string) => void;
  /** Simulated reps instead of the camera (web demo / testing). */
  demo?: boolean;
};

/**
 * The camera form check, sized to sit inside the workout player. The camera stays on for the
 * whole workout (so the pose model loads once); each set gets a fresh analyzer and its reps
 * are saved to the form-check history when the set ends.
 */
export function WorkoutFormCheck({ exerciseId, exerciseName, setKey, counting, onRep, repCount, onCue, demo }: Props) {
  const { saveFormCheck } = useStore();
  const ex = formExerciseFor(exerciseId);
  const [status, setStatus] = useState<CameraStatus>({ kind: 'starting', message: 'Starting the camera…' });
  const [live, setLive] = useState<LiveState | null>(null);
  const [banner, setBanner] = useState<{ text: string; good: boolean; at: number } | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const lastUi = useRef(0);

  // A fresh analyzer for every set of an exercise that has a form check.
  const analyzer = useMemo<PoseAnalyzer<RepBase> | null>(() => (ex ? ex.create() : null), [ex, setKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Save this set's reps when the set ends (next step, Back, End, or leaving the workout).
  const startedAt = useRef(Date.now());
  /** The analyzer's rep counter (left + right = one rep for curls). */
  const count = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
    count.current = 0;
    setLive(null);
    setBanner(null);
    return () => {
      if (!analyzer || !ex || demo || !analyzer.reps.length) return;
      saveFormCheck({
        id: uid(),
        exercise: ex.id,
        startedAt: startedAt.current,
        finishedAt: Date.now(),
        count: count.current,
        reps: analyzer.reps.map((r) => ({
          n: r.n,
          side: r.side,
          view: r.view,
          score: r.score,
          rangeLabel: r.range.label,
          rangeGood: r.range.good,
          romDeg: r.romDeg,
          eccentricSec: r.eccentricSec,
          concentricSec: r.concentricSec,
          eccentric: r.eccentric,
          concentric: r.concentric,
          issues: r.issues,
          detail: r.detail,
        })),
      });
    };
  }, [analyzer]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!banner) return;
    const h = setTimeout(() => setBanner((b) => (b && b.at === banner.at ? null : b)), banner.good ? 1400 : 2200);
    return () => clearTimeout(h);
  }, [banner]);

  // The frame callback reads the latest props without restarting the camera.
  const latest = useRef({ analyzer, ex, counting, onRep, onCue });
  latest.current = { analyzer, ex, counting, onRep, onCue };

  const onFrame = useCallback((f: PoseFrame) => {
    const { analyzer, ex, counting, onRep, onCue } = latest.current;
    if (!analyzer || !ex || !counting) return [];
    const { state, events } = analyzer.update(f);
    count.current = state.reps;
    for (const e of events) {
      if (e.type === 'cue') {
        const info = ex.issues[e.issue];
        say(info.cue);
        onCue?.(info.cue);
        setBanner({ text: info.cue, good: false, at: f.t });
      } else if (e.type === 'partial') {
        say(ex.partialText);
        onCue?.(ex.partialText);
        setBanner({ text: ex.partialText, good: false, at: f.t });
      } else if (e.type === 'rep') {
        if (e.newCount === false) {
          const main = e.rep.issues[0];
          if (main) say(`${e.rep.side === 'right' ? 'Right' : 'Left'} arm: ${ex.issues[main].cue}`);
        } else {
          // Short spoken count during a workout; the full verdict is in the rep card.
          const main = e.rep.issues[0];
          // The player's count (which survives the camera being turned off and on) is one ahead after onRep.
          const n = onRep ? onRep() : state.reps;
          say(main ? `${n}. ${ex.issues[main].cue}` : String(n));
          setBanner(main ? { text: ex.issues[main].cue, good: false, at: f.t } : { text: `Rep ${n}`, good: true, at: f.t });
        }
      }
    }
    if (events.length || f.t - lastUi.current > 50) {
      lastUi.current = f.t;
      setLive(state);
    }
    return state.badJoints;
  }, []);

  // Demo frames follow the exercise being watched (or a squat for exercises without a check).
  const demoFrame = demo ? (ex ?? formExerciseFor('squat')!).demoFrame : undefined;
  const phase = live?.phase;
  const lastRep = live?.lastRep;

  return (
    <View style={{ flex: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: '#000' }}>
      <PoseCamera key={demo ? ex?.id ?? 'none' : 'camera'} onFrame={onFrame} onStatus={setStatus} facing={facing} demo={demoFrame} />

      {/* rep counter */}
      {status.kind === 'running' && ex && counting ? (
        <View style={{ position: 'absolute', top: 10, left: 10, backgroundColor: PANEL, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>REPS</Text>
          <Text style={{ color: '#fff', fontSize: 32, fontWeight: '900', fontVariant: ['tabular-nums'] }} accessibilityLiveRegion="polite">
            {repCount ?? live?.reps ?? 0}
          </Text>
        </View>
      ) : null}

      {/* flip camera */}
      {(Platform.OS === 'web' || Platform.OS === 'ios') && !demo && status.kind === 'running' ? (
        <Pressable
          onPress={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
          accessibilityRole="button"
          accessibilityLabel="Switch camera"
          hitSlop={8}
          style={{ position: 'absolute', top: 10, right: 10, backgroundColor: PANEL, borderRadius: 999, padding: 8 }}
        >
          <Ionicons name="camera-reverse-outline" size={18} color="#fff" />
        </Pressable>
      ) : null}

      {/* instant cue */}
      {banner ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: '40%', left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ backgroundColor: banner.good ? GREEN : RED, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 16, maxWidth: '88%' }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', textAlign: 'center' }} accessibilityLiveRegion="assertive">
              {banner.text}
            </Text>
          </View>
        </View>
      ) : null}

      {/* status line */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 10, right: 10, bottom: 10, alignItems: 'center' }}>
        <StatusLine ex={ex} exerciseName={exerciseName} status={status} counting={counting} phase={phase} lastRep={lastRep} />
      </View>
    </View>
  );
}

function StatusLine({
  ex,
  exerciseName,
  status,
  counting,
  phase,
  lastRep,
}: {
  ex: FormExercise | undefined;
  exerciseName: string;
  status: CameraStatus;
  counting: boolean;
  phase: LiveState['phase'] | undefined;
  lastRep: RepBase | undefined;
}) {
  let text: string;
  let color = '#fff';
  if (status.kind === 'error') text = status.message;
  else if (status.kind === 'starting') text = status.message;
  else if (!ex) text = `No form check for ${exerciseName} yet. The camera tracks squats and bicep curls.`;
  else if (!counting) text = `Next: ${ex.name}. ${ex.setupTips[0]}`;
  else if (phase === 'not-visible' || !phase) text = 'Step back so your whole body is in view.';
  else if (phase === 'get-ready') text = ex.id === 'bicep-curl' ? 'Arms straight to begin.' : 'Stand tall to begin.';
  else if (lastRep) {
    text = lastRep.issues.length ? `Last rep: score ${lastRep.score} · ${ex.issues[lastRep.issues[0]].title}` : `Last rep: score ${lastRep.score} · clean rep`;
    color = lastRep.issues.length ? '#FCA5A5' : '#86EFAC';
  } else text = `Watching your ${ex.name.toLowerCase()}…`;

  return (
    <View style={{ backgroundColor: 'rgba(0,0,0,0.72)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, maxWidth: 560, gap: 6 }}>
      <Text style={{ color, fontSize: 14, fontWeight: '700', textAlign: 'center' }}>{text}</Text>
      {status.kind === 'error' && status.action === 'settings' ? (
        <Pressable onPress={() => Linking.openSettings()} accessibilityRole="button" style={{ alignSelf: 'center', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 }}>
          <Text style={{ color: '#111', fontWeight: '900' }}>Open Settings</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

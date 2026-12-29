import { BUILT_IN_EXERCISES } from './exercises';
import { uid } from './id';
import type { Plan, Workout, WorkoutItem } from './types';

/**
 * Building blocks for ready-made mat sessions (Pilates and yoga). `build()` returns fresh
 * copies with new ids, so each profile (and each "add again") gets its own workouts.
 */
export type MatLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export const MAT_LEVELS: MatLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export type MatSession = {
  id: string;
  name: string;
  level: MatLevel;
  summary: string;
  build: () => Workout;
};

/** `n` is reps for rep exercises and seconds for timed ones. */
export function matMove(id: string, sets: number, n: number, rest: number, restAfter = rest): WorkoutItem {
  const e = BUILT_IN_EXERCISES.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown exercise in mat session: ${id}`);
  return {
    id: uid(),
    exerciseId: id,
    exerciseName: e.name,
    mode: e.defaultMode,
    sets,
    reps: e.defaultMode === 'reps' ? n : 10,
    durationSec: e.defaultMode === 'time' ? n : 30,
    weightKg: 0,
    restBetweenSetsSec: rest,
    restAfterSec: restAfter,
  };
}

export function matWorkout(type: 'Pilates' | 'Yoga', name: string, description: string, items: WorkoutItem[]): Workout {
  const now = Date.now();
  const fixed = items.map((it, i) => (i === items.length - 1 ? { ...it, restAfterSec: 0 } : it));
  return { id: uid(), name, description, type, author: 'KineticCoach', items: fixed, createdAt: now, updatedAt: now };
}

/** A weekly plan made of the given sessions, in order. */
export function matPlan(name: string, description: string, sessions: MatSession[], ids: string[]): { plan: Plan; workouts: Workout[] } {
  const workouts = ids.map((id) => {
    const s = sessions.find((x) => x.id === id);
    if (!s) throw new Error(`Unknown session in plan: ${id}`);
    return s.build();
  });
  const now = Date.now();
  return {
    workouts,
    plan: { id: uid(), name, description, author: 'KineticCoach', workoutIds: workouts.map((w) => w.id), createdAt: now, updatedAt: now },
  };
}

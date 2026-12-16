import { BUILT_IN_EXERCISES } from './exercises';
import { uid } from './id';
import type { Exercise, Plan, Workout, WorkoutItem } from './types';

/**
 * Ready-made mat Pilates sessions and plans. Like the other templates, `build()` returns fresh
 * copies with new ids, so each profile (and each "add again") gets its own workouts.
 *
 * Pilates moves flow into each other, so rests are short: 15 s between sets and exercises.
 */

export const PILATES_EXERCISES: Exercise[] = BUILT_IN_EXERCISES.filter((e) => e.category === 'Pilates');

const exercise = (id: string) => {
  const e = BUILT_IN_EXERCISES.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown exercise in Pilates session: ${id}`);
  return e;
};

/** `n` is reps for rep exercises and seconds for timed ones. */
function move(id: string, sets: number, n: number, rest = 15): WorkoutItem {
  const e = exercise(id);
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
    restAfterSec: rest,
  };
}

function session(name: string, description: string, items: WorkoutItem[]): Workout {
  const now = Date.now();
  const fixed = items.map((it, i) => (i === items.length - 1 ? { ...it, restAfterSec: 0 } : it));
  return { id: uid(), name, description, type: 'Pilates', author: 'KineticCoach', items: fixed, createdAt: now, updatedAt: now };
}

export type PilatesLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type PilatesSession = {
  id: string;
  name: string;
  level: PilatesLevel;
  summary: string;
  build: () => Workout;
};

export const PILATES_SESSIONS: PilatesSession[] = [
  {
    id: 'pilates-basics',
    name: 'Pilates Basics',
    level: 'Beginner',
    summary: 'Learn the foundations: breathing, a stable pelvis and a strong centre.',
    build: () =>
      session('Pilates Basics', 'A gentle start: core control, hips and spine mobility.', [
        move('pelvic-curl', 2, 8),
        move('toe-taps', 2, 10),
        move('pilates-hundred', 1, 60),
        move('single-leg-stretch', 2, 10),
        move('single-leg-circle', 2, 10),
        move('bird-dog', 2, 10),
        move('clam', 2, 12),
        move('spine-stretch-forward', 1, 5),
        move('mermaid', 1, 60),
      ]),
  },
  {
    id: 'pilates-healthy-back',
    name: 'Pilates for a Healthy Back',
    level: 'Beginner',
    summary: 'Mobilise and strengthen the spine. Good after a day at a desk.',
    build: () =>
      session('Pilates for a Healthy Back', 'Spine mobility and back strength, low impact.', [
        move('cat-cow', 1, 60),
        move('pelvic-curl', 2, 8),
        move('bird-dog', 2, 10),
        move('pilates-swan', 2, 5),
        move('pilates-swimming', 2, 30),
        move('spine-stretch-forward', 1, 6),
        move('spine-twist', 1, 8),
        move('mermaid', 1, 60),
      ]),
  },
  {
    id: 'pilates-core-burn',
    name: 'Pilates Core Burn',
    level: 'Intermediate',
    summary: 'The abdominal series back to back, finishing with a plank.',
    build: () =>
      session('Pilates Core Burn', 'Short and intense: the classical abdominal series.', [
        move('pilates-hundred', 1, 60),
        move('roll-up', 1, 8),
        move('single-leg-stretch', 2, 12),
        move('double-leg-stretch', 2, 10),
        move('pilates-scissors', 2, 12),
        move('criss-cross', 2, 16),
        move('leg-pull-front', 2, 8),
        move('plank', 1, 45),
      ]),
  },
  {
    id: 'pilates-lower-body',
    name: 'Pilates Lower Body Sculpt',
    level: 'Intermediate',
    summary: 'Glutes, hips and thighs with side-lying work and bridges.',
    build: () =>
      session('Pilates Lower Body Sculpt', 'Glutes, hips and legs, all on the mat.', [
        move('pelvic-curl', 2, 10),
        move('clam', 2, 15),
        move('side-kick', 2, 15),
        move('single-leg-circle', 2, 10),
        move('single-leg-kick', 2, 10),
        move('leg-pull-front', 2, 8),
        move('glute-bridge', 2, 15),
        move('mermaid', 1, 60),
      ]),
  },
  {
    id: 'pilates-classical-mat',
    name: 'Classical Mat Flow',
    level: 'Intermediate',
    summary: 'The traditional mat order, one flowing set of each.',
    build: () =>
      session('Classical Mat Flow', 'The classical mat sequence, flowing from one move to the next.', [
        move('pilates-hundred', 1, 100, 10),
        move('roll-up', 1, 6, 10),
        move('single-leg-circle', 1, 10, 10),
        move('rolling-like-a-ball', 1, 8, 10),
        move('single-leg-stretch', 1, 10, 10),
        move('double-leg-stretch', 1, 8, 10),
        move('pilates-scissors', 1, 10, 10),
        move('criss-cross', 1, 10, 10),
        move('spine-stretch-forward', 1, 5, 10),
        move('pilates-saw', 1, 6, 10),
        move('pilates-swan', 1, 5, 10),
        move('single-leg-kick', 1, 10, 10),
        move('pilates-swimming', 1, 40, 10),
        move('side-kick', 2, 10, 10),
        move('pilates-seal', 1, 8, 10),
      ]),
  },
  {
    id: 'pilates-advanced-mat',
    name: 'Advanced Mat',
    level: 'Advanced',
    summary: 'Teasers, open leg rocker and more balance and control.',
    build: () =>
      session('Advanced Mat', 'Harder classical moves that need control and balance.', [
        move('pilates-hundred', 1, 100),
        move('roll-up', 2, 8),
        move('open-leg-rocker', 1, 8),
        move('double-leg-stretch', 2, 10),
        move('criss-cross', 2, 16),
        move('pilates-teaser', 3, 5),
        move('pilates-saw', 1, 8),
        move('pilates-swan', 2, 6),
        move('pilates-swimming', 1, 45),
        move('leg-pull-front', 2, 10),
        move('spine-twist', 1, 10),
        move('pilates-seal', 1, 8),
      ]),
  },
];

function sessionById(id: string) {
  const s = PILATES_SESSIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown Pilates session: ${id}`);
  return s.build();
}

function plan(name: string, description: string, workouts: Workout[]): { plan: Plan; workouts: Workout[] } {
  const now = Date.now();
  return {
    workouts,
    plan: { id: uid(), name, description, author: 'KineticCoach', workoutIds: workouts.map((w) => w.id), createdAt: now, updatedAt: now },
  };
}

export const pilatesBeginnerPlan = () =>
  plan(
    'Pilates Beginner (3 days)',
    'Three short mat sessions a week: basics, back health and core. Focus on slow, controlled movement and steady breathing before adding reps.',
    ['pilates-basics', 'pilates-healthy-back', 'pilates-core-burn'].map(sessionById),
  );

export const pilatesProgressPlan = () =>
  plan(
    'Pilates Progression (4 days)',
    'Four sessions a week for when the basics feel easy: the classical mat flow, lower body, core and the advanced mat.',
    ['pilates-classical-mat', 'pilates-lower-body', 'pilates-core-burn', 'pilates-advanced-mat'].map(sessionById),
  );

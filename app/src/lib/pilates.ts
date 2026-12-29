import { BUILT_IN_EXERCISES } from './exercises';
import { matMove, matPlan, matWorkout, type MatSession } from './mat';
import type { Exercise, WorkoutItem } from './types';

/**
 * Ready-made mat Pilates sessions and plans.
 * Pilates moves flow into each other, so rests are short: 15 s between sets and exercises.
 */

export const PILATES_EXERCISES: Exercise[] = BUILT_IN_EXERCISES.filter((e) => e.category === 'Pilates');

const move = (id: string, sets: number, n: number, rest = 15) => matMove(id, sets, n, rest);
const session = (name: string, description: string, items: WorkoutItem[]) => matWorkout('Pilates', name, description, items);

export const PILATES_SESSIONS: MatSession[] = [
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

export const pilatesBeginnerPlan = () =>
  matPlan(
    'Pilates Beginner (3 days)',
    'Three short mat sessions a week: basics, back health and core. Focus on slow, controlled movement and steady breathing before adding reps.',
    PILATES_SESSIONS,
    ['pilates-basics', 'pilates-healthy-back', 'pilates-core-burn'],
  );

export const pilatesProgressPlan = () =>
  matPlan(
    'Pilates Progression (4 days)',
    'Four sessions a week for when the basics feel easy: the classical mat flow, lower body, core and the advanced mat.',
    PILATES_SESSIONS,
    ['pilates-classical-mat', 'pilates-lower-body', 'pilates-core-burn', 'pilates-advanced-mat'],
  );

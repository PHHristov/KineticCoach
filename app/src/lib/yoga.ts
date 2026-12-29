import { BUILT_IN_EXERCISES } from './exercises';
import { matMove, matPlan, matWorkout, type MatSession } from './mat';
import type { Exercise, WorkoutItem } from './types';

/**
 * Ready-made yoga sessions and plans. Poses are held for time. One-sided poses are two sets,
 * one per side, with just enough rest to switch; there are 10 s to move into the next pose.
 */

export const YOGA_EXERCISES: Exercise[] = BUILT_IN_EXERCISES.filter((e) => e.category === 'Yoga');

/** Poses done once per side. */
export const ONE_SIDED = new Set([
  'low-lunge', 'warrior-1', 'warrior-2', 'warrior-3', 'triangle-pose', 'side-angle', 'tree-pose',
  'seated-twist', 'pigeon-pose', 'supine-twist',
]);

/** `n` is seconds per side for held poses, reps for flows. */
const pose = (id: string, n: number, rounds = 1) => matMove(id, rounds * (ONE_SIDED.has(id) ? 2 : 1), n, 5, 10);
const session = (name: string, description: string, items: WorkoutItem[]) =>
  matWorkout('Yoga', name, `${description} One-sided poses have a set for each side.`, items);

export const YOGA_SESSIONS: MatSession[] = [
  {
    id: 'yoga-basics',
    name: 'Yoga Basics',
    level: 'Beginner',
    summary: 'Learn the poses every class is built on, with time to settle into each.',
    build: () =>
      session('Yoga Basics', 'The foundation poses, held long enough to find your alignment.', [
        pose('mountain-pose', 30),
        pose('forward-fold', 30),
        pose('half-lift', 20),
        pose('cat-cow', 45),
        pose('cobra-pose', 20),
        pose('downward-dog', 30),
        pose('low-lunge', 30),
        pose('warrior-2', 30),
        pose('tree-pose', 30),
        pose('childs-pose', 45),
        pose('bridge-pose', 30),
        pose('savasana', 90),
      ]),
  },
  {
    id: 'yoga-morning',
    name: 'Morning Wake-up',
    level: 'Beginner',
    summary: 'Sun salutations and gentle stretches to start the day.',
    build: () =>
      session('Morning Wake-up', 'Warm up the spine, then flow with the breath.', [
        pose('cat-cow', 45),
        pose('childs-pose', 30),
        pose('cobra-pose', 20),
        pose('sun-salutation', 3),
        pose('low-lunge', 30),
        pose('chair-pose', 25),
        pose('warrior-1', 25),
        pose('forward-fold', 30),
        pose('mountain-pose', 30),
      ]),
  },
  {
    id: 'yoga-bedtime',
    name: 'Bedtime Wind-down',
    level: 'Beginner',
    summary: 'Slow floor poses and long exhales to relax before sleep.',
    build: () =>
      session('Bedtime Wind-down', 'Everything on the floor, slow and quiet.', [
        pose('childs-pose', 60),
        pose('butterfly-pose', 60),
        pose('seated-forward-fold', 60),
        pose('seated-twist', 40),
        pose('happy-baby', 45),
        pose('supine-twist', 60),
        pose('savasana', 180),
      ]),
  },
  {
    id: 'yoga-hips-hamstrings',
    name: 'Hips and Hamstrings',
    level: 'Intermediate',
    summary: 'Longer holds for tight hips and legs. Great after running or leg day.',
    build: () =>
      session('Hips and Hamstrings', 'Open the hips and lengthen the backs of the legs.', [
        pose('downward-dog', 45),
        pose('low-lunge', 45),
        pose('triangle-pose', 40),
        pose('garland-pose', 45),
        pose('pigeon-pose', 60),
        pose('butterfly-pose', 60),
        pose('seated-forward-fold', 60),
        pose('happy-baby', 45),
        pose('savasana', 90),
      ]),
  },
  {
    id: 'yoga-warrior-flow',
    name: 'Warrior Flow',
    level: 'Intermediate',
    summary: 'Standing poses for strong legs, balance and focus.',
    build: () =>
      session('Warrior Flow', 'Build heat with sun salutations, then hold the warriors.', [
        pose('sun-salutation', 4),
        pose('chair-pose', 40),
        pose('warrior-1', 35),
        pose('warrior-2', 40),
        pose('side-angle', 35),
        pose('triangle-pose', 35),
        pose('tree-pose', 40),
        pose('downward-dog', 40),
        pose('childs-pose', 45),
        pose('savasana', 90),
      ]),
  },
  {
    id: 'yoga-power',
    name: 'Power Yoga',
    level: 'Advanced',
    summary: 'Balances, backbends and core work. Know the basics first.',
    build: () =>
      session('Power Yoga', 'Strength and balance: warrior III, crow, boat and backbends.', [
        pose('sun-salutation', 5),
        pose('chair-pose', 45),
        pose('warrior-3', 30),
        pose('side-angle', 40),
        pose('plank', 60),
        pose('crow-pose', 20, 3),
        pose('boat-pose', 30, 3),
        pose('locust-pose', 30, 2),
        pose('camel-pose', 30, 2),
        pose('childs-pose', 45),
        pose('pigeon-pose', 60),
        pose('savasana', 120),
      ]),
  },
];

export const yogaBeginnerPlan = () =>
  matPlan(
    'Yoga Beginner (3 days)',
    'Three gentle sessions a week: the basic poses, a morning flow and an evening wind-down. Move with your breath and ease out of anything that hurts.',
    YOGA_SESSIONS,
    ['yoga-basics', 'yoga-morning', 'yoga-bedtime'],
  );

export const yogaProgressPlan = () =>
  matPlan(
    'Yoga Progression (4 days)',
    'Four sessions a week for when the basics feel steady: standing strength, hips and hamstrings, power yoga, and a slow session to recover.',
    YOGA_SESSIONS,
    ['yoga-warrior-flow', 'yoga-hips-hamstrings', 'yoga-power', 'yoga-bedtime'],
  );

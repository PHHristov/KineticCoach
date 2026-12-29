/** Data checks: exercise ids, sessions and plans, and every animated demo frame. */
import { addDays, planForDay, trainingDayOrder } from '../src/lib/calendar';
import { ACTIVE_REST_EXERCISES, BUILT_IN_EXERCISES, isBodyweight } from '../src/lib/exercises';
import { PILATES_SESSIONS } from '../src/lib/pilates';
import { buildSteps, estimateWorkout } from '../src/lib/plan';
import { cycleLength, type Guide } from '../src/lib/pose/guide';
import { MOVEMENT_GUIDES } from '../src/lib/pose/pilatesGuides';
import { BODYWEIGHT_GUIDES } from '../src/lib/pose/bodyweightGuides';
import { YOGA_GUIDES } from '../src/lib/pose/yogaGuides';
import { L } from '../src/lib/pose/landmarks';
import { ONE_SIDED, YOGA_EXERCISES, YOGA_SESSIONS } from '../src/lib/yoga';
import { GYM_GUIDES } from '../src/lib/pose/gymGuides';
import { howToFor } from '../src/lib/pose/exercises';
import { PLAN_TEMPLATES } from '../src/lib/templates';
import type { Workout } from '../src/lib/types';

let failed = 0;
const problems: string[] = [];
const check = (ok: boolean, msg: string) => {
  if (!ok) { failed++; problems.push(msg); }
};

const ids = new Map<string, number>();
for (const e of BUILT_IN_EXERCISES) ids.set(e.id, (ids.get(e.id) ?? 0) + 1);
for (const [id, n] of ids) check(n === 1, `duplicate exercise id ${id}`);
const names = new Map<string, number>();
for (const e of BUILT_IN_EXERCISES) names.set(e.name.toLowerCase(), (names.get(e.name.toLowerCase()) ?? 0) + 1);
for (const [n, c] of names) check(c === 1, `duplicate exercise name ${n}`);
const noDescription = BUILT_IN_EXERCISES.filter((e) => !e.description || e.description.length < 10).map((e) => e.id);
for (const e of ACTIVE_REST_EXERCISES) check(ids.has(e.id), `active rest ${e.id} not in library`);

function checkWorkout(w: Workout, where: string) {
  check(w.items.length > 0, `${where}: no exercises`);
  for (const i of w.items) {
    check(ids.has(i.exerciseId), `${where}: unknown exercise ${i.exerciseId}`);
    const e = BUILT_IN_EXERCISES.find((x) => x.id === i.exerciseId);
    if (e) check(e.name === i.exerciseName, `${where}: name snapshot ${i.exerciseName} != ${e.name}`);
    check(i.sets >= 1 && i.sets <= 10, `${where}: ${i.exerciseId} sets ${i.sets}`);
    if (i.mode === 'reps') check(i.reps >= 1 && i.reps <= 100, `${where}: ${i.exerciseId} reps ${i.reps}`);
    else check(i.durationSec >= 5 && i.durationSec <= 600, `${where}: ${i.exerciseId} duration ${i.durationSec}`);
    if (i.activeRest) check(ids.has(i.activeRest.exerciseId), `${where}: unknown active rest ${i.activeRest.exerciseId}`);
    const itemIds = new Set(w.items.map((x) => x.id));
    check(itemIds.size === w.items.length, `${where}: duplicate item ids`);
  }
  const steps = buildSteps(w, 10);
  check(steps.length > 0, `${where}: no steps`);
  const est = estimateWorkout(w);
  check(Number.isFinite(est.totalSec) && est.totalSec > 60, `${where}: estimate ${est.totalSec}`);
  return est;
}

const lengths: string[] = [];
for (const s of [...PILATES_SESSIONS, ...YOGA_SESSIONS]) {
  const a = s.build(), b = s.build();
  check(a.id !== b.id, `session ${s.id} reuses ids between builds`);
  check(a.type === (s.id.startsWith('yoga') ? 'Yoga' : 'Pilates'), `session ${s.id} type ${a.type}`);
  check(a.name === s.name, `session ${s.id} is named ${a.name}`);
  const est = checkWorkout(a, `session ${s.name}`);
  lengths.push(`${s.name} (${s.level}): ${Math.round(est.totalSec / 60)} min, ${a.items.length} ex`);
}
for (const t of PLAN_TEMPLATES) {
  const { plan, workouts } = t.build();
  check(plan.workoutIds.length === t.daysPerWeek, `plan ${t.name}: ${plan.workoutIds.length} workouts vs ${t.daysPerWeek} days/week`);
  check(plan.workoutIds.every((id) => workouts.some((w) => w.id === id)), `plan ${t.name}: missing workout`);
  check(plan.name === t.name, `plan ${t.name}: plan named ${plan.name}`);
  for (const w of workouts) {
    const est = checkWorkout(w, `${t.name} / ${w.name}`);
    lengths.push(`${t.name} / ${w.name}: ${Math.round(est.totalSec / 60)} min`);
    // The Shred plan promises a demo for every exercise and cardio burst.
    if (t.id === 'shred-4') for (const i of w.items) {
      check(!!howToFor(i.exerciseId), `no how-to for ${i.exerciseId} in ${w.name}`);
      if (i.activeRest) check(!!howToFor(i.activeRest.exerciseId), `no how-to for cardio ${i.activeRest.exerciseId}`);
    }
  }
}

function checkGuide(id: string, g: Guide) {
  check(ids.has(id), `guide for unknown exercise ${id}`);
  const len = cycleLength(g);
  check(len > 0 && len < 30, `guide ${id}: cycle ${len}s`);
  check(g.points.length >= 2, `guide ${id}: ${g.points.length} points`);
  for (const view of g.views ?? ['side', 'front']) {
    let minY = Infinity, maxSpan = 0, prev: number[] | null = null, maxJump = 0;
    // At least 12 samples a second, so long flows aren't mistaken for jumps. The last one wraps to the start.
    const n = Math.max(120, Math.ceil(len * 12));
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * len;
      const f = g.frame(t, view);
      const pts = f.image;
      check(pts.length >= 33, `guide ${id} ${view}: ${pts.length} points`);
      const bad = pts.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y));
      if (bad) { check(false, `guide ${id} ${view}: NaN at t=${t.toFixed(2)}`); return; }
      if (g.floor === 'zero') for (const p of pts) minY = Math.min(minY, -p.y);
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
      maxSpan = Math.max(maxSpan, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      const flat = pts.flatMap((p) => [p.x, p.y]);
      if (prev) for (let j = 0; j < flat.length; j++) maxJump = Math.max(maxJump, Math.abs(flat[j] - prev[j]));
      prev = flat;
    }
    check(maxSpan < 4, `guide ${id} ${view}: figure spans ${maxSpan.toFixed(2)} m`);
    check(maxJump < 0.35, `guide ${id} ${view}: point jumps ${maxJump.toFixed(2)} m between frames (teleport?)`);
    if (Number.isFinite(minY)) check(minY > -0.02, `guide ${id} ${view}: goes ${(-minY).toFixed(2)} m through the floor`);
  }
}
for (const [id, g] of Object.entries({ ...MOVEMENT_GUIDES, ...YOGA_GUIDES, ...GYM_GUIDES, ...BODYWEIGHT_GUIDES })) checkGuide(id, g);

// A plan started on a Thursday (Mon/Tue/Thu/Fri) begins with day 1 that Thursday.
{
  const { plan, workouts } = PLAN_TEMPLATES[0].build();
  const thu = new Date(2026, 11, 24, 9); // Thursday
  const schedule = { planId: plan.id, days: [0, 1, 3, 4], startedAt: thu.getTime() };
  check(trainingDayOrder(schedule.days, thu).join() === '3,4,0,1', `training day order ${trainingDayOrder(schedule.days, thu)}`);
  const order = [0, 1, 4, 5].map((n) => planForDay(addDays(thu, n), schedule, plan, workouts, []).workout?.id);
  check(order.join() === plan.workoutIds.join(), 'plan started on Thursday does not run day 1 → 4 in order');
  check(planForDay(addDays(thu, -1), schedule, plan, workouts, []).workout === undefined, 'day before the start is scheduled');
  const mon = new Date(2026, 11, 21, 9);
  check(trainingDayOrder([0, 1, 3, 4], mon).join() === '0,1,3,4', 'plan started on Monday is reordered');
  const sun = new Date(2026, 11, 27, 9);
  check(trainingDayOrder([0, 1, 3, 4], sun).join() === '0,1,3,4', 'plan started on Sunday is reordered');
}
// Yoga: every pose has a demo and is used in a session; one-sided poses get a set per side.
for (const e of YOGA_EXERCISES) {
  check(!!howToFor(e.id), `yoga pose ${e.id} has no demo`);
  check(YOGA_SESSIONS.some((s) => s.build().items.some((i) => i.exerciseId === e.id)), `yoga pose ${e.id} is in no session`);
}
for (const id of ONE_SIDED) check(YOGA_EXERCISES.some((e) => e.id === id && /per set/.test(e.description ?? '')), `one-sided pose ${id} doesn't say so`);
for (const s of YOGA_SESSIONS) for (const i of s.build().items) {
  check(!!howToFor(i.exerciseId), `no how-to for ${i.exerciseId} in ${s.name}`);
  if (ONE_SIDED.has(i.exerciseId)) check(i.sets % 2 === 0, `${s.name}: ${i.exerciseId} has ${i.sets} sets, needs one per side`);
}
// What should be resting on the floor while a pose is held (within 3.5 cm).
const CONTACTS: Record<string, number[]> = {
  'forward-fold': [L.leftAnkle, L.leftWrist], 'downward-dog': [L.leftAnkle, L.leftWrist], 'cobra-pose': [L.leftHip, L.leftWrist, L.leftKnee],
  'childs-pose': [0, L.leftKnee, L.leftWrist], 'cat-cow': [L.leftKnee, L.leftWrist], 'low-lunge': [L.leftAnkle, L.rightKnee],
  'warrior-1': [L.leftAnkle, L.rightAnkle], 'warrior-2': [L.leftAnkle, L.rightAnkle], 'triangle-pose': [L.leftAnkle, L.rightAnkle],
  'side-angle': [L.leftAnkle, L.rightAnkle], 'bridge-pose': [0, L.leftShoulder, L.leftAnkle], 'pigeon-pose': [L.leftHip, L.leftKnee, L.rightKnee],
  'push-up': [L.leftWrist, L.leftFoot], 'pike-push-up': [L.leftWrist, L.leftFoot], 'leg-pull-front': [L.leftWrist, L.rightFoot],
  'glute-bridge': [0, L.leftShoulder, L.leftFoot], 'wall-sit': [L.leftFoot], 'side-plank': [L.leftElbow, L.leftFoot],
  'hip-flexor-stretch': [L.leftFoot, L.rightKnee], 'pilates-swan': [L.leftHip, L.leftWrist, L.leftKnee], 'single-leg-kick': [L.leftHip, L.leftElbow, L.leftWrist],
  crunch: [L.leftHip, L.leftFoot],
  'butterfly-pose': [L.leftHip, L.leftKnee, L.leftAnkle], 'camel-pose': [L.leftKnee, L.leftAnkle], 'crow-pose': [L.leftWrist],
};
for (const [id, marks] of Object.entries(CONTACTS)) {
  const g = { ...MOVEMENT_GUIDES, ...YOGA_GUIDES, ...BODYWEIGHT_GUIDES }[id];
  const { world } = g.frame(g.rest.sec + g.phases[0].sec, 'side');
  for (const m of marks) check(world[m].y < 0.035, `guide ${id}: landmark ${m} floats ${world[m].y.toFixed(2)} m above the floor`);
}
check(isBodyweight('warrior-1') && isBodyweight('pilates-hundred') && isBodyweight('push-up') && !isBodyweight('bench-press'), 'body-weight detection');

const withDemo = BUILT_IN_EXERCISES.filter((e) => howToFor(e.id));
console.log(`Exercises: ${BUILT_IN_EXERCISES.length}, with a demo: ${withDemo.length}`);
for (const e of BUILT_IN_EXERCISES) check(!!howToFor(e.id), `exercise ${e.id} has no demo`);
console.log('Without description:', noDescription.join(', ') || 'none');
if (process.argv.includes('-v')) console.log(lengths.join('\n'));
if (problems.length) console.log(problems.join('\n'));
console.log(failed ? `${failed} problems` : 'All data checks passed');
process.exit(failed ? 1 : 0);

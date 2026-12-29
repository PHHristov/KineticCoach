import type { Guide } from './guide';
import { L, type Point3 } from './landmarks';
import { movementGuide, PROPS, type Pose, type Prop } from './movement';

/**
 * Animated guides for the gym and cardio exercises in the 4-Day Shred plan (squat and curls
 * use the form-check guides). Standing poses face right (+X); lying poses have the head on the left.
 */

const HEEL = L.leftHeel;
const p3 = (x: number, y: number, z = 0): Point3 => ({ x, y, z });
const line = (a: Point3, b: Point3, width = 0.04): Prop => ({ kind: 'line', a, b, width });
const below = (p: Point3, dy: number): Point3 => ({ ...p, y: p.y - dy });

/* ---------- Shred 1: chest, shoulders, triceps ---------- */

const ON_BENCH: Pose = { pitch: 90, lLeg: [8, 20], rLeg: [8, 20], lKnee: 95, rKnee: 95 };
const flatBench = (s: Point3[]): Prop[] => {
  const top = s[L.leftShoulder].y - 0.06;
  return PROPS.box(s[0].x - 0.05, s[L.leftHip].x + 0.25, top);
};

const benchPress = movementGuide({
  start: { ...ON_BENCH, lArm: [90, 8], rArm: [90, 8] },
  rest: { label: 'Bar over your shoulders, feet flat', sec: 1 },
  phases: [
    { label: 'Lower to the chest', say: 'Lower', sec: 2, count: true, to: { ...ON_BENCH, lArm: [-18, 60], rArm: [-18, 60], lElbow: 95, rElbow: 95 } },
    { label: 'Touch', say: 'Touch', sec: 0.3 },
    { label: 'Press up', say: 'Press', sec: 1, to: { ...ON_BENCH, lArm: [90, 8], rArm: [90, 8] } },
  ],
  points: [
    { title: 'Shoulder blades back', detail: 'Squeeze them together and keep them pinned to the bench the whole set.' },
    { title: 'Bar to the lower chest', detail: 'Lower under control to just below the nipples, elbows about 45–70° from your body.' },
    { title: 'Feet planted', detail: 'Feet flat on the floor and the bum on the bench; push the bar up and slightly back over the shoulders.' },
  ],
  anchor: HEEL,
  props: (now, start) => [...flatBench(start), ...PROPS.barbell(now, 0.16)],
});

const INCLINE: Pose = { pitch: 55, lLeg: [40, 20], rLeg: [40, 20], lKnee: 95, rKnee: 95 };
const inclineBench = (s: Point3[]): Prop[] => {
  const hip = s[L.leftHip];
  const sh = s[L.leftShoulder];
  const back = { x: sh.x + (sh.x - hip.x) * 0.35, y: sh.y + (sh.y - hip.y) * 0.35, z: 0 };
  const seatY = hip.y - 0.08;
  return [
    line(below({ ...hip, z: 0 }, 0.08), below(back, 0.08), 0.07),
    line(p3(hip.x - 0.05, seatY), p3(hip.x + 0.35, seatY), 0.07),
    line(p3(hip.x + 0.1, seatY), p3(hip.x + 0.1, 0), 0.05),
  ];
};
const inclinePress = movementGuide({
  start: { ...INCLINE, lArm: [125, 10], rArm: [125, 10] },
  rest: { label: 'Bench at 30–45°, dumbbells over the upper chest', sec: 1 },
  phases: [
    { label: 'Lower to the sides of the chest', say: 'Lower', sec: 2, count: true, to: { ...INCLINE, lArm: [-15, 60], rArm: [-15, 60], lElbow: 95, rElbow: 95 } },
    { label: 'Stretch', say: 'Stretch', sec: 0.3 },
    { label: 'Press up', say: 'Press', sec: 1, to: { ...INCLINE, lArm: [125, 10], rArm: [125, 10] } },
  ],
  points: [
    { title: 'Moderate incline', detail: '30–45° works the upper chest; steeper turns it into a shoulder press.' },
    { title: 'Control the stretch', detail: 'Lower until the dumbbells are level with the chest, elbows slightly below the bench.' },
    { title: 'Press up and in', detail: 'Bring the dumbbells together over the upper chest without clanking them.' },
  ],
  anchor: HEEL,
  props: (now, start) => [...inclineBench(start), ...PROPS.dumbbells(now)],
});

const RACK: Pose = { lArm: [55, 15], rArm: [55, 15], lElbow: 140, rElbow: 140 };
const OVERHEAD: Pose = { lArm: [172, 6], rArm: [172, 6], lElbow: 4, rElbow: 4 };
const overheadPress = movementGuide({
  start: RACK,
  rest: { label: 'Bar on the front of the shoulders, glutes tight', sec: 1 },
  phases: [
    { label: 'Press straight up', say: 'Press', sec: 1, to: OVERHEAD },
    { label: 'Lock out, head through', say: 'Lock out', sec: 0.4 },
    { label: 'Lower to the shoulders', say: 'Lower', sec: 1.8, count: true, to: RACK },
  ],
  points: [
    { title: 'Brace first', detail: 'Squeeze glutes and abs so the lower back doesn’t arch as you press.' },
    { title: 'Straight bar path', detail: 'Move your head back slightly to let the bar pass, then bring it through so the bar ends over the middle of the foot.' },
    { title: 'Full lockout', detail: 'Finish with straight arms and the bar over your ears.' },
  ],
  anchor: HEEL,
  views: ['side', 'front'],
  props: (now) => PROPS.barbell(now),
});

const RAISE_DOWN: Pose = { lArm: [5, 10], rArm: [5, 10], lElbow: 15, rElbow: 15 };
const lateralRaise = movementGuide({
  start: RAISE_DOWN,
  rest: { label: 'Dumbbells at your sides, slight bend in the elbows', sec: 1 },
  phases: [
    { label: 'Raise out to the sides', say: 'Raise', sec: 1, to: { lArm: [5, 88], rArm: [5, 88], lElbow: 15, rElbow: 15 } },
    { label: 'Shoulder height', say: 'Hold', sec: 0.4 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 2, count: true, to: RAISE_DOWN },
  ],
  points: [
    { title: 'Lead with the elbows', detail: 'Lift until the arms are level with the shoulders, not higher.' },
    { title: 'No swinging', detail: 'Stand still and use a weight you can lower slowly.' },
    { title: 'Shoulders down', detail: 'Don’t shrug; the movement is at the shoulder joint.' },
  ],
  anchor: HEEL,
  views: ['front', 'side'],
  props: (now) => PROPS.dumbbells(now),
});

const PUSHDOWN: Pose = { flex: 10, lowFlex: 5, lKnee: 10, rKnee: 10 };
const tricepsPushdown = movementGuide({
  start: { ...PUSHDOWN, lArm: [10, 0], rArm: [10, 0], lElbow: 100, rElbow: 100 },
  rest: { label: 'Elbows at your sides, slight lean forward', sec: 1 },
  phases: [
    { label: 'Push down to straight arms', say: 'Push', sec: 1, to: { ...PUSHDOWN, lArm: [5, 0], rArm: [5, 0], lElbow: 0, rElbow: 0 } },
    { label: 'Squeeze', say: 'Squeeze', sec: 0.4 },
    { label: 'Back up slowly', say: 'Back up', sec: 1.8, count: true, to: { ...PUSHDOWN, lArm: [10, 0], rArm: [10, 0], lElbow: 100, rElbow: 100 } },
  ],
  points: [
    { title: 'Elbows pinned', detail: 'Only the forearms move; the upper arms stay against your sides.' },
    { title: 'Full extension', detail: 'Straighten the arms fully and squeeze the back of the arm.' },
    { title: 'Control the way up', detail: 'Let the forearms come up to about 90° slowly, without the elbows drifting forward.' },
  ],
  anchor: HEEL,
  props: (now, start) => PROPS.cable(now, p3(start[L.leftShoulder].x + 0.4, 2.1)),
});

const FLY_OPEN: Pose = { flex: 10, lArm: [20, 80], rArm: [20, 80], lElbow: 20, rElbow: 20 };
const FLY_CLOSED: Pose = { flex: 10, lArm: [80, 8], rArm: [80, 8], lElbow: 20, rElbow: 20 };
const cableFly = movementGuide({
  start: FLY_OPEN,
  rest: { label: 'Arms open wide, soft elbows, chest up', sec: 1 },
  phases: [
    { label: 'Hug the arms together', say: 'Together', sec: 1.1, to: FLY_CLOSED },
    { label: 'Squeeze the chest', say: 'Squeeze', sec: 0.5 },
    { label: 'Open slowly', say: 'Open slowly', sec: 2, count: true, to: FLY_OPEN },
  ],
  points: [
    { title: 'Fixed elbow bend', detail: 'Keep the same slight bend all the way; it’s a hug, not a press.' },
    { title: 'Meet in front of the chest', detail: 'Bring the hands together at chest height and squeeze.' },
    { title: 'Controlled stretch', detail: 'Open until you feel a stretch across the chest, not further.' },
  ],
  anchor: HEEL,
  views: ['front', 'side'],
  props: (now, start) => {
    const h = start[L.leftShoulder].y + 0.4;
    const x = start[L.leftShoulder].x;
    return [
      line(p3(x, h, 1.1), now[L.leftWrist], 0.015),
      line(p3(x, h, -1.1), now[L.rightWrist], 0.015),
      { kind: 'circle', c: p3(x, h, 1.1), r: 0.05 },
      { kind: 'circle', c: p3(x, h, -1.1), r: 0.05 },
    ];
  },
});

/* ---------- Shred 2: legs ---------- */

const RDL_TOP: Pose = { lArm: [0, 8], rArm: [0, 8], lKnee: 10, rKnee: 10, lLeg: [5, 0], rLeg: [5, 0] };
const romanianDeadlift = movementGuide({
  start: RDL_TOP,
  rest: { label: 'Stand tall, bar at the hips, soft knees', sec: 1 },
  phases: [
    { label: 'Push the hips back', say: 'Hips back', sec: 2.2, count: true, to: { pitch: -65, lLeg: [60, 0], rLeg: [60, 0], lKnee: 20, rKnee: 20, lArm: [65, 8], rArm: [65, 8] } },
    { label: 'Feel the hamstrings stretch', say: 'Stretch', sec: 0.4 },
    { label: 'Drive the hips forward', say: 'Hips forward', sec: 1.2, to: RDL_TOP },
  ],
  points: [
    { title: 'Hinge, don’t squat', detail: 'The knees stay softly bent; the hips move back as the chest comes forward.' },
    { title: 'Bar close to the legs', detail: 'Slide it down the thighs to about mid-shin, back flat the whole way.' },
    { title: 'Stop at the stretch', detail: 'Go only as low as your back stays flat, then drive the hips forward to stand.' },
  ],
  anchor: HEEL,
  props: (now) => PROPS.barbell(now),
});

const PRESS_SEAT: Pose = { pitch: 55, air: 0.45, lArm: [-10, 35], rArm: [-10, 35] };
const PRESS_TOP: Pose = { ...PRESS_SEAT, lLeg: [85, 12], rLeg: [85, 12], lKnee: 10, rKnee: 10 };
const PRESS_BOTTOM: Pose = { ...PRESS_SEAT, lLeg: [130, 15], rLeg: [130, 15], lKnee: 100, rKnee: 100 };
const legPress = movementGuide({
  start: PRESS_TOP,
  rest: { label: 'Back flat on the pad, feet hip-width on the platform', sec: 1 },
  phases: [
    { label: 'Lower the platform', say: 'Lower', sec: 2, count: true, to: PRESS_BOTTOM },
    { label: 'Knees about 90°', say: 'Bottom', sec: 0.3 },
    { label: 'Push through the heels', say: 'Push', sec: 1, to: PRESS_TOP },
  ],
  points: [
    { title: 'Back stays on the pad', detail: 'Lower only until the hips would start to curl off the seat.' },
    { title: 'Knees in line with the toes', detail: 'Don’t let them cave in as you push.' },
    { title: 'Don’t lock out hard', detail: 'Stop just short of locking the knees at the top.' },
  ],
  anchor: L.leftHip,
  props: (now, start) => {
    const hip = start[L.leftHip];
    const sh = start[L.leftShoulder];
    const a = now[L.leftAnkle];
    const plate = (d: number) => p3(a.x - 0.71 * d + 0.05, a.y + 0.71 * d - 0.05);
    return [
      line(below({ ...hip, z: 0 }, 0.08), below({ ...sh, z: 0, x: sh.x - 0.1, y: sh.y + 0.07 }, 0.08), 0.07),
      line(p3(hip.x, hip.y - 0.1), p3(hip.x, 0), 0.05),
      line(plate(-0.25), plate(0.25), 0.06),
    ];
  },
});

const LUNGE_TOP: Pose = { lLeg: [22, 0], rLeg: [-22, 0], lKnee: 5, rKnee: 8, rAnkle: 30, lArm: [5, 10], rArm: [5, 10] };
const lunge = movementGuide({
  start: LUNGE_TOP,
  rest: { label: 'Long split stance, weight in the front foot', sec: 1 },
  phases: [
    { label: 'Lower straight down', say: 'Down', sec: 1.8, count: true, to: { lLeg: [85, 0], lKnee: 90, rLeg: [-8, 0], rKnee: 95, rAnkle: 40, lArm: [5, 10], rArm: [5, 10] } },
    { label: 'Back knee just above the floor', say: 'Bottom', sec: 0.3 },
    { label: 'Push up through the front heel', say: 'Push up', sec: 1, to: LUNGE_TOP },
  ],
  points: [
    { title: 'Straight down, not forward', detail: 'The torso stays upright and the hips drop between the feet.' },
    { title: 'Front knee over the ankle', detail: 'Both knees end at about 90°; the front knee tracks over the toes.' },
    { title: 'Drive through the heel', detail: 'Push the floor away with the front foot, then switch legs.' },
  ],
  anchor: L.leftAnkle,
});

const CURL_LIE: Pose = { pitch: -90, air: 0.18, lArm: [70, 15], rArm: [70, 15], lElbow: 30, rElbow: 30, lAnkle: -20, rAnkle: -20 };
const legCurl = movementGuide({
  start: CURL_LIE,
  rest: { label: 'Face down, pad just above the heels', sec: 1 },
  phases: [
    { label: 'Curl the heels up', say: 'Curl', sec: 1, to: { ...CURL_LIE, lKnee: 110, rKnee: 110 } },
    { label: 'Squeeze', say: 'Squeeze', sec: 0.4 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 2, count: true, to: CURL_LIE },
  ],
  points: [
    { title: 'Hips stay down', detail: 'Keep the hips pressed into the pad; lifting them means the weight is too heavy.' },
    { title: 'Full range', detail: 'Curl as far as you can, squeeze, then straighten the legs almost fully.' },
    { title: 'Slow lowering', detail: 'Take 2–3 seconds to lower; that’s where the hamstrings work hardest.' },
  ],
  anchor: L.leftHip,
  props: (now, start) => {
    const top = start[L.leftHip].y - 0.07;
    return [...PROPS.box(start[L.leftShoulder].x - 0.1, start[L.leftKnee].x + 0.05, top), { kind: 'circle', c: now[L.leftAnkle], r: 0.06 }];
  },
});

const calfRaise = movementGuide({
  start: { lArm: [0, 8], rArm: [0, 8] },
  rest: { label: 'Stand tall, weight on the balls of the feet', sec: 1 },
  phases: [
    { label: 'Rise up on your toes', say: 'Up', sec: 1, to: { lArm: [0, 8], rArm: [0, 8], lAnkle: 40, rAnkle: 40 } },
    { label: 'Squeeze at the top', say: 'Squeeze', sec: 0.6 },
    { label: 'Lower the heels slowly', say: 'Lower', sec: 1.8, count: true, to: { lArm: [0, 8], rArm: [0, 8] } },
  ],
  points: [
    { title: 'All the way up', detail: 'Rise as high as you can and pause for a moment.' },
    { title: 'Straight legs', detail: 'Knees stay straight but not locked; the ankles do the work.' },
    { title: 'Full stretch', detail: 'On a step, lower the heels below the step for a bigger range.' },
  ],
  anchor: L.leftFoot,
  props: (now) => PROPS.dumbbells(now),
});

/* ---------- Shred 3: back and biceps ---------- */

const HANG: Pose = { lArm: [178, 18], rArm: [178, 18], lLeg: [10, 0], rLeg: [10, 0], lKnee: 40, rKnee: 40 };
const pullUp = movementGuide({
  start: HANG,
  rest: { label: 'Hang with straight arms, shoulders engaged', sec: 1 },
  phases: [
    { label: 'Pull the chest to the bar', say: 'Pull', sec: 1.2, to: { ...HANG, lArm: [20, 45], rArm: [20, 45], lElbow: 135, rElbow: 135 } },
    { label: 'Chin over the bar', say: 'Hold', sec: 0.4 },
    { label: 'Lower all the way', say: 'Lower', sec: 2, count: true, to: HANG },
  ],
  points: [
    { title: 'Start from a dead hang', detail: 'Arms fully straight at the bottom of every rep.' },
    { title: 'Elbows down and back', detail: 'Think of pulling the elbows into your back pockets until the chin clears the bar.' },
    { title: 'No kipping', detail: 'Keep the legs still; use a band or the assisted machine if you can’t do full reps yet.' },
  ],
  anchor: L.leftWrist,
  place: 'hang',
  props: (_now, start) => {
    const w = start[L.leftWrist];
    return [{ kind: 'circle', c: p3(w.x, w.y), r: 0.03 }, line(p3(w.x, w.y), p3(w.x, w.y + 0.35), 0.03)];
  },
});

const ROW_HANG: Pose = { pitch: -50, lLeg: [48, 0], rLeg: [48, 0], lKnee: 25, rKnee: 25, lArm: [50, 8], rArm: [50, 8] };
const bentOverRow = movementGuide({
  start: ROW_HANG,
  rest: { label: 'Hinge forward, back flat, bar hanging', sec: 1 },
  phases: [
    { label: 'Row to the belly', say: 'Row', sec: 1, to: { ...ROW_HANG, lArm: [-25, 15], rArm: [-25, 15], lElbow: 100, rElbow: 100 } },
    { label: 'Squeeze the shoulder blades', say: 'Squeeze', sec: 0.4 },
    { label: 'Lower with control', say: 'Lower', sec: 1.8, count: true, to: ROW_HANG },
  ],
  points: [
    { title: 'Torso stays still', detail: 'Hold the hinged position; don’t stand up to move the weight.' },
    { title: 'Pull to the belly button', detail: 'Elbows drive back past the body, then squeeze the shoulder blades together.' },
    { title: 'Flat back', detail: 'Chest proud and neck in line with the spine.' },
  ],
  anchor: HEEL,
  props: (now) => PROPS.barbell(now),
});

const PULLDOWN_SEAT: Pose = { pitch: 12, lLeg: [100, 10], rLeg: [100, 10], lKnee: 100, rKnee: 100 };
const PULLDOWN_TOP: Pose = { ...PULLDOWN_SEAT, lArm: [170, 30], rArm: [170, 30] };
const latPulldown = movementGuide({
  start: PULLDOWN_TOP,
  rest: { label: 'Wide grip, thighs under the pads', sec: 1 },
  phases: [
    { label: 'Pull the bar to the upper chest', say: 'Pull', sec: 1.2, to: { ...PULLDOWN_SEAT, lArm: [25, 45], rArm: [25, 45], lElbow: 125, rElbow: 125 } },
    { label: 'Squeeze', say: 'Squeeze', sec: 0.4 },
    { label: 'Let it up slowly', say: 'Up slowly', sec: 2, count: true, to: PULLDOWN_TOP },
  ],
  points: [
    { title: 'Chest up', detail: 'Lean back only slightly and pull the bar to the top of the chest, not behind the neck.' },
    { title: 'Elbows down', detail: 'Drive the elbows down to your sides and squeeze the shoulder blades.' },
    { title: 'Full stretch at the top', detail: 'Let the arms straighten fully before the next rep.' },
  ],
  anchor: HEEL,
  views: ['front', 'side'],
  props: (now, start) => {
    const l = now[L.leftWrist];
    const r = now[L.rightWrist];
    const m = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, z: 0 };
    const hip = start[L.leftHip];
    return [
      line({ ...l, z: l.z + 0.12 }, { ...r, z: r.z - 0.12 }, 0.03),
      line(m, p3(m.x, 2.6), 0.015),
      ...PROPS.box(hip.x - 0.2, hip.x + 0.25, hip.y - 0.06),
    ];
  },
});

const ROW_SEAT: Pose = { air: 0.3, lLeg: [85, 0], rLeg: [85, 0], lKnee: 25, rKnee: 25, lArm: [88, 6], rArm: [88, 6] };
const seatedRow = movementGuide({
  start: ROW_SEAT,
  rest: { label: 'Sit tall, arms long, knees soft', sec: 1 },
  phases: [
    { label: 'Row to the belly', say: 'Row', sec: 1, to: { ...ROW_SEAT, lArm: [-20, 10], rArm: [-20, 10], lElbow: 100, rElbow: 100 } },
    { label: 'Squeeze the shoulder blades', say: 'Squeeze', sec: 0.4 },
    { label: 'Arms long again', say: 'Release', sec: 1.8, count: true, to: ROW_SEAT },
  ],
  points: [
    { title: 'Sit tall', detail: 'The torso stays upright; don’t rock back to move the weight.' },
    { title: 'Elbows close', detail: 'Pull the handle to the belly with the elbows sliding past the ribs.' },
    { title: 'Reach without slouching', detail: 'Let the shoulders come forward at the end, but keep the chest up.' },
  ],
  anchor: L.leftHip,
  props: (now, start) => {
    const hip = start[L.leftHip];
    const a = start[L.leftAnkle];
    const w = start[L.leftWrist];
    return [
      ...PROPS.box(hip.x - 0.25, hip.x + 0.2, hip.y - 0.05),
      line(p3(a.x + 0.08, a.y - 0.15), p3(a.x + 0.08, a.y + 0.2), 0.05),
      ...PROPS.cable(now, p3(a.x + 0.25, w.y)),
    ];
  },
});

const FACE_START: Pose = { lArm: [95, 5], rArm: [95, 5], lKnee: 10, rKnee: 10 };
const facePull = movementGuide({
  start: FACE_START,
  rest: { label: 'Rope at face height, arms straight', sec: 1 },
  phases: [
    { label: 'Pull towards your eyes, elbows high', say: 'Pull', sec: 1, to: { lArm: [20, 82], rArm: [20, 82], lElbow: 100, rElbow: 100, lArmTurn: -80, rArmTurn: -80, lKnee: 10, rKnee: 10 } },
    { label: 'Squeeze, hands by the ears', say: 'Squeeze', sec: 0.5 },
    { label: 'Return slowly', say: 'Return', sec: 1.8, count: true, to: FACE_START },
  ],
  points: [
    { title: 'Elbows high', detail: 'Keep the elbows at shoulder height or above as you pull.' },
    { title: 'Pull apart', detail: 'Pull the rope ends apart so the hands finish beside the ears, like a double-biceps pose.' },
    { title: 'Light and strict', detail: 'It’s a shoulder-health move: no leaning back.' },
  ],
  anchor: HEEL,
  views: ['side', 'front'],
  props: (now, start) => PROPS.cable(now, p3(start[L.leftShoulder].x + 1.1, start[0].y)),
});

/* ---------- Shred 4: full body and core ---------- */

const DL_BOTTOM: Pose = { pitch: -65, lLeg: [115, 8], rLeg: [115, 8], lKnee: 65, rKnee: 65, lArm: [65, 8], rArm: [65, 8], neck: -10 };
const DL_TOP: Pose = { lArm: [0, 8], rArm: [0, 8] };
const deadlift = movementGuide({
  start: DL_BOTTOM,
  rest: { label: 'Bar over mid-foot, chest up, back flat', sec: 1.2 },
  phases: [
    { label: 'Push the floor away', say: 'Push', sec: 1.3, to: DL_TOP },
    { label: 'Stand tall, squeeze the glutes', say: 'Lock out', sec: 0.5 },
    { label: 'Hips back, lower the bar', say: 'Lower', sec: 1.8, count: true, to: DL_BOTTOM },
  ],
  points: [
    { title: 'Set the back first', detail: 'Chest up and back flat before the bar leaves the floor.' },
    { title: 'Bar stays close', detail: 'Drag it up the shins and thighs; it moves in a straight vertical line.' },
    { title: 'Hips and shoulders rise together', detail: 'Push with the legs, then finish by driving the hips forward. Don’t lean back at the top.' },
  ],
  anchor: HEEL,
  props: (now) => PROPS.barbell(now, 0.22),
});

const THRUST_BOTTOM: Pose = { ...RACK, pitch: -30, lLeg: [120, 12], rLeg: [120, 12], lKnee: 115, rKnee: 115 };
const thruster = movementGuide({
  start: RACK,
  rest: { label: 'Bar on the front of the shoulders, elbows up', sec: 0.8 },
  phases: [
    { label: 'Squat down', say: 'Squat', sec: 1.5, count: true, to: THRUST_BOTTOM },
    { label: 'Drive up', say: 'Drive', sec: 0.7, to: RACK },
    { label: 'Press overhead', say: 'Press', sec: 0.6, to: OVERHEAD },
    { label: 'Back to the shoulders', say: 'Down', sec: 1, to: RACK },
  ],
  points: [
    { title: 'Elbows up in the squat', detail: 'Keep the elbows high so the bar stays on the shoulders and the chest stays up.' },
    { title: 'One movement', detail: 'Use the drive out of the squat to launch the bar overhead.' },
    { title: 'Lock out overhead', detail: 'Finish with straight arms and the bar over your heels, then bring it back to the shoulders for the next squat.' },
  ],
  anchor: HEEL,
  props: (now) => PROPS.barbell(now),
});

const SWING_LOW: Pose = { pitch: -60, lLeg: [55, 10], rLeg: [55, 10], lKnee: 25, rKnee: 25, lArm: [38, 0], rArm: [38, 0] };
const SWING_TOP: Pose = { lArm: [90, 0], rArm: [90, 0] };
const kettlebellSwing = movementGuide({
  start: SWING_LOW,
  rest: { label: 'Hike the bell back between your legs', sec: 0.6 },
  phases: [
    { label: 'Snap the hips forward', say: 'Snap', sec: 0.6, to: SWING_TOP },
    { label: 'Float to chest height', say: 'Float', sec: 0.3 },
    { label: 'Let it swing back, hips back', say: 'Hips back', sec: 0.8, to: SWING_LOW },
  ],
  points: [
    { title: 'It’s a hinge', detail: 'The hips push back, not down; shins stay nearly vertical.' },
    { title: 'Power from the hips', detail: 'Snap the hips forward and squeeze the glutes; the arms just guide the bell.' },
    { title: 'Stand tall at the top', detail: 'Body in a straight line, bell at chest height. Don’t lean back.' },
  ],
  anchor: HEEL,
  props: (now) => {
    const l = now[L.leftWrist];
    const r = now[L.rightWrist];
    const c = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 - 0.13, z: 0 };
    return [{ kind: 'circle', c, r: 0.1 }, line({ ...c, y: c.y + 0.1 }, { ...c, y: c.y + 0.13 }, 0.03)];
  },
});

const V_SIT: Pose = { pitch: 35, lLeg: [95, 0], rLeg: [95, 0], lKnee: 90, rKnee: 90, lArm: [70, 10], rArm: [70, 10], lElbow: 30, rElbow: 30 };
const russianTwist = movementGuide({
  start: V_SIT,
  rest: { label: 'Lean back, chest up, feet light on the floor', sec: 0.8 },
  phases: [
    { label: 'Turn to the left', say: 'Left', sec: 0.9, to: { ...V_SIT, twist: 45 } },
    { label: 'Turn to the right', say: 'Right', sec: 1.1, to: { ...V_SIT, twist: -45 } },
    { label: 'Left', say: 'Left', sec: 1.1, to: { ...V_SIT, twist: 45 } },
    { label: 'Back to centre', say: 'Centre', sec: 0.9, to: V_SIT },
  ],
  points: [
    { title: 'Rotate the ribs', detail: 'Turn the chest and shoulders, not just the arms; the hands follow the chest.' },
    { title: 'Long spine', detail: 'Lean back about 45° with a straight back, not a slumped one.' },
    { title: 'Make it harder', detail: 'Lift the feet off the floor or hold a weight.' },
  ],
  anchor: L.leftHip,
  views: ['front', 'side'],
});

const LEG_DOWN: Pose = { pitch: 90, lLeg: [8, 0], rLeg: [8, 0], lArm: [0, 12], rArm: [0, 12] };
const legRaise = movementGuide({
  start: LEG_DOWN,
  rest: { label: 'On your back, legs straight, just off the floor', sec: 0.8 },
  phases: [
    { label: 'Raise the legs to vertical', say: 'Up', sec: 1.2, to: { ...LEG_DOWN, lLeg: [90, 0], rLeg: [90, 0] } },
    { label: 'Pause', say: 'Pause', sec: 0.3 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 2.2, count: true, to: LEG_DOWN },
  ],
  points: [
    { title: 'Lower back down', detail: 'Press the lower back into the floor; stop lowering before it arches.' },
    { title: 'Slow on the way down', detail: 'Take 2–3 seconds to lower; don’t let the legs drop.' },
    { title: 'Bend the knees to make it easier', detail: 'Bent-knee raises are a good start.' },
  ],
  anchor: L.leftHip,
});

const FOREARM_PLANK: Pose = { pitch: -79, lArm: [79, 5], rArm: [79, 5], lElbow: 90, rElbow: 90 };
const plank = movementGuide({
  start: FOREARM_PLANK,
  rest: { label: 'Elbows under the shoulders', sec: 0.8 },
  phases: [
    { label: 'Brace and breathe', say: 'Brace', sec: 3, count: true },
    { label: 'Hold a straight line', say: 'Hold the line', sec: 3, count: true },
  ],
  points: [
    { title: 'Straight line', detail: 'Head, shoulders, hips and heels in one line: no sagging hips, no hips in the air.' },
    { title: 'Squeeze everything', detail: 'Tighten the glutes and pull the belly button in.' },
    { title: 'Keep breathing', detail: 'Short, steady breaths; don’t hold your breath.' },
  ],
  anchor: L.leftElbow,
});

/* ---------- active rest (cardio bursts) ---------- */

const ROPE_STAND: Pose = { lArm: [15, 25], rArm: [15, 25], lElbow: 60, rElbow: 60, lAnkle: 20, rAnkle: 20, lKnee: 8, rKnee: 8 };
const ROPE_UP: Pose = { ...ROPE_STAND, air: 0.07, lAnkle: 35, rAnkle: 35 };
const ROPE_SEC = 0.6;
const jumpRope = movementGuide({
  start: ROPE_STAND,
  rest: { label: 'Elbows close, rope turned by the wrists', sec: 0.3 },
  phases: [
    { label: 'Small hop', say: 'Hop', sec: ROPE_SEC / 2, to: ROPE_UP },
    { label: 'Land on the balls of the feet', say: '', sec: ROPE_SEC / 2, to: ROPE_STAND },
    { label: 'Small hop', say: '', sec: ROPE_SEC / 2, to: ROPE_UP },
    { label: 'Land on the balls of the feet', say: '', sec: ROPE_SEC / 2, to: ROPE_STAND },
    { label: 'Small hop', say: '', sec: ROPE_SEC / 2, to: ROPE_UP },
    { label: 'Land on the balls of the feet', say: '', sec: ROPE_SEC / 2, to: ROPE_STAND },
  ],
  points: [
    { title: 'Small jumps', detail: 'Just a couple of centimetres off the floor, on the balls of the feet.' },
    { title: 'Turn with the wrists', detail: 'Elbows stay close to the body; the wrists make small circles.' },
    { title: 'Relaxed rhythm', detail: 'Find a steady pace you can breathe with.' },
  ],
  anchor: L.leftFoot,
  views: ['front', 'side'],
  props: (now, _start, t) => {
    // The rope passes under the feet at the top of each hop.
    const a = ((t - 0.3 - ROPE_SEC / 4) / ROPE_SEC) * 2 * Math.PI;
    const l = now[L.leftWrist];
    const r = now[L.rightWrist];
    const c = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 };
    const R = c.y + 0.02;
    const bottom = p3(c.x + Math.sin(a) * R * 0.6, c.y - Math.cos(a) * R);
    return [line(l, bottom, 0.012), line(r, bottom, 0.012)];
  },
});

const JACK_IN: Pose = { lArm: [0, 8], rArm: [0, 8], lLeg: [0, 3], rLeg: [0, 3] };
const JACK_OUT: Pose = { lArm: [0, 165], rArm: [0, 165], lLeg: [0, 18], rLeg: [0, 18] };
const jumpingJack = movementGuide({
  start: JACK_IN,
  rest: { label: 'Feet together, arms by your sides', sec: 0.3 },
  phases: [
    { label: 'Jump out, arms up', say: 'Out', sec: 0.3, to: { ...JACK_OUT, air: 0.06 } },
    { label: 'Land wide', say: '', sec: 0.2, to: JACK_OUT },
    { label: 'Jump in, arms down', say: 'In', sec: 0.3, to: { ...JACK_IN, air: 0.06 } },
    { label: 'Land', say: '', sec: 0.2, to: JACK_IN },
  ],
  points: [
    { title: 'Soft landings', detail: 'Land on the balls of the feet with soft knees.' },
    { title: 'Full arm swing', detail: 'Hands meet (or nearly) above the head.' },
    { title: 'Low-impact option', detail: 'Step one foot out at a time instead of jumping.' },
  ],
  anchor: L.leftHip,
  views: ['front'],
});

const HIGH_PLANK: Pose = { pitch: -70, lArm: [70, 5], rArm: [70, 5] };
const mountainClimber = movementGuide({
  start: HIGH_PLANK,
  rest: { label: 'High plank, hands under the shoulders', sec: 0.4 },
  phases: [
    { label: 'Drive the right knee in', say: 'Drive', sec: 0.35, to: { ...HIGH_PLANK, rLeg: [100, 0], rKnee: 110 } },
    { label: 'Switch', say: '', sec: 0.35, to: { ...HIGH_PLANK, lLeg: [100, 0], lKnee: 110 } },
    { label: 'Switch', say: '', sec: 0.35, to: { ...HIGH_PLANK, rLeg: [100, 0], rKnee: 110 } },
    { label: 'Switch', say: '', sec: 0.35, to: { ...HIGH_PLANK, lLeg: [100, 0], lKnee: 110 } },
    { label: 'Back to plank', say: '', sec: 0.35, to: HIGH_PLANK },
  ],
  points: [
    { title: 'Hips level', detail: 'Keep the hips in line with the shoulders, not up in the air.' },
    { title: 'Knee towards the chest', detail: 'Drive each knee forward under the body, then switch quickly.' },
    { title: 'Shoulders over the hands', detail: 'Keep the weight forward and the arms straight.' },
  ],
  anchor: L.leftWrist,
});

const BURPEE_SQUAT: Pose = { pitch: -40, lLeg: [130, 10], rLeg: [130, 10], lKnee: 130, rKnee: 130, lArm: [95, 10], rArm: [95, 10] };
const BURPEE_DOWN: Pose = { pitch: -86, lArm: [30, 40], rArm: [30, 40], lElbow: 95, rElbow: 95 };
const burpee = movementGuide({
  start: {},
  rest: { label: 'Stand tall', sec: 0.4 },
  phases: [
    { label: 'Squat, hands to the floor', say: 'Down', sec: 0.6, to: BURPEE_SQUAT },
    { label: 'Jump the feet back', say: 'Back', sec: 0.5, to: HIGH_PLANK },
    { label: 'Push-up', say: 'Push-up', sec: 0.7, to: BURPEE_DOWN },
    { label: 'Push up', say: '', sec: 0.5, to: HIGH_PLANK },
    { label: 'Jump the feet in', say: 'In', sec: 0.5, to: BURPEE_SQUAT },
    { label: 'Jump up, arms overhead', say: 'Jump', sec: 0.45, to: { lArm: [170, 10], rArm: [170, 10], lAnkle: 35, rAnkle: 35, air: 0.22 } },
    { label: 'Land softly', say: '', sec: 0.4, to: {} },
  ],
  points: [
    { title: 'Hands down, feet back', detail: 'Hands land under the shoulders before you jump the feet back to a plank.' },
    { title: 'Plank, not a sag', detail: 'Keep the hips in line during the push-up; drop to the knees if needed.' },
    { title: 'Land softly', detail: 'Jump straight up and land on the balls of the feet with bent knees.' },
  ],
  anchor: L.leftWrist,
});

/** Animated guides by library exercise id. */
export const GYM_GUIDES: Record<string, Guide> = {
  'bench-press': benchPress,
  'incline-dumbbell-press': inclinePress,
  'overhead-press': overheadPress,
  'lateral-raise': lateralRaise,
  'triceps-pushdown': tricepsPushdown,
  'cable-fly': cableFly,
  'romanian-deadlift': romanianDeadlift,
  'leg-press': legPress,
  lunge,
  'leg-curl': legCurl,
  'calf-raise': calfRaise,
  'pull-up': pullUp,
  'bent-over-row': bentOverRow,
  'lat-pulldown': latPulldown,
  'seated-cable-row': seatedRow,
  'face-pull': facePull,
  deadlift,
  thruster,
  'kettlebell-swing': kettlebellSwing,
  'russian-twist': russianTwist,
  'leg-raise': legRaise,
  plank,
  'jump-rope': jumpRope,
  'jumping-jack': jumpingJack,
  'mountain-climber': mountainClimber,
  burpee,
};

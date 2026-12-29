import type { Guide } from './guide';
import { L } from './landmarks';
import { movementGuide, PROPS, type MovePhase, type Pose, type Prop } from './movement';
import { held, reach, side, stand } from './side';

/** Animated guides for body-weight, mobility and machine exercises outside the 4-Day Shred plan. */

const PLANK = side({ spine: [73, 73], legs: [-73, -73, 10] });

const pushUp = movementGuide({
  start: PLANK,
  rest: { label: 'High plank, hands under the shoulders', sec: 0.8 },
  phases: [
    { label: 'Lower the chest', say: 'Lower', sec: 1.8, count: true, to: side({ spine: [87, 87], head: 84, legs: [-87, -87, 5], arms: reach(0, 0.235) }) },
    { label: 'Chest just above the floor', say: '', sec: 0.3 },
    { label: 'Push up', say: 'Push', sec: 0.9, to: PLANK },
  ],
  points: [
    { title: 'One straight line', detail: 'Head, hips and heels move together; don’t let the hips sag or stick up.' },
    { title: 'Elbows at about 45°', detail: 'Point them back and out a little, not straight out to the sides.' },
    { title: 'Too hard?', detail: 'Put your hands on a bench or lower the knees, and keep the full range.' },
  ],
  anchor: L.leftWrist,
});

const PIKE = side({ spine: [140, 140], head: 145, legs: [-30, -30, 30], arms: reach(0.2, 0.515) });
const pikePushUp = movementGuide({
  start: PIKE,
  rest: { label: 'Hips high, body in an upside-down V', sec: 0.8 },
  phases: [
    { label: 'Lower the head between the hands', say: 'Lower', sec: 1.8, count: true, to: side({ spine: [150, 150], head: 150, legs: [-43, -43, 20], arms: reach(0.1, 0.355) }) },
    { label: 'Push back up', say: 'Push', sec: 1, to: PIKE },
  ],
  points: [
    { title: 'Hips stay high', detail: 'The higher they are, the more your shoulders work.' },
    { title: 'Head a little ahead of the hands', detail: 'Lower it to the floor in front of your fingers, not straight between them.' },
    { title: 'Elbows back', detail: 'Keep them pointing towards your feet, not flaring out.' },
  ],
  anchor: L.leftWrist,
});

const DIP_TOP = side({ spine: [6, 6], legs: [8, -62, -110], arms: reach(-0.02, 0.555) });
const dip = movementGuide({
  start: DIP_TOP,
  rest: { label: 'Arms straight, shoulders down', sec: 0.8 },
  phases: [
    { label: 'Lower until the elbows are at 90°', say: 'Lower', sec: 1.8, count: true, to: side({ spine: [26, 26], head: 18, legs: [12, -95, -120], arms: reach(0, 0.36) }) },
    { label: 'Push up', say: 'Push', sec: 1, to: DIP_TOP },
  ],
  points: [
    { title: 'Stop at 90°', detail: 'Upper arms level with the floor is deep enough; going lower strains the shoulders.' },
    { title: 'Elbows back', detail: 'Keep them close to the body, not flaring out.' },
    { title: 'Lean changes the work', detail: 'Lean forward for more chest, stay upright for more triceps.' },
  ],
  anchor: L.leftWrist,
  place: 'hang',
  props: (_now, start) => PROPS.box(start[L.leftWrist].x - 0.35, start[L.leftWrist].x + 0.35, start[L.leftWrist].y - 0.03),
});

const BACK_BENT = side({ spine: [-90, -90], legs: [155, 22, 90], arms: [90, 90] });
const gluteBridge = movementGuide({
  start: BACK_BENT,
  rest: { label: 'On your back, knees bent, feet flat', sec: 0.8 },
  phases: [
    { label: 'Push through the heels, hips up', say: 'Up', sec: 1, to: side({ spine: [-117, -117], head: -90, legs: [117, 0, 90], arms: [90, 90] }) },
    { label: 'Squeeze the glutes', say: 'Squeeze', sec: 0.8 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 1.8, count: true, to: BACK_BENT },
  ],
  points: [
    { title: 'Heels do the work', detail: 'Feet flat, shins upright at the top; you should be able to lift your toes.' },
    { title: 'Straight line, no arch', detail: 'Stop when shoulders, hips and knees line up; ribs stay down.' },
    { title: 'Squeeze at the top', detail: 'Hold for a second before lowering with control.' },
  ],
  anchor: L.leftShoulder,
});

const MACHINE = side({ spine: [-10, -10], head: 0, legs: [88, -4, 90], arms: reach(0.1, 0.42) });
const legExtension = movementGuide({
  start: MACHINE,
  rest: { label: 'Sit back, pad just above the feet', sec: 0.8 },
  phases: [
    { label: 'Straighten the knees', say: 'Extend', sec: 1, to: side({ spine: [-10, -10], head: 0, legs: [88, 88, 168], arms: reach(0.1, 0.42) }) },
    { label: 'Squeeze', say: 'Squeeze', sec: 0.6 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 2, count: true, to: MACHINE },
  ],
  points: [
    { title: 'Knees at the pivot', detail: 'Set the seat so your knees line up with the machine’s hinge.' },
    { title: 'Hips stay down', detail: 'Hold the handles and keep your back against the pad.' },
    { title: 'Control the way down', detail: 'Take 2 seconds and don’t let the weights bang.' },
  ],
  anchor: L.leftHip,
  place: 'hang',
  props: (now, start): Prop[] => {
    const hip = start[L.leftHip];
    const seat = hip.y - 0.07;
    return [
      ...PROPS.box(hip.x - 0.12, hip.x + 0.34, seat),
      { kind: 'line', a: { x: hip.x - 0.1, y: seat, z: 0 }, b: { x: hip.x - 0.22, y: seat + 0.62, z: 0 }, width: 0.05 },
      { kind: 'circle', c: { ...now[L.leftAnkle], x: now[L.leftAnkle].x }, r: 0.06 },
    ];
  },
});

/** Leaning on the wall with the feet already forward, so the back slides straight down. */
const WALL_TOP = side({ spine: [0, 0], legs: stand(0.43, 0.73), arms: reach(0.12, 0.5) });
const wallSit = held({
  from: WALL_TOP,
  start: 'Back on the wall, feet forward',
  to: side({ spine: [0, 0], legs: [90, 0, 90], arms: reach(0.28, 0.42) }),
  enter: 'Slide down until the thighs are level',
  say: 'Slide down',
  exit: 'Push back up',
  points: [
    { title: 'Knees at 90°', detail: 'Thighs level with the floor, knees over the ankles.' },
    { title: 'Back flat on the wall', detail: 'Head, shoulders and lower back stay in contact.' },
    { title: 'Hands off the legs', detail: 'Rest them lightly; don’t push on the thighs. Keep breathing.' },
  ],
  anchor: L.leftAnkle,
  props: (_now, start) => {
    const x = start[L.leftHip].x - 0.09;
    return [{ kind: 'line', a: { x, y: 0, z: 0 }, b: { x, y: 1.6, z: 0 }, width: 0.05 }];
  },
});

const SIDE_PLANK: Pose = { roll: -90, pitch: 74, lArm: [0, 74], lElbow: 88, rArm: [0, 106] };
const sidePlank = held({
  from: { roll: -90, pitch: 53, lArm: [0, 53], lElbow: 88, rArm: [0, 8], lLeg: [0, -37], rLeg: [0, 37] },
  start: 'On your side, elbow under the shoulder',
  to: SIDE_PLANK,
  enter: 'Lift the hips, arm up',
  say: 'Lift the hips',
  exit: 'Lower the hips',
  points: [
    { title: 'Elbow under the shoulder', detail: 'Press the whole forearm into the floor and push away from it.' },
    { title: 'Straight from head to feet', detail: 'Lift the bottom hip; don’t let it sink as you tire.' },
    { title: 'Both sides', detail: 'Hold one side, then the other. Bend the bottom knee to make it easier.' },
  ],
  anchor: L.leftElbow,
});

const HANDS_HEAD = { lArm: [120, 25], rArm: [120, 25], lElbow: 146, rElbow: 146 } as Pose;
const CRUNCH_DOWN: Pose = { ...side({ spine: [-90, -90], legs: [155, 22, 90] }), ...HANDS_HEAD };
const crunch = movementGuide({
  start: CRUNCH_DOWN,
  rest: { label: 'On your back, knees bent, hands by the head', sec: 0.8 },
  phases: [
    { label: 'Breathe out, curl the shoulders up', say: 'Up', sec: 1, to: { ...side({ spine: [-90, -50], head: -42, legs: [155, 22, 90] }), ...HANDS_HEAD } },
    { label: 'Squeeze', say: 'Squeeze', sec: 0.4 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 1.6, count: true, to: CRUNCH_DOWN },
  ],
  points: [
    { title: 'Ribs towards the hips', detail: 'Only the shoulder blades leave the floor; the lower back stays down.' },
    { title: 'Don’t pull the neck', detail: 'Fingertips light, elbows wide, a fist of space under the chin.' },
    { title: 'Small and slow', detail: 'A short, controlled curl works better than a fast sit-up.' },
  ],
  anchor: L.leftHip,
});

const hollowHold = held({
  from: side({ spine: [-90, -90], legs: [90, 90, 115], arms: [268, 268] }),
  start: 'Lie long, arms overhead',
  to: side({ spine: [-90, -68], head: -52, legs: [104, 104, 100], arms: [248, 248] }),
  enter: 'Press the back down, lift arms and legs',
  say: 'Lift',
  exit: 'Lower down',
  points: [
    { title: 'Lower back glued down', detail: 'If a gap opens, raise the legs until it closes.' },
    { title: 'A shallow banana', detail: 'Shoulders and legs only just off the floor, arms by the ears.' },
    { title: 'Easier version', detail: 'Bend the knees or bring the arms down by your sides.' },
  ],
  anchor: L.leftHip,
});

/* Bear crawl on the spot: opposite hand and foot step together, knees just off the floor. */
const bear = (o: { lHand: number; rHand: number; lFoot: number; rFoot: number; up?: 'left' | 'right' }): Pose => {
  const hand = (x: number, lifted: boolean) => reach(x, lifted ? 0.47 : 0.545);
  const foot = (x: number, lifted: boolean) => stand(x, lifted ? 0.28 : 0.35, 15);
  // `up` names the hand in the air; the opposite foot moves with it.
  return side({
    spine: [83, 83],
    lArm: hand(o.lHand, o.up === 'left'),
    rArm: hand(o.rHand, o.up === 'right'),
    lLeg: foot(o.lFoot, o.up === 'right'),
    rLeg: foot(o.rFoot, o.up === 'left'),
  });
};
const BEAR_A = bear({ lHand: 0.1, rHand: -0.1, lFoot: -0.38, rFoot: -0.2 });
const BEAR_B = bear({ lHand: -0.1, rHand: 0.1, lFoot: -0.2, rFoot: -0.38 });
const bearCrawl = movementGuide({
  start: BEAR_A,
  rest: { label: 'Hands and toes, knees just off the floor', sec: 0.6 },
  phases: [
    { label: 'Step right hand and left foot', say: 'Step', sec: 0.35, to: bear({ lHand: 0, rHand: 0, lFoot: -0.29, rFoot: -0.29, up: 'right' }) },
    { label: 'Plant them', say: '', sec: 0.35, to: BEAR_B },
    { label: 'Step left hand and right foot', say: 'Step', sec: 0.35, to: bear({ lHand: 0, rHand: 0, lFoot: -0.29, rFoot: -0.29, up: 'left' }) },
    { label: 'Plant them', say: '', sec: 0.35, to: BEAR_A },
  ],
  points: [
    { title: 'Opposite hand and foot', detail: 'Right hand with left foot, then left hand with right foot.' },
    { title: 'Knees stay low', detail: 'Hover them a few centimetres off the floor.' },
    { title: 'Flat back', detail: 'Take small steps so the hips don’t sway or rise.' },
  ],
  anchor: L.leftHip,
});

const RUN = (up: 'l' | 'r'): Pose =>
  side({
    spine: [3, 3],
    lLeg: up === 'l' ? [92, 5, 80] : [-2, -4, 70],
    rLeg: up === 'r' ? [92, 5, 80] : [-2, -4, 70],
    lArm: up === 'r' ? [40, 135] : [-45, 50],
    rArm: up === 'l' ? [40, 135] : [-45, 50],
  });
const RUN_MID: Pose = { ...side({ spine: [3, 3], legs: [45, -40, 60], arms: [0, 92] }), air: 0.06 };
const highKnees = movementGuide({
  start: RUN('l'),
  rest: { label: 'Run on the spot, knees to hip height', sec: 0.12 },
  phases: [
    { label: 'Switch', say: '', sec: 0.14, to: RUN_MID },
    { label: 'Right knee up', say: '', sec: 0.16, to: RUN('r') },
    { label: 'Switch', say: '', sec: 0.14, to: RUN_MID },
    { label: 'Left knee up', say: '', sec: 0.16, to: RUN('l') },
  ],
  points: [
    { title: 'Knees to hip height', detail: 'Lift from the hip and keep the chest tall; don’t lean back.' },
    { title: 'Light feet', detail: 'Land on the balls of the feet, quick and quiet.' },
    { title: 'Drive the arms', detail: 'Elbows at 90°, opposite arm to leg.' },
  ],
  anchor: L.leftHip,
});

const HALF_KNEEL = { lLeg: [88, 0, 90], rLeg: [0, -90, -90] } as const;
const hipFlexor = held({
  from: side({ spine: [0, 0], arms: reach(0.22, 0.44), lLeg: [...HALF_KNEEL.lLeg], rLeg: [...HALF_KNEEL.rLeg] }),
  start: 'Half kneeling, hands on the front thigh',
  to: side({ spine: [-2, -4], lArm: reach(0.22, 0.42), rArm: [180, 180], lLeg: stand(0.43, 0.395), rLeg: [-23, -90, -90] }),
  enter: 'Tuck the tailbone, shift forward',
  say: 'Tuck and shift',
  exit: 'Shift back',
  points: [
    { title: 'Tuck first', detail: 'Squeeze the glute of the back leg and tip the pelvis under before you move forward.' },
    { title: 'Small shift', detail: 'You only need a few centimetres; feel it in the front of the back hip.' },
    { title: 'Don’t arch the back', detail: 'Keep the ribs down as the arm reaches up. Then switch legs.' },
  ],
  anchor: L.leftAnkle,
});

const BIG_LUNGE = { rLeg: [-70, -70, 10], lLeg: stand(0.43, 0.44) } as { rLeg: [number, number, number]; lLeg: [number, number, number] };
const DEEP = side({ spine: [77, 77], arms: reach(0, 0.55), ...BIG_LUNGE });
/** Halfway through the step: hips up a little so the foot clears the floor. */
const STEP_THROUGH = side({ spine: [90, 90], arms: reach(0.03, 0.55), lLeg: [50, -95, -5], rLeg: [-57, -57, 20] });
const STEP_FOLD = side({ spine: [82, 82], arms: reach(0.02, 0.55), lLeg: [-50, -125, -110], rLeg: [-65, -65, 15] });
const step = (label: string, say: string, sec: number, to: Pose): MovePhase => ({ label, say, sec, to });
const worldsGreatest = movementGuide({
  start: PLANK,
  rest: { label: 'Start in a high plank', sec: 0.8 },
  phases: [
    step('Step the left foot to the hands', 'Step', 0.4, STEP_FOLD),
    step('Step the left foot to the hands', '', 0.5, STEP_THROUGH),
    step('Step the left foot to the hands', '', 0.6, DEEP),
    step('Left elbow towards the floor', 'Elbow down', 1.4, side({ spine: [88, 96], head: 96, lArm: [-5, 85], rArm: reach(0.03, 0.43), ...BIG_LUNGE })),
    step('Turn and reach to the ceiling', 'Reach up', 1.6, side({ spine: [77, 77], head: 70, lArm: [180, 180], rArm: reach(0, 0.55), ...BIG_LUNGE })),
    { label: 'Hold, look up at the hand', say: 'Hold', sec: 1 },
    step('Hand back down', 'Down', 1, DEEP),
    step('Step back to plank', 'Step back', 0.5, STEP_THROUGH),
    step('Step back to plank', '', 0.5, STEP_FOLD),
    step('Step back to plank', '', 0.4, PLANK),
  ],
  points: [
    { title: 'Long, low lunge', detail: 'Foot flat outside the hand, back leg straight and strong.' },
    { title: 'Turn from the upper back', detail: 'Open the chest towards the front leg and follow the hand with your eyes.' },
    { title: 'Switch sides', detail: 'Step the other foot forward next time.' },
  ],
  anchor: L.rightWrist,
});

/** Animated guides by library exercise id. */
export const BODYWEIGHT_GUIDES: Record<string, Guide> = {
  'push-up': pushUp,
  'pike-push-up': pikePushUp,
  dip,
  'glute-bridge': gluteBridge,
  'leg-extension': legExtension,
  'wall-sit': wallSit,
  'side-plank': sidePlank,
  crunch,
  'hollow-hold': hollowHold,
  'bear-crawl': bearCrawl,
  'high-knees': highKnees,
  'hip-flexor-stretch': hipFlexor,
  'worlds-greatest-stretch': worldsGreatest,
};

import type { Guide } from './guide';
import { L } from './landmarks';
import { movementGuide, type MovePhase, type Pose } from './movement';
import { reach, side } from './side';

/** Animated guides for the rest of the Pilates library (the Basics session is in pilatesGuides). */

const abduct = (p: Pose, d: number): Pose => ({ ...p, lLeg: [p.lLeg![0], d], rLeg: [p.rLeg![0], d] });

/* ---------- on the back ---------- */

const ROLL_START = side({ spine: [-90, -90], legs: [90, 90, 170], arms: [268, 268] });
const ROLL_HALF = side({ spine: [-42, 12], head: 40, legs: [90, 90, 170], arms: [92, 92] });
const rollUp = movementGuide({
  start: ROLL_START,
  rest: { label: 'Lie long, arms overhead', sec: 1.2 },
  phases: [
    { label: 'Arms to the ceiling, nod the chin', say: 'Breathe in', sec: 1.4, to: side({ spine: [-90, -72], head: -45, legs: [90, 90, 170], arms: [170, 170] }) },
    { label: 'Peel up bone by bone', say: 'Peel up', sec: 2.4, count: true, to: ROLL_HALF },
    { label: 'Reach over the legs', say: 'Reach', sec: 1.4, to: side({ spine: [25, 78], head: 100, legs: [90, 90, 170], arms: [78, 90] }) },
    { label: 'Roll back slowly', say: 'Roll back', sec: 2, count: true, to: ROLL_HALF },
    { label: 'Lower the head and arms last', say: 'All the way down', sec: 2, to: ROLL_START },
  ],
  points: [
    { title: 'One bone at a time', detail: 'Peel the spine off the mat and lay it back down in order, without jerking.' },
    { title: 'Legs stay down', detail: 'Press the backs of the legs into the mat. If they lift, bend the knees.' },
    { title: 'Scoop the belly', detail: 'Keep a C-curve as you reach; don’t flop forward from the hips.' },
  ],
  anchor: L.leftHip,
});

const CURL_LEGS_IN: Pose = { pitch: 90, flex: 38, neck: 22, lLeg: [100, 0], rLeg: [100, 0], lKnee: 100, rKnee: 100, lArm: [55, 0], rArm: [55, 0], lElbow: 25, rElbow: 25 };
const doubleLegStretch = movementGuide({
  start: CURL_LEGS_IN,
  rest: { label: 'Curl up, hug both knees', sec: 1 },
  phases: [
    { label: 'Breathe in: arms and legs reach long', say: 'Reach long', sec: 1.4, to: { ...CURL_LEGS_IN, lLeg: [42, 0], rLeg: [42, 0], lKnee: 0, rKnee: 0, lAnkle: 30, rAnkle: 30, lArm: [160, 0], rArm: [160, 0], lElbow: 0, rElbow: 0 } },
    { label: 'Hold', say: 'Hold', sec: 0.5 },
    { label: 'Breathe out: circle the arms, hug in', say: 'Circle and hug', sec: 1.6, to: CURL_LEGS_IN },
  ],
  points: [
    { title: 'Head and shoulders stay up', detail: 'Keep the same curl while the arms and legs move.' },
    { title: 'Arms by the ears', detail: 'Reach back only as far as you can without dropping the chest.' },
    { title: 'Back stays down', detail: 'Reach the legs higher if the lower back lifts off the mat.' },
  ],
  anchor: L.leftHip,
});

const SCISSORS: Pose = { pitch: 90, flex: 38, neck: 22, lLeg: [92, 0], rLeg: [18, 0], lAnkle: 35, rAnkle: 35, lArm: [92, 0], rArm: [92, 0] };
const SCISSORS_R: Pose = { ...SCISSORS, lLeg: [18, 0], rLeg: [92, 0] };
const pull = (p: Pose, top: 'lLeg' | 'rLeg', d: number): Pose => ({ ...p, [top]: [92 + d, 0], lArm: [92 + d, 0], rArm: [92 + d, 0] });
const scissors = movementGuide({
  start: SCISSORS,
  rest: { label: 'Curl up, one leg high, one leg low', sec: 0.8 },
  phases: [
    { label: 'Pull the leg in: pulse', say: 'Pulse, pulse', sec: 0.3, to: pull(SCISSORS, 'lLeg', 10) },
    { label: 'Pulse', say: '', sec: 0.3, to: SCISSORS },
    { label: 'Pulse', say: '', sec: 0.3, to: pull(SCISSORS, 'lLeg', 10) },
    { label: 'Switch legs', say: 'Switch', sec: 0.9, to: SCISSORS_R },
    { label: 'Pull the leg in: pulse', say: 'Pulse, pulse', sec: 0.3, to: pull(SCISSORS_R, 'rLeg', 10) },
    { label: 'Pulse', say: '', sec: 0.3, to: SCISSORS_R },
    { label: 'Pulse', say: '', sec: 0.3, to: pull(SCISSORS_R, 'rLeg', 10) },
    { label: 'Switch legs', say: 'Switch', sec: 0.9, to: SCISSORS },
  ],
  points: [
    { title: 'Both legs long', detail: 'Straighten the knees and reach through the toes; soften them if the hamstrings are tight.' },
    { title: 'Low leg hovers', detail: 'Keep it off the mat, but only as low as your back can stay down.' },
    { title: 'Hold the calf, not the knee', detail: 'Two light pulses towards you, then switch.' },
  ],
  anchor: L.leftHip,
});

/** Hands behind the head, relative to the upper body. */
const HANDS_HEAD = { lArm: [120, 25], rArm: [120, 25], lElbow: 146, rElbow: 146 } as Pose;
const CROSS_MID: Pose = { pitch: 90, flex: 40, neck: 10, ...HANDS_HEAD, lLeg: [92, 0], rLeg: [92, 0], lKnee: 92, rKnee: 92 };
const crissCross = movementGuide({
  start: CROSS_MID,
  rest: { label: 'Curl up, hands behind the head, knees in', sec: 0.8 },
  phases: [
    { label: 'Turn to the left knee, right leg long', say: 'Twist', sec: 1.1, to: { ...CROSS_MID, twist: -42, flex: 46, lLeg: [104, 0], lKnee: 105, rLeg: [30, 0], rKnee: 0, rAnkle: 30 } },
    { label: 'Through the centre', say: '', sec: 0.6, to: CROSS_MID },
    { label: 'Turn to the right knee, left leg long', say: 'Twist', sec: 1.1, to: { ...CROSS_MID, twist: 42, flex: 46, rLeg: [104, 0], rKnee: 105, lLeg: [30, 0], lKnee: 0, lAnkle: 30 } },
    { label: 'Back to centre', say: '', sec: 0.6, to: CROSS_MID },
  ],
  points: [
    { title: 'Turn the ribs', detail: 'Take the shoulder, not just the elbow, towards the opposite knee.' },
    { title: 'Elbows wide', detail: 'The hands only support the head; don’t pull on the neck.' },
    { title: 'Slow beats fast', detail: 'Pause on each side and keep the hips still.' },
  ],
  anchor: L.leftHip,
  tilt: 20,
});

const TEASER_START = side({ spine: [-90, -90], legs: [90, 90, 115], arms: [268, 268] });
const TEASER_UP = side({ spine: [-42, -34], head: -20, legs: [130, 130, 130], arms: [118, 118] });
const teaser = movementGuide({
  start: TEASER_START,
  rest: { label: 'Lie long, arms overhead', sec: 1 },
  phases: [
    { label: 'Roll up as the legs lift', say: 'Roll up', sec: 2.4, count: true, to: TEASER_UP },
    { label: 'Balance in a V, arms by the legs', say: 'Balance', sec: 1.6 },
    { label: 'Roll down with control', say: 'Roll down slowly', sec: 2.8, count: true, to: TEASER_START },
  ],
  points: [
    { title: 'Chest lifted', detail: 'Balance just behind the sit bones with a long upper back.' },
    { title: 'No momentum', detail: 'Roll through the spine instead of throwing the arms.' },
    { title: 'Easier version', detail: 'Bend the knees, or keep one foot on the floor.' },
  ],
  anchor: L.leftHip,
});

/* ---------- rolling ---------- */

const BALL: Pose = side({ spine: [-30, 22], head: 45, legs: [160, 28, 95], arms: reach(0.29, 0.24) });
/** Rolled back by `d` degrees; raised a little because the round of the back is what touches the mat. */
const back = (p: Pose, d: number): Pose => ({ ...p, pitch: p.pitch! + d, air: 0.07 });
const ROLL_POINTS_END = { title: 'Never onto the neck', detail: 'Stop at the shoulder blades; the head doesn’t touch the mat.' };
const rollingBall = movementGuide({
  start: BALL,
  rest: { label: 'Balance, knees hugged in, feet off the mat', sec: 1 },
  phases: [
    { label: 'Breathe in, roll back', say: 'Roll back', sec: 1.1, to: back(BALL, 78) },
    { label: 'Breathe out, roll up', say: 'Roll up', sec: 1.1, to: BALL },
    { label: 'Balance', say: 'Balance', sec: 0.9 },
  ],
  points: [
    { title: 'Keep the ball shape', detail: 'Chin tucked, back round, heels close; the shape never changes.' },
    ROLL_POINTS_END,
    { title: 'Stop in balance', detail: 'Use the belly to brake at the top, with the feet hovering.' },
  ],
  anchor: L.leftHip,
});

const ROCKER = abduct(side({ spine: [-36, -8], head: 5, legs: [148, 148, 160], arms: reach(0.52, -0.12) }), 18);
const openLegRocker = movementGuide({
  start: ROCKER,
  rest: { label: 'Balance in a V, hands on the calves', sec: 1.2 },
  phases: [
    { label: 'Breathe in, roll back', say: 'Roll back', sec: 1.3, to: back(ROCKER, 62) },
    { label: 'Breathe out, rock back up', say: 'Rock up', sec: 1.3, to: ROCKER },
    { label: 'Balance, chest lifted', say: 'Balance', sec: 1 },
  ],
  points: [
    { title: 'Keep the V', detail: 'Arms and legs stay straight and the gap between them never changes.' },
    ROLL_POINTS_END,
    { title: 'Start from the belly', detail: 'Tip the pelvis to roll; don’t throw the head back.' },
  ],
  anchor: L.leftHip,
  views: ['side', 'front'],
});

const SEAL_OPEN = abduct(side({ spine: [-30, 20], head: 40, legs: [152, 35, 100], arms: reach(0.36, 0.33) }), 30);
const SEAL_SHUT = abduct(SEAL_OPEN, 14);
const claps = (): MovePhase[] => [
  { label: 'Clap the feet three times', say: 'Clap, clap, clap', sec: 0.25, to: SEAL_SHUT },
  ...[0, 1].flatMap((): MovePhase[] => [
    { label: 'Clap the feet three times', say: '', sec: 0.25, to: SEAL_OPEN },
    { label: 'Clap the feet three times', say: '', sec: 0.25, to: SEAL_SHUT },
  ]),
];
const seal = movementGuide({
  start: SEAL_OPEN,
  rest: { label: 'Balance, hands inside the legs, holding the ankles', sec: 1 },
  phases: [
    ...claps(),
    { label: 'Breathe in, roll back', say: 'Roll back', sec: 1.1, to: back(SEAL_SHUT, 76) },
    { label: 'Breathe out, roll up', say: 'Roll up', sec: 1.1, to: SEAL_OPEN },
  ],
  points: [
    { title: 'Clap from the hips', detail: 'Open and close the legs, not just the feet. Three claps, like a seal.' },
    { title: 'Stay round', detail: 'Chin tucked and lower back curved the whole way.' },
    ROLL_POINTS_END,
  ],
  anchor: L.leftHip,
  views: ['side', 'front'],
});

/* ---------- seated twists, facing the camera ---------- */

const SAW: Pose = { yaw: -90, lLeg: [90, 32], rLeg: [90, 32], lAnkle: -10, rAnkle: -10, lArm: [0, 90], rArm: [0, 90] };
const saw = movementGuide({
  start: SAW,
  rest: { label: 'Sit tall, legs wide, arms out', sec: 1 },
  phases: [
    { label: 'Twist to the left', say: 'Twist', sec: 1, to: { ...SAW, twist: -50 } },
    { label: 'Reach past the little toe', say: 'And saw', sec: 1.5, to: { ...SAW, twist: -50, lowFlex: 18, flex: 42, neck: 15, rArm: [112, 0], lArm: [-35, 25] } },
    { label: 'Come up, back to centre', say: 'Centre', sec: 1.5, to: SAW },
    { label: 'Twist to the right', say: 'Twist', sec: 1, to: { ...SAW, twist: 50 } },
    { label: 'Reach past the little toe', say: 'And saw', sec: 1.5, to: { ...SAW, twist: 50, lowFlex: 18, flex: 42, neck: 15, lArm: [112, 0], rArm: [-35, 25] } },
    { label: 'Come up, back to centre', say: 'Centre', sec: 1.5, to: SAW },
  ],
  points: [
    { title: 'Twist, then reach', detail: 'Turn from the waist first, then round over the leg.' },
    { title: 'Both hips stay down', detail: 'The opposite sit bone is heavy as you reach across.' },
    { title: 'Breathe out to reach', detail: 'Squeeze the air out as you saw a little further each time.' },
  ],
  anchor: L.leftHip,
  tilt: 30,
});

const SPINE_TWIST: Pose = { ...SAW, lLeg: [90, 0], rLeg: [90, 0] };
const twistSide = (dir: 1 | -1, name: string): MovePhase[] => [
  { label: `Breathe out, twist ${name}`, say: 'Twist', sec: 0.9, to: { ...SPINE_TWIST, twist: 42 * dir } },
  { label: 'Pulse a little further', say: 'And further', sec: 0.6, to: { ...SPINE_TWIST, twist: 54 * dir } },
  { label: 'Breathe in, centre', say: 'Centre', sec: 1.2, to: SPINE_TWIST },
];
const spineTwist = movementGuide({
  start: SPINE_TWIST,
  rest: { label: 'Sit tall, legs together, arms out', sec: 1 },
  phases: [...twistSide(-1, 'left'), ...twistSide(1, 'right')],
  points: [
    { title: 'Grow as you turn', detail: 'Imagine the top of the head being pulled up while you twist.' },
    { title: 'Arms go with the ribs', detail: 'They stay in one line; don’t swing them past the shoulders.' },
    { title: 'Heels level', detail: 'If one foot slides ahead, the hips are turning too.' },
  ],
  anchor: L.leftHip,
  tilt: 30,
});

/* ---------- face down ---------- */

const PRONE = side({ spine: [90, 90], legs: [-90, -90, -90], arms: [-115, 64] });
const swan = movementGuide({
  start: PRONE,
  rest: { label: 'Face down, hands under the shoulders', sec: 1 },
  phases: [
    { label: 'Breathe in, lengthen and lift', say: 'Lift', sec: 2, count: true, to: side({ spine: [42, 2], head: -5, legs: [-90, -90, -90], arms: reach(0.1, 0.43) }) },
    { label: 'Hold, shoulders down', say: 'Hold', sec: 1 },
    { label: 'Breathe out, lower with control', say: 'Lower slowly', sec: 2.2, count: true, to: PRONE },
  ],
  points: [
    { title: 'Long before high', detail: 'Reach the head forward first, then up; the bend spreads along the whole back.' },
    { title: 'Back, not arms', detail: 'You should be able to lift the hands for a moment at the top.' },
    { title: 'Belly lifted', detail: 'Draw the navel in to protect the lower back.' },
  ],
  anchor: L.leftHip,
});

const FOREARMS: Pose = side({ spine: [70, 30], head: 25, legs: [-90, -90, -90], arms: [0, 90] });
const KICK = (leg: 'l' | 'r', shin: number): Pose => ({ ...FOREARMS, [`${leg}Knee`]: shin });
const kickSide = (leg: 'l' | 'r', name: string): MovePhase[] => [
  { label: `Kick the ${name} heel in`, say: 'Kick, kick', sec: 0.6, to: KICK(leg, 105) },
  { label: 'Pulse', say: '', sec: 0.25, to: KICK(leg, 85) },
  { label: 'Pulse', say: '', sec: 0.25, to: KICK(leg, 110) },
  { label: 'Lower as you switch', say: 'Switch', sec: 0.8, to: FOREARMS },
];
const singleLegKick = movementGuide({
  start: FOREARMS,
  rest: { label: 'Prop on the forearms, belly lifted', sec: 0.8 },
  phases: [...kickSide('l', 'left'), ...kickSide('r', 'right')],
  points: [
    { title: 'Push the floor away', detail: 'Press through the forearms so the chest doesn’t sink between the shoulders.' },
    { title: 'Hips stay down', detail: 'Press the front of the hips into the mat as the heel kicks in.' },
    { title: 'Double pulse', detail: 'Two quick beats towards the glute, then a long, slow stretch down.' },
  ],
  anchor: L.leftHip,
});

/** One arm and the opposite leg a little higher than the others. */
const swim = (high: 'l' | 'r' | null): Pose =>
  side({
    spine: [82, 68],
    head: 66,
    lArm: high === 'l' ? [114, 114] : [98, 98],
    rArm: high === 'r' ? [114, 114] : [98, 98],
    lLeg: high === 'r' ? [-110, -110, -110] : [-97, -97, -97],
    rLeg: high === 'l' ? [-110, -110, -110] : [-97, -97, -97],
  });
const flutter = (label: string, say: string): MovePhase[] =>
  Array.from({ length: 5 }, (_, i) => ({ label, say: i ? '' : say, sec: 0.4, to: swim(i % 2 ? 'r' : 'l') }));
const SWIM_START = side({ spine: [90, 90], legs: [-90, -90, -90], arms: [90, 90] });
const swimming = movementGuide({
  start: SWIM_START,
  rest: { label: 'Face down, arms and legs long', sec: 0.8 },
  phases: [
    { label: 'Lift arms, chest and legs', say: 'Lift', sec: 1, to: swim(null) },
    ...flutter('Flutter: breathe in for 5', 'Breathe in'),
    ...flutter('Flutter: breathe out for 5', 'Breathe out'),
    { label: 'Lower down', say: 'And rest', sec: 1, to: SWIM_START },
  ],
  points: [
    { title: 'Opposite arm and leg', detail: 'Right arm with left leg, then switch, in small, quick beats.' },
    { title: 'Long, not high', detail: 'Reach the fingers and toes away from each other.' },
    { title: 'Body stays still', detail: 'Only the arms and legs move; don’t rock from side to side.' },
  ],
  anchor: L.leftHip,
});

/* ---------- side and plank ---------- */

const SIDE_LONG: Pose = { roll: -90, pitch: 90, lLeg: [14, 0], rLeg: [14, 0], lAnkle: 20, rAnkle: 20, lArm: [175, 0], lElbow: 30, rArm: [55, 0], rElbow: 50 };
const sideKick = movementGuide({
  start: SIDE_LONG,
  rest: { label: 'On your side, legs slightly in front', sec: 1 },
  phases: [
    { label: 'Lift the top leg', say: 'Lift', sec: 1, to: { ...SIDE_LONG, rLeg: [14, 38] } },
    { label: 'Hold', say: 'Hold', sec: 0.5 },
    { label: 'Lower slowly', say: 'Lower slowly', sec: 1.8, count: true, to: SIDE_LONG },
  ],
  points: [
    { title: 'Hips stacked', detail: 'One on top of the other; lift only as high as they stay still.' },
    { title: 'Long waist', detail: 'Keep a little space between the lower waist and the mat.' },
    { title: 'Both sides', detail: 'Do all the reps on one side, then turn over.' },
  ],
  anchor: L.leftHip,
});

const PLANK = side({ spine: [73, 73], legs: [-73, -73, 10] });
const lift = (leg: 'lLeg' | 'rLeg'): Pose => side({ spine: [73, 73], legs: [-73, -73, 10], [leg]: [-94, -94, -80] });
const legPull = movementGuide({
  start: PLANK,
  rest: { label: 'High plank, shoulders over the wrists', sec: 0.8 },
  phases: [
    { label: 'Lift the left leg', say: 'Lift', sec: 1, to: lift('lLeg') },
    { label: 'Lower', say: 'Lower', sec: 1, to: PLANK },
    { label: 'Lift the right leg', say: 'Lift', sec: 1, to: lift('rLeg') },
    { label: 'Lower', say: 'Lower', sec: 1, to: PLANK },
  ],
  points: [
    { title: 'Lift from the hip', detail: 'Knee straight, toes pointed; a small lift is enough.' },
    { title: 'Hips level', detail: 'Don’t let them tip or sag as the foot leaves the floor.' },
    { title: 'Push the floor away', detail: 'Keep the upper back broad and the shoulders over the wrists.' },
  ],
  anchor: L.leftWrist,
});

/** Animated guides by library exercise id. */
export const PILATES_MAT_GUIDES: Record<string, Guide> = {
  'roll-up': rollUp,
  'rolling-like-a-ball': rollingBall,
  'double-leg-stretch': doubleLegStretch,
  'pilates-scissors': scissors,
  'criss-cross': crissCross,
  'open-leg-rocker': openLegRocker,
  'pilates-saw': saw,
  'pilates-swan': swan,
  'single-leg-kick': singleLegKick,
  'pilates-swimming': swimming,
  'side-kick': sideKick,
  'pilates-teaser': teaser,
  'leg-pull-front': legPull,
  'pilates-seal': seal,
  'spine-twist': spineTwist,
};

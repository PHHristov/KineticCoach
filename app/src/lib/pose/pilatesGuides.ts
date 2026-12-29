import type { Guide } from './guide';
import { L } from './landmarks';
import { movementGuide, type Pose } from './movement';
import { PILATES_MAT_GUIDES } from './pilatesMatGuides';

/**
 * Animated guides for the Pilates Basics session. Each is a few key poses; the figure moves
 * smoothly between them. Lying poses use pitch 90 (on the back, head to the left of the screen).
 */

const ON_BACK: Pose = { pitch: 90 };
const KNEES_BENT: Pose = { ...ON_BACK, lLeg: [50, 0], rLeg: [50, 0], lKnee: 105, rKnee: 105 };
const TABLETOP: Pose = { ...ON_BACK, lLeg: [90, 0], rLeg: [90, 0], lKnee: 90, rKnee: 90 };
const CURLED: Pose = { flex: 38, neck: 22 };

const pelvicCurl = movementGuide({
  start: KNEES_BENT,
  rest: { label: 'On your back, knees bent, feet hip-width apart', sec: 1.2 },
  phases: [
    { label: 'Breathe out, tilt the pelvis', say: 'Breathe out, tilt', sec: 1, to: { ...KNEES_BENT, pitch: 96, lLeg: [44, 0], rLeg: [44, 0] } },
    { label: 'Peel the spine up', say: 'Peel up', sec: 2.2, count: true, to: { pitch: 122, neck: 30, lLeg: [0, 0], rLeg: [0, 0], lKnee: 82, rKnee: 82 } },
    { label: 'Hold the bridge, breathe in', say: 'Breathe in', sec: 1.2 },
    { label: 'Roll down bone by bone', say: 'Roll down slowly', sec: 3, count: true, to: KNEES_BENT },
  ],
  points: [
    { title: 'Peel, don’t lift', detail: 'Tilt the pelvis first, then lift one vertebra at a time until shoulders, hips and knees form a line.' },
    { title: 'Weight on the shoulders, not the neck', detail: 'Keep the back of the neck long and relaxed on the mat.' },
    { title: 'Roll down slowly', detail: 'Lower from the top of the spine to the tailbone, taking about 3 seconds.' },
  ],
  anchor: L.leftAnkle,
});

const toeTaps = movementGuide({
  start: TABLETOP,
  rest: { label: 'Legs in tabletop, lower back gently on the mat', sec: 1 },
  phases: [
    { label: 'Lower the right foot, tap', say: 'Tap', sec: 1.3, to: { ...TABLETOP, rLeg: [46, 0] } },
    { label: 'Back to tabletop', say: 'Back', sec: 1.1, to: TABLETOP },
    { label: 'Lower the left foot, tap', say: 'Tap', sec: 1.3, to: { ...TABLETOP, lLeg: [46, 0] } },
    { label: 'Back to tabletop', say: 'Back', sec: 1.1, to: TABLETOP },
  ],
  points: [
    { title: 'Keep the knee angle', detail: 'The knee stays bent at 90°; the movement comes from the hip.' },
    { title: 'Back stays down', detail: 'Lower only as far as you can without the lower back arching off the mat.' },
    { title: 'Breathe', detail: 'Breathe out as the foot lowers, breathe in as it comes back.' },
  ],
  anchor: L.leftHip,
});

const HUNDRED_UP: Pose = { ...TABLETOP, ...CURLED, lArm: [22, 0], rArm: [22, 0] };
const hundred = movementGuide({
  start: TABLETOP,
  rest: { label: 'On your back, legs in tabletop', sec: 1 },
  phases: [
    { label: 'Curl up, arms long', say: 'Curl up', sec: 1.4, to: HUNDRED_UP },
    { label: 'Pump: breathe in for 5', say: 'Breathe in', sec: 2.5, count: true, pump: { deg: 9, perSec: 2 } },
    { label: 'Pump: breathe out for 5', say: 'Breathe out', sec: 2.5, count: true, pump: { deg: 9, perSec: 2 } },
    { label: 'Lower down', say: 'And rest', sec: 1.4, to: TABLETOP },
  ],
  points: [
    { title: 'Curl from the chest', detail: 'Lift head and shoulders until the bottom of the shoulder blades just leave the mat. Look towards your knees.' },
    { title: 'Small, quick pumps', detail: 'Straight arms beat up and down a few centimetres, just above the hips.' },
    { title: 'Ten breaths', detail: 'In for 5 pumps, out for 5. Ten full breaths makes the hundred.' },
    { title: 'Make it harder', detail: 'Straighten the legs to about 45° once you can keep the lower back down.' },
  ],
  anchor: L.leftHip,
});

const HUG: Pose = { ...ON_BACK, ...CURLED, lLeg: [100, 0], rLeg: [100, 0], lKnee: 100, rKnee: 100, lArm: [55, 0], rArm: [55, 0], lElbow: 25, rElbow: 25 };
const RIGHT_LONG: Pose = { ...HUG, rLeg: [40, 0], rKnee: 0, rAnkle: 25 };
const LEFT_LONG: Pose = { ...HUG, lLeg: [40, 0], lKnee: 0, lAnkle: 25 };
const singleLegStretch = movementGuide({
  start: HUG,
  rest: { label: 'Curl up, hug both knees', sec: 1 },
  phases: [
    { label: 'Right leg reaches long', say: 'Reach', sec: 1.1, to: RIGHT_LONG },
    { label: 'Switch', say: 'Switch', sec: 1.1, to: LEFT_LONG },
    { label: 'Switch', say: 'Switch', sec: 1.1, to: RIGHT_LONG },
    { label: 'Switch', say: 'Switch', sec: 1.1, to: LEFT_LONG },
    { label: 'Hug both knees', say: 'Hug in', sec: 1.1, to: HUG },
  ],
  points: [
    { title: 'Stay curled up', detail: 'Head and shoulders stay lifted the whole time; the gaze is on your knees.' },
    { title: 'Reach long and low', detail: 'The straight leg reaches away at about 45°, lower if your back stays down.' },
    { title: 'One rep is both sides', detail: 'Breathe out on each switch and keep the pelvis still.' },
  ],
  anchor: L.leftHip,
});

const CIRCLE_BASE: Pose = { ...ON_BACK, rLeg: [90, 0], lArm: [0, 15], rArm: [0, 15] };
const singleLegCircles = movementGuide({
  start: CIRCLE_BASE,
  rest: { label: 'One leg to the ceiling, the other long on the mat', sec: 1 },
  phases: [
    { label: 'Across the body', say: 'Across', sec: 0.9, to: { ...CIRCLE_BASE, rLeg: [80, -14] } },
    { label: 'Down', say: 'Down', sec: 0.9, to: { ...CIRCLE_BASE, rLeg: [62, 0] } },
    { label: 'Around', say: 'Around', sec: 0.9, to: { ...CIRCLE_BASE, rLeg: [80, 14] } },
    { label: 'Back to the ceiling', say: 'Up', sec: 0.9, to: CIRCLE_BASE },
  ],
  points: [
    { title: 'Hips stay still', detail: 'Keep both hips heavy on the mat. Make the circles only as big as you can without rocking.' },
    { title: 'Both directions', detail: 'Do half the circles one way and half the other, then switch legs.' },
    { title: 'Long legs', detail: 'Reach the bottom leg away along the mat; soften the top knee if the hamstrings are tight.' },
  ],
  anchor: L.leftHip,
  views: ['side', 'front'],
});

const ALL_FOURS: Pose = { pitch: -90, lLeg: [90, 0], rLeg: [90, 0], lKnee: 90, rKnee: 90, lArm: [90, 0], rArm: [90, 0], neck: 0 };
const birdDog = movementGuide({
  start: ALL_FOURS,
  rest: { label: 'Hands under shoulders, knees under hips', sec: 1 },
  phases: [
    { label: 'Reach the right arm and left leg', say: 'Reach', sec: 1.5, to: { ...ALL_FOURS, rArm: [180, 0], lLeg: [0, 0], lKnee: 0 } },
    { label: 'Hold, hips level', say: 'Hold', sec: 1 },
    { label: 'Return', say: 'And back', sec: 1.2, to: ALL_FOURS },
    { label: 'Reach the left arm and right leg', say: 'Reach', sec: 1.5, to: { ...ALL_FOURS, lArm: [180, 0], rLeg: [0, 0], rKnee: 0 } },
    { label: 'Hold, hips level', say: 'Hold', sec: 1 },
    { label: 'Return', say: 'And back', sec: 1.2, to: ALL_FOURS },
  ],
  points: [
    { title: 'Long, not high', detail: 'Reach the arm and leg away from each other, level with your back, not above it.' },
    { title: 'Hips stay square', detail: 'Don’t let the hip of the lifted leg roll up. Imagine a glass of water on your lower back.' },
    { title: 'Slow and steady', detail: 'Pause in the reach, then return with control.' },
  ],
  anchor: L.leftKnee,
});

const SIDE_LYING: Pose = { roll: -90, pitch: 90, lLeg: [45, 0], rLeg: [45, 0], lKnee: 95, rKnee: 95, lArm: [175, 0], lElbow: 30, rArm: [70, 0], rElbow: 60 };
const clam = movementGuide({
  start: SIDE_LYING,
  rest: { label: 'On your side, knees bent, feet together', sec: 1 },
  phases: [
    { label: 'Open the top knee', say: 'Open', sec: 1.2, to: { ...SIDE_LYING, rOpen: 50 } },
    { label: 'Hold', say: 'Hold', sec: 0.6 },
    { label: 'Close slowly', say: 'Close slowly', sec: 2, count: true, to: SIDE_LYING },
  ],
  points: [
    { title: 'Feet stay together', detail: 'Only the top knee moves, like a clam shell opening.' },
    { title: 'Don’t roll back', detail: 'Stack the hips on top of each other and keep them still as the knee opens.' },
    { title: 'Both sides', detail: 'Do all the reps on one side, then turn over.' },
  ],
  anchor: L.leftHip,
  tilt: 50,
});

const SEATED: Pose = { lLeg: [90, 12], rLeg: [90, 12], lAnkle: -10, rAnkle: -10, lArm: [90, 0], rArm: [90, 0] };
const spineStretch = movementGuide({
  start: SEATED,
  rest: { label: 'Sit tall, legs apart, arms forward', sec: 1.2 },
  phases: [
    { label: 'Breathe out, round forward', say: 'Round forward', sec: 2.5, count: true, to: { ...SEATED, lowFlex: 15, flex: 45, neck: 30, lArm: [140, 0], rArm: [140, 0] } },
    { label: 'Reach between your legs', say: 'Reach', sec: 1 },
    { label: 'Stack back up', say: 'Stack up', sec: 2.8, count: true, to: SEATED },
  ],
  points: [
    { title: 'Round, don’t fold', detail: 'Bend one vertebra at a time, head first, as if rolling over a ball.' },
    { title: 'Stay on your sit bones', detail: 'Keep the hips still and sitting tall; only the spine moves.' },
    { title: 'Tight hamstrings?', detail: 'Sit on a folded towel or bend the knees slightly.' },
  ],
  anchor: L.leftHip,
});

const MERMAID: Pose = { yaw: -90, lLeg: [90, 45], rLeg: [90, 45], lKnee: 130, rKnee: 130, lTurn: 90, rTurn: 90, lArm: [0, 25], rArm: [0, 25] };
const mermaid = movementGuide({
  start: MERMAID,
  rest: { label: 'Sit tall with your legs folded', sec: 1 },
  phases: [
    { label: 'Reach up and over to the left', say: 'Reach over', sec: 2.2, to: { ...MERMAID, side: 32, rArm: [0, 165], lArm: [0, 30], lElbow: 75 } },
    { label: 'Breathe into the ribs', say: 'Breathe', sec: 2, count: true },
    { label: 'Back to centre', say: 'Centre', sec: 1.4, to: MERMAID },
    { label: 'Reach up and over to the right', say: 'Other side', sec: 2.2, to: { ...MERMAID, side: -32, lArm: [0, 165], rArm: [0, 30], rElbow: 75 } },
    { label: 'Breathe into the ribs', say: 'Breathe', sec: 2, count: true },
    { label: 'Back to centre', say: 'Centre', sec: 1.4, to: MERMAID },
  ],
  points: [
    { title: 'Lengthen first', detail: 'Grow tall through the top of your head, then reach up and over.' },
    { title: 'A long side bend', detail: 'Bend sideways without twisting or leaning forward; the chest faces ahead.' },
    { title: 'Breathe into the stretch', detail: 'Feel the ribs open on the long side with each breath in.' },
  ],
  anchor: L.leftHip,
});

/** Animated guides by library exercise id. */
export const MOVEMENT_GUIDES: Record<string, Guide> = {
  'pelvic-curl': pelvicCurl,
  'toe-taps': toeTaps,
  'pilates-hundred': hundred,
  'single-leg-stretch': singleLegStretch,
  'single-leg-circle': singleLegCircles,
  'bird-dog': birdDog,
  clam,
  'spine-stretch-forward': spineStretch,
  mermaid,
  ...PILATES_MAT_GUIDES,
};

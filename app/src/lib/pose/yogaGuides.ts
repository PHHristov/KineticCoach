import type { Guide } from './guide';
import { L } from './landmarks';
import { movementGuide, type MovePhase, type Pose } from './movement';
import { held, side, type Side } from './side';

/** Animated guides for the yoga poses: ease in, hold for a few breaths, ease out. */

/* ---------- key poses ---------- */

const STAND = side({ spine: [0, 0] });
const ARMS_UP = side({ spine: [0, 0], arms: [178, 178] });
const FOLD = side({ spine: [120, 150], head: 165, arms: [-20, -20] });
const HALF_LIFT = side({ spine: [90, 90], head: 80, arms: [-38, -38] });
const PLANK = side({ spine: [71, 71], legs: [-71, -71, 10], arms: [0, 0] });
const DOG = side({ spine: [132, 132], head: 140, arms: [48, 48], legs: [-35, -35, 90] });
const PRONE = side({ spine: [90, 90], legs: [-90, -90, -90], arms: [-120, 50] });
const COBRA = side({ spine: [65, 35], head: 20, legs: [-90, -90, -90], arms: [-57, 58] });
const KNEES = side({ spine: [74, 74], head: 74, legs: [0, -90, -90], arms: [0, 0] });
const CHILD = side({ spine: [80, 105], head: 120, legs: [77, -90, -90], arms: [82, 82] });
/** Long stance, both legs straight, and the same with the front knee bent. */
const LONG_STANCE = { lLeg: [38, 38, 90], rLeg: [-38, -38, 90] } as Partial<Side>;
const LUNGE = { lLeg: [73, 0, 90], rLeg: [-50, -50, 90] } as Partial<Side>;
const SQUAT = side({ spine: [20, 15], legs: [110, -30, 90], arms: [30, 130] });
const SIT = side({ spine: [0, 0], legs: [90, 90, 170], arms: [35, 60] });
const BACK_BENT = side({ spine: [-90, -90], legs: [155, 22, 90], arms: [90, 90] });
const KNEEL = side({ spine: [0, 0], legs: [0, -90, -90] });
/** Cross-legged, facing the camera. */
const CROSS_LEGGED: Pose = { yaw: -90, lLeg: [90, 45], rLeg: [90, 45], lKnee: 130, rKnee: 130, lTurn: -90, rTurn: -90, lArm: [35, 12], rArm: [35, 12], lElbow: 30, rElbow: 30 };

/* ---------- guides ---------- */

const mountain = movementGuide({
  start: { yaw: -90 },
  rest: { label: 'Stand tall, feet hip-width apart', sec: 1.5 },
  phases: [
    { label: 'Breathe in, sweep the arms up', say: 'Breathe in', sec: 3, to: { yaw: -90, lArm: [0, 172], rArm: [0, 172] } },
    { label: 'Grow tall', say: 'Grow tall', sec: 1 },
    { label: 'Breathe out, lower the arms', say: 'Breathe out', sec: 3.5, to: { yaw: -90 } },
  ],
  points: [
    { title: 'Even feet', detail: 'Spread the weight between the heels, big toes and little toes.' },
    { title: 'Stack up', detail: 'Hips over ankles, shoulders over hips, the top of the head reaching up.' },
    { title: 'Soft ribs and shoulders', detail: 'Don’t arch the back as the arms rise; keep the shoulders away from the ears.' },
  ],
  anchor: L.leftAnkle,
});

const forwardFold = held({
  from: STAND,
  start: 'Stand tall',
  to: FOLD,
  enter: 'Hinge at the hips and fold',
  say: 'Fold forward',
  exit: 'Rise slowly',
  points: [
    { title: 'Fold from the hips', detail: 'Tip the pelvis forward first; the back follows.' },
    { title: 'Bend the knees freely', detail: 'Soft knees take the strain off the hamstrings and lower back.' },
    { title: 'Let the head hang', detail: 'Relax the neck and let gravity do the work.' },
  ],
  anchor: L.leftAnkle,
});

const halfLift = held({
  from: FOLD,
  start: 'Start in a forward fold',
  to: HALF_LIFT,
  enter: 'Lift the chest, back long',
  say: 'Lift halfway',
  exit: 'Fold back down',
  points: [
    { title: 'Flat back', detail: 'Reach the chest forward and the hips back until the spine is one long line.' },
    { title: 'Hands on the shins', detail: 'Press lightly into the shins or thighs, not the knees.' },
    { title: 'Long neck', detail: 'Look at the floor a little ahead of your feet.' },
  ],
  anchor: L.leftAnkle,
});

const downwardDog = held({
  from: KNEES,
  start: 'Start on hands and knees',
  to: DOG,
  enter: 'Lift the hips up and back',
  say: 'Hips up and back',
  exit: 'Lower the knees',
  points: [
    { title: 'Long back first', detail: 'Hands to hips make one straight line. Bend the knees if the back rounds.' },
    { title: 'Press the floor away', detail: 'Spread the fingers and push through the whole hand to unload the wrists.' },
    { title: 'Heels can float', detail: 'Reach them towards the floor; they don’t have to touch.' },
  ],
  anchor: L.leftWrist,
});

const cobra = held({
  from: PRONE,
  start: 'Face down, hands under the shoulders',
  to: COBRA,
  enter: 'Lift the chest',
  say: 'Lift the chest',
  exit: 'Lower slowly',
  points: [
    { title: 'Lift with the back', detail: 'Use the back muscles; the hands only help. Elbows stay bent and close.' },
    { title: 'Hips stay down', detail: 'Press the tops of the feet and the hips into the mat.' },
    { title: 'Shoulders down', detail: 'Draw the shoulders away from the ears and keep the neck long.' },
  ],
  anchor: L.leftHip,
});

const childsPose = held({
  from: KNEES,
  start: 'Start on hands and knees',
  to: CHILD,
  enter: 'Sit back on the heels',
  say: 'Sit back',
  exit: 'Come back up',
  points: [
    { title: 'Hips to heels', detail: 'Sit back first, then let the forehead rest on the mat or a cushion.' },
    { title: 'Breathe into the back', detail: 'Feel the ribs widen with each breath in.' },
    { title: 'Make room', detail: 'Take the knees wider if the belly or hips feel squashed.' },
  ],
  anchor: L.leftKnee,
});

const catCow = movementGuide({
  start: KNEES,
  rest: { label: 'Hands under shoulders, knees under hips', sec: 1 },
  phases: [
    { label: 'Breathe in: belly dips, chest lifts', say: 'Breathe in', sec: 2.5, to: side({ spine: [100, 45], head: 20, legs: [0, -90, -90] }) },
    { label: 'Breathe out: round the back up', say: 'Breathe out', sec: 3, to: side({ spine: [40, 103], head: 145, legs: [0, -90, -90] }) },
    { label: 'Back to a flat back', say: '', sec: 1.2, to: KNEES },
  ],
  points: [
    { title: 'Move with the breath', detail: 'One movement per breath: in to open the chest, out to round.' },
    { title: 'Start at the tailbone', detail: 'Let the curve travel up the spine, with the head moving last.' },
    { title: 'Arms stay straight', detail: 'Push the floor away as you round.' },
  ],
  anchor: L.leftKnee,
});

const lowLunge = held({
  from: side({ spine: [15, 10], arms: [25, 25], lLeg: [88, 0, 90], rLeg: [0, -90, -90] }),
  start: 'One foot forward, back knee down',
  to: side({ spine: [3, -8], head: -10, arms: [176, 176], lLeg: [94, 0, 90], rLeg: [-25, -90, -90] }),
  enter: 'Sink the hips, reach up',
  say: 'Sink and reach up',
  points: [
    { title: 'Knee over the ankle', detail: 'The front shin stays upright as the hips sink forward.' },
    { title: 'Tuck the tailbone', detail: 'Feel the stretch in the front of the back hip, not a pinch in the lower back.' },
    { title: 'Pad the knee', detail: 'Fold the mat under the back knee if it’s sore.' },
  ],
  anchor: L.leftAnkle,
});

const warrior1 = held({
  from: side({ spine: [0, 0], ...LONG_STANCE }),
  start: 'Long stance, back heel down',
  to: side({ spine: [3, -4], arms: [178, 178], ...LUNGE }),
  enter: 'Bend the front knee, arms up',
  say: 'Bend and reach up',
  points: [
    { title: 'Knee over the ankle', detail: 'Bend until the thigh nears level, the knee pointing over the toes.' },
    { title: 'Back leg strong', detail: 'Press the outer edge of the back foot down and keep the leg straight.' },
    { title: 'Hips face forward', detail: 'Shorten the stance if they won’t turn to the front.' },
  ],
  anchor: L.leftAnkle,
});

const warrior2 = held({
  from: side({ spine: [0, 0], ...LONG_STANCE }),
  start: 'Wide stance, front foot turned out',
  to: side({ spine: [0, 0], lArm: [90, 90], rArm: [-90, -90], ...LUNGE }),
  enter: 'Bend the front knee, arms wide',
  say: 'Bend, arms wide',
  points: [
    { title: 'Knee over the ankle', detail: 'Keep it pointing over the little toes; don’t let it fall inwards.' },
    { title: 'Body upright', detail: 'Shoulders stay over the hips; don’t lean towards the front leg.' },
    { title: 'Reach both ways', detail: 'Arms level with the shoulders, eyes over the front hand.' },
  ],
  anchor: L.leftAnkle,
});

const warrior3 = held({
  from: ARMS_UP,
  start: 'Stand tall, arms up',
  to: side({ spine: [88, 88], head: 85, arms: [92, 92], lLeg: [0, 0, 90], rLeg: [-92, -92, -5] }),
  enter: 'Tip forward, back leg lifts',
  say: 'Tip forward',
  exit: 'Come back up',
  points: [
    { title: 'One long line', detail: 'Fingers to heel in one line, level with the floor. Lift lower if the back rounds.' },
    { title: 'Hips level', detail: 'Both hip bones point at the floor; flex the lifted foot.' },
    { title: 'Look down', detail: 'Pick one still point on the floor. Rest your hands on a wall or chair while you learn.' },
  ],
  anchor: L.leftAnkle,
});

const triangle = held({
  from: side({ spine: [0, 0], lArm: [90, 90], rArm: [-90, -90], ...LONG_STANCE }),
  start: 'Wide stance, arms out',
  to: side({ spine: [76, 78], head: 80, lArm: [2, 2], rArm: [180, 180], ...LONG_STANCE }),
  enter: 'Reach over the front leg',
  say: 'Reach and tip',
  exit: 'Come back up',
  points: [
    { title: 'Reach first, then tip', detail: 'Slide the body forward over the front leg before lowering the hand.' },
    { title: 'Both sides long', detail: 'Rest the hand on the shin or a block, high enough to keep the waist long.' },
    { title: 'Open the chest', detail: 'Stack the top shoulder over the bottom one, arms in one line.' },
  ],
  anchor: L.leftAnkle,
});

const sideAngle = held({
  from: side({ spine: [0, 0], lArm: [90, 90], rArm: [-90, -90], ...LUNGE }),
  start: 'Start in Warrior II',
  to: side({ spine: [58, 62], head: 62, lArm: [0, 85], rArm: [118, 118], ...LUNGE }),
  enter: 'Forearm to thigh, top arm over',
  say: 'Lean and reach over',
  exit: 'Back to Warrior II',
  points: [
    { title: 'Light on the forearm', detail: 'Rest it on the thigh without collapsing into the shoulder.' },
    { title: 'One long line', detail: 'Reach from the outer edge of the back foot to the fingertips.' },
    { title: 'Front knee stays put', detail: 'Keep it bent and over the ankle.' },
  ],
  anchor: L.leftAnkle,
});

const CHAIR = side({ spine: [28, 25], arms: [155, 155], legs: [58, -20, 90] });
const chair = held({
  from: STAND,
  start: 'Stand tall, feet together or hip-width',
  to: CHAIR,
  enter: 'Sit back, reach up',
  say: 'Sit back',
  exit: 'Stand up',
  points: [
    { title: 'Weight in the heels', detail: 'You should be able to lift your toes.' },
    { title: 'Sit back, not down', detail: 'Send the hips behind you and keep the knees from pushing far past the toes.' },
    { title: 'Arms in line with the back', detail: 'Reach up beside the ears without arching the lower back.' },
  ],
  anchor: L.leftAnkle,
});

const TREE_LEG: Pose = { yaw: -90, lLeg: [0, 50], lKnee: 140, lTurn: -90 };
const tree = held({
  from: { yaw: -90 },
  start: 'Stand tall, weight on one leg',
  to: { ...TREE_LEG, lArm: [0, 194], rArm: [0, 194] },
  enter: 'Foot to the inner thigh, arms up',
  say: 'Foot up, arms up',
  exit: 'Lower the foot',
  points: [
    { title: 'Never on the knee', detail: 'Place the foot on the inner thigh or calf, or keep the toes on the floor.' },
    { title: 'Press foot and leg together', detail: 'The two pushing against each other keeps the hips steady.' },
    { title: 'Look at one point', detail: 'A still gaze is the best balance trick. Stand near a wall if you need it.' },
  ],
  anchor: L.rightAnkle,
});

const garland = held({
  from: STAND,
  start: 'Feet wider than the hips, toes out',
  to: SQUAT,
  enter: 'Squat deep, palms together',
  say: 'Squat down',
  exit: 'Stand up',
  points: [
    { title: 'Heels down', detail: 'Slide a rolled towel under them if they lift.' },
    { title: 'Elbows open the knees', detail: 'Press gently; palms together in front of the chest.' },
    { title: 'Lift the chest', detail: 'Keep the spine long instead of rounding forward.' },
  ],
  anchor: L.leftAnkle,
});

const bridge = held({
  from: BACK_BENT,
  start: 'On your back, knees bent',
  to: side({ spine: [-122, -122], head: -90, legs: [112, 0, 90], arms: [90, 90] }),
  enter: 'Press the feet, lift the hips',
  say: 'Lift the hips',
  exit: 'Roll down slowly',
  points: [
    { title: 'Feet under the knees', detail: 'Shins upright, knees hip-width and pointing forward.' },
    { title: 'Lift from the hips', detail: 'Push through the heels and keep the thighs parallel.' },
    { title: 'Neck still', detail: 'Look straight up and never turn the head in the pose.' },
  ],
  anchor: L.leftShoulder,
});

const boat = held({
  from: side({ spine: [-12, -8], legs: [145, 32, 90], arms: [70, 70] }),
  start: 'Sit with knees bent, hands by the knees',
  to: side({ spine: [-42, -38], head: -25, legs: [130, 130, 215], arms: [88, 88] }),
  enter: 'Lean back, legs up',
  say: 'Lean back, legs up',
  exit: 'Lower the feet',
  points: [
    { title: 'Long spine', detail: 'Lift the chest. If the back rounds, bend the knees.' },
    { title: 'On the sit bones', detail: 'Balance just behind them, not on the lower back.' },
    { title: 'Keep breathing', detail: 'Short holds with steady breath beat long ones without.' },
  ],
  anchor: L.leftHip,
});

const locust = held({
  from: side({ spine: [90, 90], legs: [-90, -90, -90], arms: [-90, -90] }),
  start: 'Face down, arms alongside you',
  to: side({ spine: [80, 60], head: 58, legs: [-103, -103, -103], arms: [-93, -93] }),
  enter: 'Lift chest, arms and legs',
  say: 'Lift everything',
  exit: 'Lower slowly',
  points: [
    { title: 'Reach long', detail: 'Think of stretching from the crown of the head to the toes, then lift.' },
    { title: 'Legs from the hips', detail: 'Keep the knees straight and the legs close together.' },
    { title: 'Long neck', detail: 'Look at the floor just ahead of the mat.' },
  ],
  anchor: L.leftHip,
});

const camel = held({
  from: KNEEL,
  start: 'Kneel tall, hips over knees',
  to: side({ spine: [-45, -85], head: -115, arms: [-2, -2], legs: [2, -90, -90] }),
  enter: 'Lift the chest, reach for the heels',
  say: 'Lift and lean back',
  exit: 'Come up, head last',
  points: [
    { title: 'Lift before you lean', detail: 'Raise the chest first, so the bend is in the upper back.' },
    { title: 'Hips stay forward', detail: 'Keep them over the knees and squeeze the glutes gently.' },
    { title: 'Too far to the heels?', detail: 'Keep the hands on the lower back, or tuck the toes to raise the heels.' },
  ],
  anchor: L.leftKnee,
});

const CROW_START = side({ spine: [48, 62], head: 45, legs: [112, -35, 65], arms: [-5, 25] });
const crow = held({
  from: CROW_START,
  start: 'Squat, hands flat on the floor',
  to: side({ spine: [88, 100], head: 70, legs: [58, -100, -110], arms: [-38, 18] }),
  enter: 'Lean forward, float the feet',
  say: 'Lean and lift',
  exit: 'Lower the feet',
  points: [
    { title: 'Knees high on the arms', detail: 'Set them on the backs of the upper arms, close to the armpits.' },
    { title: 'Look ahead, not down', detail: 'The gaze goes in front of the hands; the head is what tips you over.' },
    { title: 'Lean, don’t jump', detail: 'Shift forward until the feet get light, then lift one, then the other.' },
  ],
  anchor: L.leftWrist,
});

const seatedFold = held({
  from: SIT,
  start: 'Sit tall, legs long',
  to: side({ spine: [48, 85], head: 100, legs: [90, 90, 170], arms: [50, 115] }),
  enter: 'Fold from the hips',
  say: 'Fold forward',
  exit: 'Come back up',
  points: [
    { title: 'Long, then low', detail: 'Lengthen on each breath in, fold a little more on each breath out.' },
    { title: 'Bend the knees if you need to', detail: 'A rolled towel under the knees lets the pelvis tip forward.' },
    { title: 'Don’t pull', detail: 'Hold the feet or shins loosely; let time do the stretching.' },
  ],
  anchor: L.leftHip,
});

const seatedTwist = held({
  from: CROSS_LEGGED,
  start: 'Sit tall, legs crossed',
  to: { ...CROSS_LEGGED, twist: 48, lArm: [42, 0], lElbow: 15, rArm: [-50, 28], rElbow: 50 },
  enter: 'Hand to the opposite knee, turn',
  say: 'Turn',
  exit: 'Back to centre',
  points: [
    { title: 'Grow tall first', detail: 'Lengthen as you breathe in, turn as you breathe out.' },
    { title: 'Turn from the waist', detail: 'Ribs first, then shoulders, then head. Both hips stay down.' },
    { title: 'Hands only guide', detail: 'Don’t use the arms to crank yourself further round.' },
  ],
  anchor: L.leftHip,
});

const BUTTERFLY: Pose = { yaw: -90, lLeg: [90, 45], rLeg: [90, 45], lKnee: 151, rKnee: 151, lTurn: -90, rTurn: -90, lArm: [28, -8], rArm: [28, -8], lElbow: 8, rElbow: 8 };
const butterfly = held({
  from: BUTTERFLY,
  start: 'Soles together, knees open, hold the feet',
  to: { ...BUTTERFLY, lowFlex: 28, flex: 28, neck: 10, lArm: [-8, 0], rArm: [-8, 0], lElbow: 92, rElbow: 92 },
  enter: 'Fold forward gently',
  say: 'Fold gently',
  exit: 'Sit back up',
  points: [
    { title: 'Let the knees fall', detail: 'Never push them down. Put cushions under them if they’re high.' },
    { title: 'Fold with a long back', detail: 'Lead with the chest, not the head.' },
    { title: 'Adjust the distance', detail: 'Feet further away is gentler on the hips and knees.' },
  ],
  anchor: L.leftHip,
  tilt: 35,
});

const PIGEON_UP: Pose = { ...side({ spine: [8, -4], arms: [30, 40], rLeg: [90, 0, 90], lLeg: [-90, -90, -90] }), rTurn: -90, rKnee: 80, rAnkle: 0 };
const pigeon = held({
  from: PIGEON_UP,
  start: 'Shin across the mat, back leg long',
  to: { ...side({ spine: [70, 88], head: 98, arms: [84, 84], rLeg: [90, 0, 90], lLeg: [-90, -90, -90] }), rTurn: -90, rKnee: 80, rAnkle: 0 },
  enter: 'Fold over the front shin',
  say: 'Fold forward',
  exit: 'Walk the hands back',
  points: [
    { title: 'Hips level', detail: 'Put a cushion under the hip of the bent leg if it lifts off the mat.' },
    { title: 'Protect the knee', detail: 'Bring the front heel closer to the hips to ease it. Stop if the knee hurts.' },
    { title: 'Back leg straight behind', detail: 'The top of the foot rests on the mat, toes pointing back.' },
  ],
  anchor: L.leftHip,
  tilt: 30,
});

const TWIST_START: Pose = { pitch: 90, lLeg: [90, 0], rLeg: [90, 0], lKnee: 95, rKnee: 95, lArm: [0, 88], rArm: [0, 88] };
const supineTwist = held({
  from: TWIST_START,
  start: 'On your back, knees up, arms wide',
  to: { ...TWIST_START, roll: -80, twist: 80 },
  enter: 'Let the knees fall to one side',
  say: 'Knees to the side',
  exit: 'Back to centre',
  points: [
    { title: 'Shoulders stay heavy', detail: 'Both shoulders on the mat matter more than getting the knees down.' },
    { title: 'Support the knees', detail: 'Rest them on a cushion if they don’t reach the floor.' },
    { title: 'Breathe out to soften', detail: 'Let the twist deepen by itself with each long breath out.' },
  ],
  anchor: L.leftShoulder,
  tilt: 60,
});

const happyBaby = held({
  from: BACK_BENT,
  start: 'On your back, knees bent',
  to: side({ spine: [-90, -90], legs: [250, 180, 270], arms: [172, 172] }),
  enter: 'Hold the feet, knees to armpits',
  say: 'Hold your feet',
  exit: 'Lower the feet',
  points: [
    { title: 'Tailbone down', detail: 'Keep the lower back long on the mat instead of curling up.' },
    { title: 'Soles to the ceiling', detail: 'Ankles over the knees, feet flexed.' },
    { title: 'Can’t reach the feet?', detail: 'Hold the backs of the thighs or the shins.' },
  ],
  anchor: L.leftShoulder,
});

const SAVASANA: Pose = { pitch: 90, lLeg: [0, 14], rLeg: [0, 14], lAnkle: 30, rAnkle: 30, lArm: [0, 28], rArm: [0, 28] };
const savasana = movementGuide({
  start: { ...SAVASANA, lLeg: [55, 4], rLeg: [55, 4], lKnee: 100, rKnee: 100, lAnkle: 0, rAnkle: 0 },
  rest: { label: 'Lie on your back', sec: 1 },
  phases: [
    { label: 'Slide the legs long and apart', say: 'Legs long', sec: 2.5, to: SAVASANA },
    { label: 'Breathe naturally', say: 'Let go', sec: 3 },
    { label: 'Let every muscle go heavy', say: '', sec: 4 },
    { label: 'Bend the knees to come out', say: '', sec: 2, to: { ...SAVASANA, lLeg: [55, 4], rLeg: [55, 4], lKnee: 100, rKnee: 100, lAnkle: 0, rAnkle: 0 } },
  ],
  points: [
    { title: 'Get comfortable', detail: 'A cushion under the knees helps the lower back; a blanket keeps you warm.' },
    { title: 'Relax from the feet up', detail: 'Soften the feet, legs, belly, hands, jaw and eyes in turn.' },
    { title: 'Come out slowly', detail: 'Wiggle fingers and toes, roll to one side, then sit up.' },
  ],
  anchor: L.leftShoulder,
  tilt: 55,
});

/** Hands stay planted while the feet step, and the other way round, so the flow travels along the mat. */
const HANDS = L.leftWrist;
const step = (label: string, say: string, sec: number, to: Pose, anchor?: number): MovePhase => ({ label, say, sec, to, anchor });
const sunSalutation = movementGuide({
  start: STAND,
  rest: { label: 'Stand tall', sec: 0.8 },
  phases: [
    step('In: reach up', 'Breathe in, reach up', 1.8, ARMS_UP),
    step('Out: fold', 'Breathe out, fold', 1.8, FOLD),
    step('In: half lift', 'Half lift', 1.5, HALF_LIFT),
    step('Hands down', '', 0.6, FOLD),
    step('Step back to plank', 'Step back', 1.4, PLANK, HANDS),
    step('Out: lower down', 'Lower', 1.4, PRONE, HANDS),
    step('In: cobra', 'Cobra', 1.6, COBRA, HANDS),
    step('Out: downward dog', 'Downward dog', 1.8, DOG, HANDS),
    { label: 'Hold and breathe', say: 'Breathe', sec: 2, anchor: HANDS },
    step('Step forward, fold', 'Step forward', 1.5, FOLD, HANDS),
    step('In: rise up', 'Breathe in, rise', 1.8, ARMS_UP),
    step('Out: arms down', 'Breathe out', 1.4, STAND),
  ],
  points: [
    { title: 'One breath, one move', detail: 'Let the breath set the pace; pause in downward dog for a few breaths.' },
    { title: 'Make it gentler', detail: 'Lower the knees in plank, and bend them in every fold.' },
    { title: 'Swap the leading foot', detail: 'Step back with the right foot in one round and the left in the next.' },
  ],
  anchor: L.leftAnkle,
});

/** Animated guides by library exercise id. */
export const YOGA_GUIDES: Record<string, Guide> = {
  'mountain-pose': mountain,
  'forward-fold': forwardFold,
  'half-lift': halfLift,
  'downward-dog': downwardDog,
  'cobra-pose': cobra,
  'childs-pose': childsPose,
  'cat-cow': catCow,
  'low-lunge': lowLunge,
  'warrior-1': warrior1,
  'warrior-2': warrior2,
  'warrior-3': warrior3,
  'triangle-pose': triangle,
  'side-angle': sideAngle,
  'chair-pose': chair,
  'tree-pose': tree,
  'garland-pose': garland,
  'bridge-pose': bridge,
  'boat-pose': boat,
  'locust-pose': locust,
  'camel-pose': camel,
  'crow-pose': crow,
  'seated-forward-fold': seatedFold,
  'seated-twist': seatedTwist,
  'butterfly-pose': butterfly,
  'pigeon-pose': pigeon,
  'supine-twist': supineTwist,
  'happy-baby': happyBaby,
  savasana,
  'sun-salutation': sunSalutation,
};

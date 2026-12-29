import type { Guide } from './guide';
import { movementGuide, type MoveSpec, type Pose } from './movement';

/**
 * Poses seen from the side, written as directions on the screen instead of joint angles.
 * Limbs are measured from straight down, the spine and head from straight up; + is forward (right).
 * So a leg at 0 is vertical, 90 points forward along the floor and −90 straight back.
 */
export type Side = {
  /** Lower and upper back. */
  spine: [number, number];
  head?: number;
  /** Upper arm and forearm. `arms` sets both. */
  arms?: [number, number];
  lArm?: [number, number];
  rArm?: [number, number];
  /** Thigh, shin and foot. `legs` sets both. */
  legs?: [number, number, number];
  lLeg?: [number, number, number];
  rLeg?: [number, number, number];
};

export function side({ spine: [low, up], head = up, arms = [0, 0], lArm = arms, rArm = arms, legs = [0, 0, 90], lLeg = legs, rLeg = legs }: Side): Pose {
  return {
    pitch: -low,
    flex: up - low,
    neck: head - up,
    lArm: [lArm[0] + up, 0],
    lElbow: lArm[1] - lArm[0],
    rArm: [rArm[0] + up, 0],
    rElbow: rArm[1] - rArm[0],
    lLeg: [lLeg[0] + low, 0],
    lKnee: lLeg[0] - lLeg[1],
    lAnkle: lLeg[1] + 90 - lLeg[2],
    rLeg: [rLeg[0] + low, 0],
    rKnee: rLeg[0] - rLeg[1],
    rAnkle: rLeg[1] + 90 - rLeg[2],
  };
}

const deg = (r: number) => (r * 180) / Math.PI;

/** Directions of a two-part limb whose end is `dx` ahead of and `down` below its root. `bend` 1 = knee forward, −1 = elbow back. */
function solve(a: number, b: number, dx: number, down: number, bend: 1 | -1): [number, number] {
  const reach = Math.hypot(dx, down);
  const d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, reach));
  const x = (dx / reach) * d;
  const y = (down / reach) * d;
  const first = Math.atan2(x, y) + bend * Math.acos((a * a + d * d - b * b) / (2 * a * d));
  let second = Math.atan2(x - a * Math.sin(first), y - a * Math.cos(first));
  // Keep the joint bending the way it should: knees fold back, elbows fold forward.
  while (bend === 1 && second > first) second -= 2 * Math.PI;
  while (bend === -1 && second < first) second += 2 * Math.PI;
  return [deg(first), deg(second)];
}

/** Arm whose hand is `dx` ahead of and `down` below the shoulder. */
export const reach = (dx: number, down: number) => solve(0.29, 0.27, dx, down, -1);
/** Leg whose ankle is `dx` ahead of and `down` below the hip, with the foot's direction. */
export const stand = (dx: number, down: number, foot = 90): [number, number, number] => [...solve(0.43, 0.42, dx, down, 1), foot];

type Points = MoveSpec['points'];

/** Ease in, hold for a breath in and out, ease out. */
export function held(o: {
  from: Pose;
  start: string;
  to: Pose;
  enter: string;
  say: string;
  exit?: string;
  points: Points;
  anchor: number;
  tilt?: number;
  props?: MoveSpec['props'];
}): Guide {
  return movementGuide({
    start: o.from,
    rest: { label: o.start, sec: 1.2 },
    phases: [
      { label: o.enter, say: o.say, sec: 2.2, to: o.to },
      { label: 'Hold, breathe in', say: 'Breathe in', sec: 2 },
      { label: 'Hold, breathe out', say: 'Breathe out', sec: 2.4 },
      { label: o.exit ?? 'Ease out', say: 'And release', sec: 2, to: o.from },
    ],
    points: o.points,
    anchor: o.anchor,
    tilt: o.tilt,
    props: o.props,
  });
}

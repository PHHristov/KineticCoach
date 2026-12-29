import type { Guide, GuidePhase, GuideProp, GuideView } from './guide';
import { BODY_CONNECTIONS, L, type Point, type Point3 } from './landmarks';

/**
 * A small stick-figure body driven by joint angles, for animated "how to" guides of exercises
 * done lying, kneeling or sitting (the squat and curl guides use the form checker's own model).
 *
 * World axes: X forward (where a standing person faces), Y up, Z to the person's left.
 * The side view looks at the X–Y plane from +Z, so the body's left side is nearer the camera.
 * All angles are in degrees; every field is optional and defaults to standing upright.
 */
export type Pose = {
  /** Body orientation: pitch 90 = lying on the back (head towards −X), −90 = face down (head +X). */
  pitch?: number;
  /** Turn about the body's long axis, applied before pitch: −90 then pitch 90 = lying on the left side. */
  roll?: number;
  /** Turn about the vertical, applied last: −90 = facing the camera. */
  yaw?: number;
  /** Lower back bending forward (+) or arching (−). */
  lowFlex?: number;
  /** Upper back bending forward (+, curling up) or arching (−). */
  flex?: number;
  /** Side bend, + towards the left. */
  side?: number;
  /** Twist of the upper body, + turns the chest towards the left. */
  twist?: number;
  /** Chin towards the chest. */
  neck?: number;
  /** Shoulder [flex, abduct]: flex 0 = arm by the side, 90 = forward, 180 = overhead; abduct = out to the side. */
  lArm?: [number, number];
  rArm?: [number, number];
  lElbow?: number;
  rElbow?: number;
  /** Arm rotation, + turns the forearm up when the arm is out to the side (goal-post arms). */
  lArmTurn?: number;
  rArmTurn?: number;
  /** Hip [flex, abduct]: flex 0 = leg in line with the body, 90 = thigh forward, negative = behind. */
  lLeg?: [number, number];
  rLeg?: [number, number];
  lKnee?: number;
  rKnee?: number;
  /** Hip rotation, + turns the knee outwards: 90 with a bent knee makes the shin cross in front (cross-legged). */
  lTurn?: number;
  rTurn?: number;
  /** Turns the bent leg about the hip–ankle line, + opens the knee outwards (a clam). */
  lOpen?: number;
  rOpen?: number;
  /** Pointing the foot (+) or flexing it (−). */
  lAnkle?: number;
  rAnkle?: number;
  /** Metres off the floor (jumps). */
  air?: number;
};

type V = [number, number, number];

const SIZE = {
  pelvis: 0.1,
  lowSpine: 0.24,
  upSpine: 0.24,
  shoulders: 0.18,
  head: 0.16,
  upperArm: 0.29,
  forearm: 0.27,
  thigh: 0.43,
  shin: 0.42,
  foot: 0.17,
  heel: 0.05,
};

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => mul(a, 1 / (Math.hypot(...a) || 1));

/** Rotates v about a unit axis by deg (right-handed). */
function rot(v: V, axis: V, deg: number): V {
  const k = norm(axis);
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  const d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const kv = cross(k, v);
  return [v[0] * c + kv[0] * s + k[0] * d * (1 - c), v[1] * c + kv[1] * s + k[1] * d * (1 - c), v[2] * c + kv[2] * s + k[2] * d * (1 - c)];
}

/** An orthonormal frame: forward (belly), up (towards the head), left. */
type Frame = { f: V; u: V; l: V };

const X: V = [1, 0, 0];
const Y: V = [0, 1, 0];
const Z: V = [0, 0, 1];

function rotFrame(fr: Frame, axis: V, deg: number): Frame {
  return { f: rot(fr.f, axis, deg), u: rot(fr.u, axis, deg), l: rot(fr.l, axis, deg) };
}

/** A direction given in a frame's own coordinates (forward, up, left) → world. */
const inFrame = (fr: Frame, x: number, y: number, z: number): V => add(add(mul(fr.f, x), mul(fr.u, y)), mul(fr.l, z));

/**
 * One limb: base points along −up, bends forward with `flex` and outwards with `abduct`.
 * The joint in the middle bends towards the front (elbow) or the back (knee).
 */
function limb(
  fr: Frame,
  root: V,
  outward: 1 | -1,
  [flex, abduct]: [number, number],
  bend: number,
  bendBack: boolean,
  a: number,
  b: number,
  turn = 0,
) {
  let dir: V = [0, -1, 0];
  let front: V = [1, 0, 0];
  // Abduct about the forward axis (towards ±left), then flex about the left axis (towards forward).
  dir = rot(dir, X, outward === 1 ? -abduct : abduct);
  front = rot(front, X, outward === 1 ? -abduct : abduct);
  dir = rot(dir, Z, flex);
  front = rot(front, Z, flex);
  // Rotation about the limb's own axis changes which way the middle joint bends.
  if (turn) front = rot(front, dir, outward === 1 ? -turn : turn);
  const hinge = cross(dir, front);
  const lower = rot(dir, hinge, bendBack ? -bend : bend);
  const lowerFront = rot(front, hinge, bendBack ? -bend : bend);
  const toWorld = (v: V) => inFrame(fr, v[0], v[1], v[2]);
  const mid = add(root, mul(toWorld(dir), a));
  const end = add(mid, mul(toWorld(lower), b));
  return { mid, end, lowerDir: toWorld(lower), lowerFront: toWorld(lowerFront) };
}

const g = (v: number | undefined) => v ?? 0;
const pair = (v: [number, number] | undefined): [number, number] => v ?? [0, 0];

/** Body landmarks (MediaPipe indices) in metres for a pose, before it's placed on the floor. */
export function poseLandmarks(p: Pose): Point3[] {
  // Body frame from the overall orientation.
  let body: Frame = { f: X, u: Y, l: Z };
  body = rotFrame(body, body.u, g(p.roll));
  body = rotFrame(body, Z, g(p.pitch));
  body = rotFrame(body, Y, g(p.yaw));

  const origin: V = [0, 0, 0];
  const lHip = add(origin, mul(body.l, SIZE.pelvis));
  const rHip = add(origin, mul(body.l, -SIZE.pelvis));

  // Spine in two parts; the upper part carries the shoulders and head.
  const low = rotFrame(body, body.l, -g(p.lowFlex));
  const mid = add(origin, mul(low.u, SIZE.lowSpine));
  let up = low;
  up = rotFrame(up, up.u, g(p.twist));
  up = rotFrame(up, up.f, g(p.side));
  up = rotFrame(up, up.l, -g(p.flex));
  const neck = add(mid, mul(up.u, SIZE.upSpine));
  const lSh = add(neck, mul(up.l, SIZE.shoulders));
  const rSh = add(neck, mul(up.l, -SIZE.shoulders));
  const headDir = inFrame(up, Math.sin(rad(g(p.neck))), Math.cos(rad(g(p.neck))), 0);
  const head = add(neck, mul(headDir, SIZE.head));

  const lArm = limb(up, lSh, 1, pair(p.lArm), g(p.lElbow), false, SIZE.upperArm, SIZE.forearm, g(p.lArmTurn));
  const rArm = limb(up, rSh, -1, pair(p.rArm), g(p.rElbow), false, SIZE.upperArm, SIZE.forearm, g(p.rArmTurn));

  const leg = (hip: V, outward: 1 | -1, hipAngles: [number, number], knee: number, open: number, ankle: number, turn: number) => {
    const k = limb(body, hip, outward, hipAngles, knee, true, SIZE.thigh, SIZE.shin, turn);
    let kneeP = k.mid;
    let ankleP = k.end;
    // The foot points along the leg's front, at right angles to the shin, tipped by `ankle`.
    const footHinge = cross(k.lowerDir, k.lowerFront);
    let toe = add(ankleP, mul(rot(k.lowerFront, footHinge, -ankle), SIZE.foot));
    let heel = add(ankleP, mul(k.lowerFront, -SIZE.heel));
    if (open) {
      // Swing knee and foot about the hip–ankle line (feet stay together, the knee opens).
      const axis = sub(ankleP, hip);
      // Turn whichever way moves the knee towards this leg's outside.
      const out = mul(body.l, outward);
      const moved = sub(add(hip, rot(sub(kneeP, hip), axis, open)), kneeP);
      const sign = moved[0] * out[0] + moved[1] * out[1] + moved[2] * out[2] >= 0 ? 1 : -1;
      const turn = (pt: V) => add(hip, rot(sub(pt, hip), axis, open * sign));
      kneeP = turn(kneeP);
      ankleP = turn(ankleP);
      toe = turn(toe);
      heel = turn(heel);
    }
    return { knee: kneeP, ankle: ankleP, toe, heel };
  };
  const lLeg = leg(lHip, 1, pair(p.lLeg), g(p.lKnee), g(p.lOpen), g(p.lAnkle), g(p.lTurn));
  const rLeg = leg(rHip, -1, pair(p.rLeg), g(p.rKnee), g(p.rOpen), g(p.rAnkle), g(p.rTurn));

  const pts: V[] = Array.from({ length: 33 }, () => head);
  const set = (i: number, v: V) => (pts[i] = v);
  set(L.leftShoulder, lSh);
  set(L.rightShoulder, rSh);
  set(L.leftElbow, lArm.mid);
  set(L.rightElbow, rArm.mid);
  set(L.leftWrist, lArm.end);
  set(L.rightWrist, rArm.end);
  // Spare face landmarks carry the spine's middle and the neck, so a curled back shows as a curve.
  set(SPINE_L, add(mid, mul(low.l, SIZE.pelvis * 1.3)));
  set(SPINE_R, add(mid, mul(low.l, -SIZE.pelvis * 1.3)));
  set(NECK, neck);
  for (const i of [17, 19, 21]) set(i, lArm.end);
  for (const i of [18, 20, 22]) set(i, rArm.end);
  set(L.leftHip, lHip);
  set(L.rightHip, rHip);
  set(L.leftKnee, lLeg.knee);
  set(L.rightKnee, rLeg.knee);
  set(L.leftAnkle, lLeg.ankle);
  set(L.rightAnkle, rLeg.ankle);
  set(L.leftHeel, lLeg.heel);
  set(L.rightHeel, rLeg.heel);
  set(L.leftFoot, lLeg.toe);
  set(L.rightFoot, rLeg.toe);
  return pts.map(([x, y, z]) => ({ x, y, z }));
}

const SPINE_L = 9;
const SPINE_R = 10;
const NECK = 1;

/** The skeleton with a bendable spine (shoulder → mid-back → hip) and a neck. */
export const MOVEMENT_CONNECTIONS: [number, number][] = [
  ...BODY_CONNECTIONS.filter(([a, b]) => !(a === 11 && b === 23) && !(a === 12 && b === 24)),
  [11, SPINE_L],
  [SPINE_L, 23],
  [12, SPINE_R],
  [SPINE_R, 24],
  [NECK, 0],
];

/* ---------- guides from key poses ---------- */

export type MovePhase = GuidePhase & {
  /** Pose reached at the end of this phase (omit to hold the previous one). */
  to?: Pose;
  /** Arm pumps during the phase (The Hundred): degrees up and down, pumps per second. */
  pump?: { deg: number; perSec: number };
  /** Landmark that stays put during this phase, when it isn't the guide's (stepping between hands and feet in a flow). */
  anchor?: number;
};

/** Equipment in world coordinates (metres, after the body is placed). */
export type Prop = { kind: 'line'; a: Point3; b: Point3; width?: number } | { kind: 'circle'; c: Point3; r: number };

export type MoveSpec = {
  start: Pose;
  rest: { label: string; sec: number };
  phases: MovePhase[];
  points: { title: string; detail: string }[];
  /** Landmark that stays put horizontally (so the figure doesn't drift). */
  anchor: number;
  views?: GuideView[];
  /** Look down at the figure from this many degrees above (side view), for moves that happen towards the camera. */
  tilt?: number;
  /**
   * 'floor' (default): the lowest point rests on the floor. 'hang': the anchor stays fixed
   * (hands on a pull-up bar) and the body moves around it.
   */
  place?: 'floor' | 'hang';
  /** Equipment, from the body now and at the start pose (for things that don't move, like a bench). */
  props?: (now: Point3[], start: Point3[], t: number) => Prop[];
};

const ease = (x: number) => x * x * (3 - 2 * x);

function lerpPose(a: Pose, b: Pose, k: number): Pose {
  const out: Record<string, unknown> = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof Pose>;
  for (const key of keys) {
    const va = a[key] ?? (Array.isArray(b[key]) ? [0, 0] : 0);
    const vb = b[key] ?? (Array.isArray(a[key]) ? [0, 0] : 0);
    if (Array.isArray(va) && Array.isArray(vb)) out[key] = [va[0] + (vb[0] - va[0]) * k, va[1] + (vb[1] - va[1]) * k];
    else out[key] = (va as number) + ((vb as number) - (va as number)) * k;
  }
  return out as Pose;
}

/** The lowest point rests on the floor (plus `air` for jumps); the anchor keeps its x. */
function placeOnFloor(pts: Point3[], anchorX: number, anchor: number, air = 0): Point3[] {
  const body = pts.filter((_, i) => i === 0 || i >= 11);
  const minY = Math.min(...body.map((p) => p.y));
  const dx = anchorX - pts[anchor].x;
  return pts.map((p) => ({ x: p.x + dx, y: p.y - minY + air, z: p.z }));
}

/** The anchor stays exactly where it is at the start (hanging from a bar). */
function placeHanging(pts: Point3[], fixed: Point3, anchor: number): Point3[] {
  const d = { x: fixed.x - pts[anchor].x, y: fixed.y - pts[anchor].y };
  return pts.map((p) => ({ x: p.x + d.x, y: p.y + d.y, z: p.z }));
}

/** Helpers for common equipment. */
export const PROPS = {
  /** A barbell held in both hands: a bar across, plates at the ends (end-on from the side). */
  barbell(pts: Point3[], plate = 0.2): Prop[] {
    const c = mid(pts[L.leftWrist], pts[L.rightWrist]);
    const half = 0.55;
    const a = { ...c, z: c.z + half };
    const b = { ...c, z: c.z - half };
    return [{ kind: 'line', a, b, width: 0.03 }, { kind: 'circle', c: a, r: plate }, { kind: 'circle', c: b, r: plate }];
  },
  /** A dumbbell in each hand. */
  dumbbells(pts: Point3[], r = 0.07): Prop[] {
    return [L.leftWrist, L.rightWrist].flatMap((i) => {
      const w = pts[i];
      return [
        { kind: 'line', a: { ...w, z: w.z + 0.1 }, b: { ...w, z: w.z - 0.1 }, width: 0.03 },
        { kind: 'circle', c: { ...w, z: w.z + 0.1 }, r },
        { kind: 'circle', c: { ...w, z: w.z - 0.1 }, r },
      ] as Prop[];
    });
  },
  /** A flat box from x0 to x1 with its top at `top`, standing on the floor. */
  box(x0: number, x1: number, top: number): Prop[] {
    const p = (x: number, y: number): Point3 => ({ x, y, z: 0 });
    return [
      { kind: 'line', a: p(x0, top), b: p(x1, top), width: 0.07 },
      { kind: 'line', a: p(x0 + 0.05, top), b: p(x0 + 0.05, 0), width: 0.04 },
      { kind: 'line', a: p(x1 - 0.05, top), b: p(x1 - 0.05, 0), width: 0.04 },
    ];
  },
  /** A cable from a fixed pulley to both hands. */
  cable(pts: Point3[], pulley: Point3): Prop[] {
    const h = mid(pts[L.leftWrist], pts[L.rightWrist]);
    return [{ kind: 'line', a: pulley, b: h, width: 0.015 }, { kind: 'circle', c: pulley, r: 0.05 }];
  },
};

function mid(a: Point3, b: Point3): Point3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

/** Builds an animated guide: rest in `start`, then move from pose to pose through the phases. */
export function movementGuide(spec: MoveSpec): Guide {
  // The pose at the start of each phase.
  const starts: Pose[] = [];
  let current = spec.start;
  for (const ph of spec.phases) {
    starts.push(current);
    if (ph.to) current = ph.to;
  }
  const anchorX = poseLandmarks(spec.start)[spec.anchor].x;
  const startPlaced = placeOnFloor(poseLandmarks(spec.start), anchorX, spec.anchor, spec.place === 'hang' ? 0.12 : spec.start.air ?? 0);
  const fixed = startPlaced[spec.anchor];
  const total = spec.rest.sec + spec.phases.reduce((n, p) => n + p.sec, 0);

  // Which landmark each phase holds in place, and where: it stays where the previous phase left it.
  const rested = { anchor: spec.anchor, x: anchorX };
  const holds: { anchor: number; x: number }[] = [];
  spec.phases.forEach((ph, i) => {
    const before = holds[i - 1] ?? rested;
    const anchor = ph.anchor ?? spec.anchor;
    const x = anchor === before.anchor ? before.x : placeOnFloor(poseLandmarks(starts[i]), before.x, before.anchor)[anchor].x;
    holds.push({ anchor, x });
  });

  const poseAt = (t: number): { pose: Pose; hold: { anchor: number; x: number } } => {
    let local = t % total;
    if (local < spec.rest.sec) return { pose: spec.start, hold: rested };
    local -= spec.rest.sec;
    for (let i = 0; i < spec.phases.length; i++) {
      const ph = spec.phases[i];
      if (local <= ph.sec || i === spec.phases.length - 1) {
        const k = Math.min(1, local / ph.sec);
        let pose = ph.to ? lerpPose(starts[i], ph.to, ease(k)) : starts[i];
        if (ph.pump) {
          const d = Math.sin(local * ph.pump.perSec * 2 * Math.PI) * ph.pump.deg;
          const [lf, la] = pair(pose.lArm);
          const [rf, ra] = pair(pose.rArm);
          pose = { ...pose, lArm: [lf + d, la], rArm: [rf + d, ra] };
        }
        return { pose, hold: holds[i] };
      }
      local -= ph.sec;
    }
    return { pose: spec.start, hold: rested };
  };

  return {
    rest: spec.rest,
    phases: spec.phases.map(({ label, say, sec, count }) => ({ label, say, sec, count })),
    points: spec.points,
    pointsTitle: 'Key points',
    connections: MOVEMENT_CONNECTIONS,
    views: spec.views ?? ['side'],
    // Seen from above, a floor line would cut through the figure.
    floor: spec.tilt ? 'none' : 'zero',
    frame: (t, view) => {
      const { pose, hold } = poseAt(t);
      const raw = poseLandmarks(pose);
      const world = spec.place === 'hang' ? placeHanging(raw, fixed, spec.anchor) : placeOnFloor(raw, hold.x, hold.anchor, pose.air ?? 0);
      const e = rad(spec.tilt ?? 0);
      const hipX = world[L.leftHip].x;
      const project = (p: Point3): Point => {
        if (view === 'front') return { x: p.z, y: -p.y, visibility: p.x < hipX - 0.15 ? 0.5 : 1 };
        // Seen from +Z, optionally from above: nearer points (larger z) sit lower in the picture.
        const y = p.y * Math.cos(e) - p.z * Math.sin(e);
        const depth = p.z * Math.cos(e) + p.y * Math.sin(e);
        return { x: p.x, y: -y, visibility: depth < -0.02 ? 0.5 : 1 };
      };
      const image = world.map(project);
      const props: GuideProp[] | undefined = spec.props?.(world, startPlaced, t).map((pr) =>
        pr.kind === 'line' ? { kind: 'line', a: project(pr.a), b: project(pr.b), width: pr.width } : { kind: 'circle', c: project(pr.c), r: pr.r },
      );
      return { image, world, props };
    },
  };
}

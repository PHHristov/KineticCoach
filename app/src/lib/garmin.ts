import { useEffect, useRef, useState } from 'react';
import { KineticGarmin, type GarminWatch } from '../../modules/kinetic-garmin';

/**
 * Link to the KineticCoach Garmin watch app (iOS only; see watch/garmin/README.md for the
 * message format). Everything here is a no-op where the native module isn't built in.
 */

export type { GarminWatch };

/** True when this build can talk to Garmin watches. */
export const garminSupported = !!KineticGarmin && KineticGarmin.isSupported();

/** What the watch shows. Sent whenever it changes; the watch counts the seconds itself. */
export type WatchState = {
  phase: 'work' | 'rest' | 'prep' | 'active' | 'done' | 'idle';
  workout?: string;
  name?: string;
  next?: string;
  set?: number;
  sets?: number;
  mode?: 'reps' | 'time';
  /** Target reps. */
  target?: number;
  /** Reps counted so far, or -1 when nothing is counting them (camera off). */
  reps?: number;
  /** Seconds left in a timed step, -1 for a rep set. */
  remaining?: number;
  /** Seconds into a rep set. */
  elapsed?: number;
  paused?: boolean;
  /** Weight to log for this set, in tenths of a kg (the watch handles whole numbers best). */
  kg10?: number;
  /** Reps to log for this set; -1 for timed sets. */
  logReps?: number;
};

export type WatchCommand = 'done' | 'pause' | 'resume' | 'skip' | 'back' | 'add15' | 'end';

export function sendWatchState(state: WatchState) {
  if (!garminSupported) return;
  KineticGarmin!.send({ t: 'state', ...state }).catch(() => {});
}

export function sendWatchCue(text: string) {
  if (!garminSupported) return;
  KineticGarmin!.send({ t: 'cue', text }).catch(() => {});
}

/** Linked watches, kept up to date (connection status changes, newly linked watches). */
export function useGarminWatches() {
  const [watches, setWatches] = useState<GarminWatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!garminSupported) return;
    KineticGarmin!.getDevices().then(setWatches).catch(() => {});
    const subs = [
      KineticGarmin!.addListener('onDevices', (e) => {
        setWatches(e.devices);
        setError(null);
      }),
      KineticGarmin!.addListener('onError', (e) => setError(e.message)),
    ];
    return () => subs.forEach((s) => s.remove());
  }, []);
  return {
    watches,
    error,
    /** Opens Garmin Connect to choose which watches to link. */
    link: () => KineticGarmin?.selectDevices(),
    forget: () => KineticGarmin?.forgetDevices().then(() => setWatches([])),
  };
}

/**
 * Listens to the watch: button presses, heart rate, weight/reps changes, and "hello" (watch app just opened, so it
 * needs the current state). Handlers can change every render.
 */
export function useWatchMessages(handlers: {
  onCommand: (c: WatchCommand) => void;
  onHello: () => void;
  onHeartRate?: (bpm: number) => void;
  /** Weight and reps changed on the watch. */
  onSetLog?: (weightKg: number, reps: number) => void;
}) {
  const latest = useRef(handlers);
  latest.current = handlers;
  useEffect(() => {
    if (!garminSupported) return;
    const sub = KineticGarmin!.addListener('onMessage', ({ message }) => {
      const h = latest.current;
      if (message.t === 'cmd' && typeof message.cmd === 'string') h.onCommand(message.cmd as WatchCommand);
      else if (message.t === 'hello') h.onHello();
      else if (message.t === 'hr' && typeof message.bpm === 'number') h.onHeartRate?.(message.bpm);
      else if (message.t === 'set' && typeof message.kg10 === 'number' && typeof message.reps === 'number') h.onSetLog?.(message.kg10 / 10, message.reps);
    });
    return () => sub.remove();
  }, []);
}

import { requireOptionalNativeModule } from 'expo';
import type { EventSubscription } from 'expo-modules-core';

export type WatchStatus = 'connected' | 'not-connected' | 'not-found' | 'bluetooth-off' | 'invalid' | 'unknown';

export type GarminWatch = { id: string; name: string; model: string; status: WatchStatus };

type Events = {
  onDevices: (e: { devices: GarminWatch[] }) => void;
  onMessage: (e: { device: string; message: Record<string, unknown> }) => void;
  onError: (e: { message: string }) => void;
};

type NativeModule = {
  isSupported(): boolean;
  getDevices(): Promise<GarminWatch[]>;
  selectDevices(): Promise<void>;
  forgetDevices(): Promise<void>;
  send(message: Record<string, unknown>): Promise<number>;
  addListener<E extends keyof Events>(event: E, listener: Events[E]): EventSubscription;
};

/** The native Garmin link (iOS only); null on web, Android and Expo Go. */
export const KineticGarmin = requireOptionalNativeModule<NativeModule>('KineticGarmin');

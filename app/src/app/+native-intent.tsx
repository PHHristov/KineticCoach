/**
 * Rewrites links the app is opened with before the router sees them.
 * Garmin Connect returns to the app with kineticcoach-ciq://… after you pick a watch; the native
 * Garmin module reads that URL, so the router just shows Settings, where the linked watch appears.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (path.startsWith('kineticcoach-ciq:') || path.includes('device-select')) return '/settings';
  return path;
}

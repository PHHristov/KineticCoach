// Info.plist entries Garmin's Connect IQ Mobile SDK needs (applied by `npx expo prebuild`).
const { withInfoPlist } = require('expo/config-plugins');

const RETURN_SCHEME = 'kineticcoach-ciq';

module.exports = function withKineticGarmin(config) {
  return withInfoPlist(config, (cfg) => {
    const plist = cfg.modResults;

    // Garmin Connect hands the picked watches back through this URL scheme.
    const types = plist.CFBundleURLTypes ?? [];
    if (!types.some((t) => (t.CFBundleURLSchemes ?? []).includes(RETURN_SCHEME))) {
      types.push({ CFBundleURLName: 'com.kineticcoach.garmin', CFBundleURLSchemes: [RETURN_SCHEME] });
    }
    plist.CFBundleURLTypes = types;

    // Lets the SDK check that Garmin Connect is installed.
    const schemes = new Set(plist.LSApplicationQueriesSchemes ?? []);
    schemes.add('gcm-ciq');
    plist.LSApplicationQueriesSchemes = [...schemes];

    // The SDK talks to the watch over Bluetooth, also while the phone is locked mid-workout.
    plist.NSBluetoothAlwaysUsageDescription =
      plist.NSBluetoothAlwaysUsageDescription ??
      'KineticCoach uses Bluetooth to talk to your Garmin watch, so you can control workouts from your wrist.';
    const modes = new Set(plist.UIBackgroundModes ?? []);
    modes.add('bluetooth-central');
    plist.UIBackgroundModes = [...modes];

    return cfg;
  });
};

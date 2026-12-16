import ExpoModulesCore

/// Catches Garmin Connect's reply (kineticcoach-ciq://…) listing the watches the user picked.
/// The same URL also reaches the JS router, which `src/app/+native-intent.tsx` sends to Settings.
public class KineticGarminAppDelegate: ExpoAppDelegateSubscriber {
  public func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
    return GarminManager.shared.handle(url: url)
  }
}

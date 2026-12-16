import ExpoModulesCore

/// JS API for the Garmin watch link. See `GarminManager` for how it works.
public class KineticGarminModule: Module {
  public func definition() -> ModuleDefinition {
    Name("KineticGarmin")

    Events("onDevices", "onMessage", "onError")

    OnCreate { [weak self] in
      DispatchQueue.main.async {
        let manager = GarminManager.shared
        manager.onEvent = { name, body in self?.sendEvent(name, body) }
        if manager.hasSavedDevices { manager.setUp() }
      }
    }

    /// False when the app was built without Garmin's SDK.
    Function("isSupported") { GarminManager.isSupported }

    AsyncFunction("getDevices") { () -> [[String: Any]] in
      GarminManager.shared.deviceList()
    }.runOnQueue(.main)

    /// Opens Garmin Connect to choose watches; the result arrives as an `onDevices` event.
    AsyncFunction("selectDevices") {
      GarminManager.shared.selectDevices()
    }.runOnQueue(.main)

    AsyncFunction("forgetDevices") {
      GarminManager.shared.forgetDevices()
    }.runOnQueue(.main)

    /// Sends a message to every connected watch. Resolves with how many watches it was sent to.
    AsyncFunction("send") { (message: [String: Any]) -> Int in
      GarminManager.shared.send(message)
    }.runOnQueue(.main)
  }
}

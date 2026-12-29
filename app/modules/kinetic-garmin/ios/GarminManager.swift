import Foundation
#if canImport(ConnectIQ)
import ConnectIQ
#endif

/// Id of the KineticCoach watch app (`watch/garmin/manifest.xml`).
let kWatchAppId = UUID(uuidString: "b187fefc-2820-4e44-b430-51d7f2b83be6")!
/// Garmin Connect opens this URL scheme to hand back the watches the user picked.
let kReturnScheme = "kineticcoach-ciq"

/// What the JS side sees for each linked watch.
struct WatchInfo {
  let id: String
  let name: String
  let model: String
  let status: String

  var dictionary: [String: Any] { ["id": id, "name": name, "model": model, "status": status] }
}

#if canImport(ConnectIQ)

/// IQDeviceStatus values, in the order the SDK declares them.
private let kStatusNames = ["invalid", "bluetooth-off", "not-found", "not-connected", "connected"]
private let kConnected = 4

/**
 Owns the Connect IQ SDK: linking watches through Garmin Connect, remembering them, and passing
 messages to and from the watch app. Everything runs on the main thread.
 */
final class GarminManager: NSObject, IQDeviceEventDelegate, IQAppMessageDelegate, IQUIOverrideDelegate {
  static let shared = GarminManager()
  static let isSupported = true

  /// (event name, body) → forwarded to JS by the module.
  var onEvent: ((String, [String: Any]) -> Void)?

  private var initialized = false
  private var devices: [IQDevice] = []
  private var statuses: [UUID: Int] = [:]
  private var apps: [UUID: IQApp] = [:]

  /// Per watch: a message being sent, and what to send after it. A newer state replaces an
  /// unsent older one (only the latest matters); cues are kept.
  private var sending: Set<UUID> = []
  /// The latest state sent, so a watch that just opened its app ("hello") gets it straight away,
  /// whichever screen the phone app is on.
  private var lastState: [String: Any] = ["t": "state", "phase": "idle"]
  private var queues: [UUID: [[String: Any]]] = [:]

  /// Watches were linked before, so start the SDK (and Bluetooth) when the app opens.
  var hasSavedDevices: Bool { FileManager.default.fileExists(atPath: storeURL.path) }

  /// Starting the SDK turns on Bluetooth (and the first time, iOS asks for permission), so it only
  /// happens once the user links a watch.
  func setUp() {
    if initialized { return }
    initialized = true
    ConnectIQ.sharedInstance().initialize(withUrlScheme: kReturnScheme, uiOverrideDelegate: self)
    devices = loadDevices()
    devices.forEach(register)
  }

  /// Opens Garmin Connect to pick watches; the answer comes back through `handle(url:)`.
  func selectDevices() {
    setUp()
    ConnectIQ.sharedInstance().showDeviceSelection()
  }

  /// Returns true for Garmin Connect's reply (which lists the watches the user picked).
  func handle(url: URL) -> Bool {
    guard url.scheme == kReturnScheme else { return false }
    setUp()
    guard let picked = ConnectIQ.sharedInstance().parseDeviceSelectionResponse(from: url) as? [IQDevice] else {
      return true
    }
    // Garmin's guidance: the latest list replaces whatever was saved before.
    devices = picked
    saveDevices()
    devices.forEach(register)
    emitDevices()
    return true
  }

  func forgetDevices() {
    devices = []
    apps = [:]
    statuses = [:]
    queues = [:]
    try? FileManager.default.removeItem(at: storeURL)
    emitDevices()
  }

  func deviceList() -> [[String: Any]] {
    devices.map { d in
      let raw = statuses[d.uuid] ?? 0
      return WatchInfo(
        id: d.uuid.uuidString,
        name: d.friendlyName ?? "Garmin watch",
        model: d.modelName ?? "",
        status: raw < kStatusNames.count ? kStatusNames[raw] : "unknown"
      ).dictionary
    }
  }

  /// Queues a message for every connected watch. Returns how many watches it was queued for.
  @discardableResult
  func send(_ message: [String: Any]) -> Int {
    let clean = sanitize(message)
    let isState = (clean["t"] as? String) == "state"
    if isState { lastState = clean }
    var count = 0
    for device in devices where statuses[device.uuid] == kConnected {
      var queue = queues[device.uuid] ?? []
      if isState { queue.removeAll { ($0["t"] as? String) == "state" } }
      queue.append(clean)
      queues[device.uuid] = queue
      count += 1
      pump(device.uuid)
    }
    return count
  }

  /// Queues a message for one watch (a reply to it), even if its status hasn't caught up yet:
  /// the watch just talked to us, so it's reachable.
  private func reply(_ message: [String: Any], to id: UUID) {
    var queue = queues[id] ?? []
    queue.removeAll { ($0["t"] as? String) == "state" }
    queue.append(message)
    queues[id] = queue
    pump(id)
  }

  /* ---------- SDK plumbing ---------- */

  private var registered: Set<UUID> = []

  private func register(_ device: IQDevice) {
    // Registering again after unregistering is unreliable in the SDK, so each watch is registered once.
    if !registered.contains(device.uuid) {
      registered.insert(device.uuid)
      ConnectIQ.sharedInstance().register(forDeviceEvents: device, delegate: self)
      let app = IQApp(uuid: kWatchAppId, store: kWatchAppId, device: device)
      apps[device.uuid] = app
      ConnectIQ.sharedInstance().register(forAppMessages: app, delegate: self)
    }
    statuses[device.uuid] = ConnectIQ.sharedInstance().getDeviceStatus(device).rawValue
  }

  private func pump(_ id: UUID) {
    guard !sending.contains(id), var queue = queues[id], !queue.isEmpty, let app = apps[id] else { return }
    let message = queue.removeFirst()
    queues[id] = queue
    sending.insert(id)
    ConnectIQ.sharedInstance().sendMessage(message, to: app, progress: { _, _ in }, completion: { [weak self] result in
      guard let self else { return }
      self.sending.remove(id)
      if result.rawValue != 0 {
        self.onEvent?("onError", ["message": "Couldn't reach the watch: \(NSStringFromSendMessageResult(result) ?? "unknown error")"])
      }
      self.pump(id)
    })
  }

  @objc(deviceStatusChanged:status:)
  func deviceStatusChanged(_ device: IQDevice!, status: IQDeviceStatus) {
    guard let device else { return }
    statuses[device.uuid] = status.rawValue
    if status.rawValue != kConnected {
      queues[device.uuid] = []
      sending.remove(device.uuid)
    } else {
      // Just (re)connected: bring the watch up to date without waiting for it to ask.
      reply(lastState, to: device.uuid)
    }
    emitDevices()
  }

  @objc(receivedMessage:fromApp:)
  func receivedMessage(_ message: Any!, from app: IQApp!) {
    guard let dict = message as? [String: Any] else { return }
    if let device = app?.device, statuses[device.uuid] != kConnected {
      // It just talked to us, so it's connected whatever the last status event said.
      statuses[device.uuid] = kConnected
      emitDevices()
    }
    if (dict["t"] as? String) == "hello", let device = app?.device {
      reply(lastState, to: device.uuid)
    }
    onEvent?("onMessage", ["device": app?.device?.uuid.uuidString ?? "", "message": dict])
  }

  @objc(needsToInstallConnectMobile)
  func needsToInstallConnectMobile() {
    onEvent?("onError", ["message": "Install the Garmin Connect app from the App Store first, then link your watch."])
    ConnectIQ.sharedInstance().showAppStoreForConnectMobile()
  }

  private func emitDevices() {
    onEvent?("onDevices", ["devices": deviceList()])
  }

  /* ---------- persistence ---------- */

  private var storeURL: URL {
    let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
    return dir.appendingPathComponent("garmin-devices")
  }

  private func saveDevices() {
    do {
      try FileManager.default.createDirectory(at: storeURL.deletingLastPathComponent(), withIntermediateDirectories: true)
      let data = try NSKeyedArchiver.archivedData(withRootObject: devices as NSArray, requiringSecureCoding: true)
      try data.write(to: storeURL, options: .atomic)
    } catch {
      onEvent?("onError", ["message": "Couldn't save the linked watch: \(error.localizedDescription)"])
    }
  }

  private func loadDevices() -> [IQDevice] {
    guard let data = try? Data(contentsOf: storeURL) else { return [] }
    let classes: [AnyClass] = [NSArray.self, IQDevice.self, NSString.self, NSUUID.self]
    let list = try? NSKeyedUnarchiver.unarchivedObject(ofClasses: classes, from: data)
    return (list as? [IQDevice]) ?? []
  }

  /// The watch understands numbers best as whole numbers: JS sends every number as a double.
  private func sanitize(_ value: [String: Any]) -> [String: Any] {
    var out: [String: Any] = [:]
    for (k, v) in value {
      if let b = v as? Bool, CFGetTypeID(v as CFTypeRef) == CFBooleanGetTypeID() {
        out[k] = NSNumber(value: b)
      } else if let d = v as? Double, d.rounded() == d, abs(d) < 2_000_000_000 {
        out[k] = NSNumber(value: Int32(d))
      } else if let nested = v as? [String: Any] {
        out[k] = sanitize(nested)
      } else if v is NSNull {
        continue
      } else {
        out[k] = v
      }
    }
    return out
  }
}

#else

/// Built without Garmin's SDK (run app/scripts/fetch-garmin-sdk.sh to add it): the watch link is off.
final class GarminManager: NSObject {
  static let shared = GarminManager()
  static let isSupported = false
  var onEvent: ((String, [String: Any]) -> Void)?
  var hasSavedDevices: Bool { false }
  func setUp() {}
  func selectDevices() {}
  func handle(url: URL) -> Bool { false }
  func forgetDevices() {}
  func deviceList() -> [[String: Any]] { [] }
  @discardableResult func send(_ message: [String: Any]) -> Int { 0 }
}

#endif

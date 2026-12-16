# KineticCoach for Garmin watches

A Connect IQ watch app that works as a remote for the KineticCoach workout player on your phone:

- **See** the step (WORK / REST / GET READY), the exercise, the countdown or rep count, the set number and your heart rate.
- **Control** the workout from your wrist: set done, pause / resume, skip, back, +15 s rest, end workout.
- **Log** the set: change the weight and reps from the watch (menu → *Weight & reps*). The phone saves what the watch sets.
- **Feel** it: a firm buzz when a new step starts, a short tick for each rep the camera counts, and a double buzz with the cue on screen ("Knees out") when the camera sees a form problem.
- **Heart rate** from the watch is sent to the phone every 5 seconds.
- **Demo mode** fakes a short workout so you can try the screen and buttons without a phone.

> **Status:** the watch app compiles (Connect IQ SDK 9.3, strict type checking) for every watch in the manifest and starts in the simulator. The iPhone side compiles too. Neither has been tried on a real watch yet. To use it, install the watch app (below), then set up the phone (see *Garmin watch (iPhone)* in the main README) and link the watch in **Settings → Garmin watch**. You can try **Demo** from the watch menu without a phone.

## Buttons

| Watch control | What it does |
|---|---|
| **START** (or tap the screen) | During a rep set: **set done**. Otherwise: **pause / resume** |
| **DOWN** (or swipe up) | Skip to the next step |
| **UP** (or swipe down) | Back to the previous step |
| **MENU** (hold UP; on touch watches, hold the screen or the lower button) | Weight & reps (during a set), Pause/Resume, +15 s rest, Skip, End workout, Demo |
| *In Weight & reps* | UP / DOWN: ±2.5 kg or ±1 rep. START: weight → reps → save. BACK: cancel. |
| **BACK** | Leave the app. The workout keeps running on the phone. |

## Files

```
watch/garmin/
  manifest.xml          app id, supported watches, permissions (Communications, Sensor)
  monkey.jungle         build file
  source/
    KineticCoachApp.mc  app entry point
    Session.mc          workout state, phone messages, heart rate, demo mode
    WorkoutView.mc      the screen
    WorkoutDelegate.mc  buttons, menu, "End workout?" confirmation
    SetEditView.mc      the Weight & reps editor
  resources/            app name and launcher icon (60 px)
  resources-<watch>/    launcher icon in other sizes (40, 56, 65, 70 px)
  store/                store icon (500 px)
  tools/make_icon.py    redraws all icons: python3 tools/make_icon.py .
```

---

## Deploying it, step by step

### 1. One-time setup on your Mac

1. **Garmin developer account.** Sign in or create one at <https://developer.garmin.com/> (your normal Garmin Connect login works).
2. **Install the Connect IQ SDK Manager.** Download it from <https://developer.garmin.com/connect-iq/sdk/>, open the `.dmg` and drag it to Applications.
3. **Download an SDK and your watch.** Open *Connect IQ SDK Manager* and sign in.
   - On the **SDK** tab, download the latest SDK and click **Use this SDK**.
   - On the **Devices** tab, download **your watch model** (plus any others you want to test on).
4. **VS Code extension.** You already have VS Code. Open it and go to Extensions (⇧⌘X). Search for **Monkey C** and install the one published by **Garmin**.
5. **Check the install.** In VS Code, press ⇧⌘P and run **Monkey C: Verify Installation**. It should report the SDK it found.
6. **Make a developer key.** Press ⇧⌘P and run **Monkey C: Generate a Developer Key**. Save it **outside this repo**, for example in `~/.garmin/`.
   - The key signs your app. Keep a backup: store updates must be signed with the same key.
   - Never commit it.
7. **Java.** The Monkey C compiler needs Java 8 or newer. This Mac already has Java 11, so there's nothing to do.

### 2. Add your watch to the app

1. In VS Code, use **File → Open Folder…** and open `KineticCoach/watch/garmin`. Open this folder, not the repo root, so the extension finds `manifest.xml`.
2. Press ⇧⌘P and run **Monkey C: Edit Products**, then tick your watch.
   - The manifest already lists fenix 7 / 7S / 7X, epix 2, Forerunner 255 / 265 / 955 / 965, Venu 2 / 3 and vívoactive 5.
   - If your watch is one of those, there's nothing to do.

### 3. Run it in the simulator

1. Open any `.mc` file, then use **Run → Run Without Debugging** (⌃F5). If it asks for a device, pick your watch.
2. The Connect IQ simulator opens with the app running. It shows *Waiting for phone…*, and briefly *Phone not reachable*, which is expected.
3. Open the **menu**: hold UP on the simulated watch, or use the menu key the simulator shows for your model. Choose **Demo**. It runs Get ready → Squat ×2 sets (reps count up, with a "Knees out" cue on rep 3) → rests → a Plank. Try the buttons.
4. **Heart rate in the simulator:** use **Simulation → Activity Data** (or *Sensors* in some SDK versions) to feed a fake heart rate.

If the build fails, the errors appear in VS Code's **Problems** panel and the **Terminal**.

### 4. Put it on your watch (sideloading, for your own use)

1. **Build for the watch.** Press ⇧⌘P and run **Monkey C: Build for Device**. Pick your watch and an output folder (e.g. `watch/garmin/bin`). This produces a file like `garmin.prg`. Rename it `KineticCoach.prg` if you like.
2. **Connect the watch to the Mac with its USB cable.**
   - **Older watches** appear in Finder as a drive called `GARMIN`.
   - **Newer watches** (fenix 7, epix 2, Forerunner 255/265/955/965, Venu 3, …) use MTP, which macOS can't open by itself. Install the free **OpenMTP** app (<https://openmtp.ganeshrvel.com>) to browse the watch. Quit **Garmin Express** while you do this, because it grabs the connection.
3. Copy the `.prg` file into the watch's **`GARMIN/APPS`** folder.
4. Eject or disconnect the watch. It takes a few seconds to install the app.
5. On the watch, open the app list: on most models, press START (or the Activities button), scroll to the bottom and look under *Apps*. Find **KineticCoach**. You can add it to your favourites.

To update the app, build again and replace the `.prg` in `GARMIN/APPS`.

**Command-line alternative** (no VS Code). The SDK's tools are in `~/Library/Application Support/Garmin/ConnectIQ/Sdks/<sdk version>/bin`.

```bash
monkeyc -f monkey.jungle -d fr965 -o bin/KineticCoach.prg -y ~/.garmin/developer_key.der
```

```bash
connectiq
```

```bash
monkeydo bin/KineticCoach.prg fr965
```

Replace `fr965` with your watch's product id, as listed in `manifest.xml` or the SDK Manager. The first command builds the app, `connectiq` starts the simulator, and `monkeydo` runs the app in it.

### 5. Optional: Connect IQ Store

You only need the store to share the app or to install it without a cable.

1. Press ⇧⌘P and run **Monkey C: Export Project**. This produces a `.iq` package with all supported watches.
2. Go to <https://apps.garmin.com/developer/> → **Upload an App**. Upload the `.iq`, fill in the description and screenshots, and choose **Beta app** to keep it private to your own account while testing.
3. Garmin reviews public releases, usually within a few days. After that, it installs from the Connect IQ app on your phone.

### Troubleshooting

| Problem | Fix |
|---|---|
| *Phone not reachable* | The **Garmin Connect** app must be installed and running on the phone, and the watch must show as connected there. Until the KineticCoach phone side is built, this message is expected. |
| App doesn't appear on the watch | Check that the `.prg` was built for *your* model and is in `GARMIN/APPS` (not a subfolder). Restart the watch. |
| "Device not found" when building | Download that watch in the **SDK Manager** (Devices tab), then run **Edit Products** again. |
| Can't see the watch on the Mac | Use OpenMTP, quit Garmin Express, and try another USB port or cable. |

---

## Message format (for the phone side)

The phone talks to the watch through Garmin's **Connect IQ Mobile SDK**, using the app id in `manifest.xml` (`b187fefc28204e44b43051d7f2b83be6`). Messages are dictionaries.

**Phone → watch**

```
{ t: "state", phase: "work" | "rest" | "prep" | "active" | "done" | "idle",
  workout: "Lower A", name: "Squat", next: "Lunge",
  set: 1, sets: 4, mode: "reps" | "time", target: 8,
  reps: 3,            // counted so far; -1 when nothing counts them (camera off): the watch shows the target
  remaining: 42,      // seconds left in a timed step; -1 for a rep set
  elapsed: 17,        // seconds into a rep set
  paused: false,
  kg10: 600,          // weight to log, in tenths of a kg (60 kg)
  logReps: 8 }        // reps to log; -1 for timed sets

{ t: "cue", text: "Knees out" }     // form problem: the watch buzzes twice and shows the cue
```

Send `state` whenever something changes: a new step, a rep counted, pause/resume, +15 s. Don't send it every second, because the watch counts down by itself from `remaining`. Also send it whenever the watch says `hello`.

**Watch → phone**

```
{ t: "hello" }                                                  // watch app opened: send the current state
{ t: "cmd", cmd: "done" | "pause" | "resume" | "skip" | "back" | "add15" | "end" }
{ t: "hr", bpm: 128 }                                           // every 5 s while it changes
{ t: "set", kg10: 625, reps: 8 }                                // weight / reps changed on the watch
```

In the player, the commands map to: `done` = ✓ Set done, `skip` = Skip, `back` = Back, `pause`/`resume` = Pause/Resume, `add15` = +15s rest, `end` = End workout.

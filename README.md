# KineticCoach

A fitness app for creating, sharing and running workouts, with a timed player and voice coaching.
One codebase (Expo / React Native) runs in the **browser**, on **Android** and on **iOS**.

The product plan is in `UserStoryMap.drawio` (Users, Partners, Hardware tracks).
This first version covers the app side; sensor-driven coaching comes later.

## What works today

- **Exercise library**: 30+ built-in exercises with search and category filters, plus your own custom exercises.
- **Workout builder**: pick exercises, then set sets, reps or duration, weight, **rest between sets** and **rest after each exercise**. Reorder or remove exercises. Shows the estimated total time and rest time.
- **Navigation**: a bottom tab bar (Home, Workouts, Plans, Pilates, Yoga, Progress, Settings), plus a home icon in the header of every inner screen.
- **Home**: weight lifted this week and overall, a two-week calendar of upcoming workouts (scheduled, done, missed) and a short preview of the selected day's workout with a Start button.
- **Plans**: a plan is an ordered list of workouts, one per training day; a 4-workout plan is 4 days a week. When you start a plan you pick exactly that many weekdays, and the workouts are assigned to them in order. A 4-day Upper/Lower split is included.
- **Pilates**: its own tab with 24 mat Pilates exercises (tap one for how to do it), six ready-made sessions from beginner to advanced, and two weekly plans (3 and 4 days). Adding a session or plan saves your own copy.
- **Animated demos** (▶ How to) for every built-in exercise, in the library, workouts and the player.
- **Yoga**: its own tab with 28 poses, six sessions from beginner to advanced (basics, morning, bedtime, hips and hamstrings, warrior flow, power yoga) and two weekly plans (3 and 4 days). Poses are held for time; one-sided poses have a set for each side.
- **Workout player**: get-ready countdown, then work and rest phases that move on by themselves. Timed sets count down; rep sets wait for **✓ Set done**. You can pause, go back, skip, or add 15 s to a rest. The screen stays on. A segmented progress bar shows the exact set you're on and which exercises are left.
- **Set logging**: enter the weight and reps you actually did for every set. The next set starts with the same values. If you end a workout early, the sets you logged are kept, but the day isn't ticked off.
- **Progress**: every exercise you've done, with a trend badge. Each exercise has a chart and a comparison with about three weeks earlier ("3 weeks ago you did 100 kg, now 110 kg (+10 %). Good progress!"), plus best weight, estimated 1-rep max and total lifted.
- **Form check (browser, beta)**: live pose tracking with MediaPipe Pose Landmarker (lite model, on-device, GPU). Problems are shown and spoken within about 0.15–0.2 s; side-on and front-on views are detected automatically, and only the checks that view can judge are run.
  - **Squat**: reps, range of motion and depth (deep / parallel / half / shallow); knees caving in, leaning too far forward, heels lifting, shifting sideways; tempo (lower in about 2 s or more, rise explosively in about 1 s or less).
  - **Bicep curl**: reps and range (straight arm at the bottom, full squeeze at the top); elbows drifting forward and swinging the body (side-on), elbows flaring and shrugging (front-on); tempo (lift in about 1–1.5 s, lower in about 2 s or more). Facing the camera, both arms are tracked: curling both together counts one rep, and alternating curls are counted per arm.
  - **How-to guide** for each exercise (the **How?** button): an animated correct rep, side-on or front-on, with the phase, a spoken tempo count and the live joint angle, plus the exact targets the checker uses. A test checks that the guide's rep scores 100 in the checker.
  - **In a workout**: before the workout starts you choose *Camera on* or *Camera off* (the choice is remembered for next time), and the **📷** button in the player turns it on or off at any point. With the camera on, it counts each rep and fills in the Reps field, gives live cues, and shows what's coming next during rests. Each set's reps are saved to your form-check history. Try it without a camera with `/play/<workout id>?demo=1`.
  - On its own: open it from Home, the Workouts tab, or "📷 Check form" on a squat or curl in a workout. `/form-check?demo=1&exercise=squat|bicep-curl` plays simulated reps without a camera.
- **Voice commands** (can be turned off): announces each set ("Set 2 of 3. 10 Squat. Go!"), each rest and what comes next, "Halfway" on long sets, "10 seconds" on long rests and a 3-2-1 countdown.
- **Nutrition**: open it from the card on Home. Log what you ate per day under breakfast, lunch, dinner or snacks, with an optional amount, calories, protein, carbs and fat. Pick from about 40 common foods (chicken, rice, potatoes, broccoli…) and the values (from USDA FoodData Central) are calculated from the amount, or type your own. Shows the day's totals; foods you logged before can be picked again to fill in the form, and you can go back to earlier days. Save foods you eat together as a **meal** (from scratch, or from what you logged) and log them all in one tap.
- **Sharing**: workouts and whole plans become a link (`/import?code=…`); opening it shows a preview and a button to save it. No server needed. On phones the system share sheet is used.
- Data is stored on the device (AsyncStorage).
- **Garmin watch remote** (iPhone app, beta): a Connect IQ watch app (`watch/garmin`) shows the step, timer, reps, form cues and heart rate, and its buttons work the player: START = set done / pause, DOWN = skip, UP = back, menu = +15 s rest or end workout. Link the watch in **Settings → Garmin watch**. Setup steps are below, and watch install steps are in [watch/garmin/README.md](watch/garmin/README.md).

## Run it

Requires Node.js (installed with `brew install node`).

```bash
cd app
npm install
npm run web        # browser at http://localhost:8081
npm run ios        # needs Xcode + iOS simulator, or scan the QR code with Expo Go
npm run android    # needs Android Studio emulator, or Expo Go on a phone
```

For app-store builds use EAS: `npx eas-cli@latest build -p ios|android`.

## Code layout (`app/src`)

| Path | Purpose |
| --- | --- |
| `app/(tabs)/` | Tab screens: Home (`index`), Workouts, Plans, Pilates, Yoga, Progress, Settings |
| `app/` | Other screens (Expo Router): `workout/[id]`, `edit/[id]`, `play/[id]`, `plan/[id]`, `plan-edit/[id]`, `exercise/[id]`, exercises, import |
| `lib/types.ts` | Data model: Exercise, Workout, Plan, Schedule, LoggedSet, CompletedSession, Settings |
| `lib/plan.ts` | Turns a workout into the ordered list of work, rest and prep steps the player walks through |
| `lib/calendar.ts` | Which workout falls on which day, based on the plan and chosen weekdays |
| `lib/stats.ts` | Volume lifted, per-exercise history, and the three-week progression comparison |
| `lib/pose/` | Exercise analyzers (`squatAnalyzer.ts`, `curlAnalyzer.ts`, shared `analyzer.ts`), the exercise registry (`exercises.ts`), landmark geometry, and a simulator for tests and demos |
| `components/pose/` | `PoseCamera.web.tsx` (camera + MediaPipe + skeleton overlay); `PoseCamera.tsx` native placeholder |
| `scripts/test-*.ts` | Analyzer tests on simulated squats and curls: `npm run test:pose` |
| `lib/voice.ts` | Text-to-speech wrapper; future sensor cues will go through it too |
| `lib/pilates.ts` | Pilates sessions and plans (the exercises are in `lib/exercises.ts`) |
| `lib/yoga.ts` | Yoga sessions and plans; `lib/mat.ts` holds the helpers it shares with Pilates, `components/MatTab.tsx` the shared tab screen |
| `lib/nutrition.ts` | Food log helpers: day keys, totals, recent foods (screens: `app/nutrition.tsx`, `app/food/[id].tsx`, `app/meal/[id].tsx`) |
| `lib/foods.ts` | Built-in common foods with nutrition values from USDA FoodData Central, and scaling them to an amount |
| `lib/share.ts` | Encodes and decodes workouts and plans in share links |
| `lib/store.tsx` | State and on-device storage |
| `components/` | UI kit, exercise library or picker, progress bar, progress chart |

## Next steps (from the story map)

- Accounts plus a backend, so workouts can be shared publicly and synced across devices
- Form check in the iOS/Android apps: a native camera with MediaPipe pose (needs a development build), feeding the same analyzers
- Form check during a workout's squat and curl sets, saving each rep's form data to the session
- Analyzers for more exercises (push-up, lunge, deadlift): add an analyzer and an entry in `lib/pose/exercises.ts`
- Partner flow: video explanations and recorded audio cues per exercise
- Hardware: connect sensors, rep counting and movement evaluation driving the voice coach

## Garmin watch (iPhone)

The phone side lives in `app/modules/kinetic-garmin` (native iOS module) and `app/src/lib/garmin.ts`. It talks to the watch through Garmin's Connect IQ Mobile SDK, which isn't on npm or CocoaPods, so it's downloaded once:

1. **Get Garmin's SDK.** This downloads `ConnectIQ.xcframework` from Garmin's GitHub (github.com/garmin/connectiq-companion-app-sdk-ios) into `app/modules/kinetic-garmin/ios/Frameworks`, which git ignores:

   ```bash
   cd app && sh scripts/fetch-garmin-sdk.sh
   ```

2. **Rebuild the iOS project.** This applies the Info.plist entries the SDK needs: the `kineticcoach-ciq` return URL, `gcm-ciq` in the URL query list, Bluetooth permission, and Bluetooth background mode.

   ```bash
   cd app && npx expo prebuild -p ios --clean
   ```

   ```bash
   cd app && npx expo run:ios --device
   ```

   The Garmin link only works on a real iPhone. The SDK talks Bluetooth, and Garmin Connect isn't available in the Simulator.
3. **Install the watch app** on your watch: see [watch/garmin/README.md](watch/garmin/README.md).
4. **Link the watch.** On the iPhone, the **Garmin Connect** app must be installed with your watch paired. In KineticCoach go to **Settings → Garmin watch → Link Garmin watch**. Garmin Connect opens; pick your watch, and it returns to KineticCoach. The first time, iOS asks for Bluetooth access.
5. **Start a workout.** Open the KineticCoach app on the watch. It shows the current step and follows the phone. Pressing START on the watch while the phone shows the start screen begins the workout.

Without step 1 the app still builds and runs. Settings then says Garmin support isn't included in this build. Android and the web version don't have the Garmin link yet.

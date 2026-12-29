import Toybox.Attention;
import Toybox.Communications;
import Toybox.Lang;
import Toybox.Sensor;
import Toybox.System;
import Toybox.WatchUi;

// Everything the watch knows about the workout running on the phone, plus the link to the phone.
//
// Phone -> watch messages (dictionaries):
//   { "t" => "state", "phase" => "work"|"rest"|"prep"|"active"|"done"|"idle",
//     "workout" => String, "name" => String, "next" => String,
//     "set" => Number, "sets" => Number,
//     "mode" => "reps"|"time", "target" => Number (target reps), "reps" => Number (reps so far),
//     "remaining" => Number (seconds left in a timed step, -1 if none),
//     "elapsed" => Number (seconds into a rep set), "paused" => Boolean or 0/1,
//     "kg10" => Number (weight to log, tenths of a kg), "logReps" => Number (reps to log, -1 for timed sets) }
//   { "t" => "cue", "text" => String }   form problem: vibrate and show it
//
// Watch -> phone messages:
//   { "t" => "hello" }                    on start: ask the phone for the current state
//   { "t" => "cmd", "cmd" => "done"|"pause"|"resume"|"skip"|"back"|"add15"|"end" }
//   { "t" => "hr", "bpm" => Number }       heart rate, every 5 s while it changes
//   { "t" => "set", "kg10" => Number, "reps" => Number }   weight/reps changed on the watch
class Session {
    // Workout state as last sent by the phone (or the demo).
    var phase as String = "idle";
    var workout as String = "";
    var name as String = "";
    var nextName as String = "";
    var setNumber as Number = 0;
    var sets as Number = 0;
    var mode as String = "reps";
    var target as Number = 0;
    var reps as Number = 0;
    var remaining as Number = -1;
    var elapsed as Number = 0;
    var paused as Boolean = false;
    // What gets logged for this set (the phone prefills it from last time).
    var kg10 as Number = 0;
    var logReps as Number = -1;

    // When the last state arrived (System.getTimer ms), so the watch can count down on its own.
    var stateAt as Number = 0;
    var heardFromPhone as Boolean = false;

    // A short message across the middle of the screen (form cue, or "Phone not reachable").
    var banner as String? = null;
    var bannerBad as Boolean = true;
    var bannerUntil as Number = 0;

    var heartRate as Number? = null;
    var demo as Boolean = false;

    private var _lastHrSent as Number? = null;
    private var _lastHrAt as Number = 0;
    private var _demoSteps as Array = [];
    private var _demoIndex as Number = 0;

    function initialize() {
    }

    function start() as Void {
        if (Communications has :registerForPhoneAppMessages) {
            Communications.registerForPhoneAppMessages(method(:onPhoneMessage));
        }
        if (Sensor has :setEnabledSensors) {
            Sensor.setEnabledSensors([Sensor.SENSOR_HEARTRATE]);
            Sensor.enableSensorEvents(method(:onSensor));
        }
        _lastHelloAt = System.getTimer();
        send({ "t" => "hello" });
    }

    function stop() as Void {
        if (Sensor has :enableSensorEvents) {
            Sensor.enableSensorEvents(null);
        }
    }

    /* ---------- live values ---------- */

    // Seconds left in a timed step, counted down locally between phone updates.
    function secondsLeft() as Number {
        if (remaining < 0) {
            return -1;
        }
        if (paused) {
            return remaining;
        }
        var left = remaining - sinceState();
        return left < 0 ? 0 : left;
    }

    // Seconds into a rep set, counted up locally between phone updates.
    function secondsIn() as Number {
        return paused ? elapsed : elapsed + sinceState();
    }

    function isRepSet() as Boolean {
        return phase.equals("work") && mode.equals("reps");
    }

    function showBanner(text as String, bad as Boolean, ms as Number) as Void {
        banner = text;
        bannerBad = bad;
        bannerUntil = System.getTimer() + ms;
    }

    function bannerText() as String? {
        return (banner != null && System.getTimer() < bannerUntil) ? banner : null;
    }

    private function sinceState() as Number {
        return (System.getTimer() - stateAt) / 1000;
    }

    /* ---------- commands from the buttons ---------- */

    function command(cmd as String) as Void {
        if (demo) {
            demoCommand(cmd);
        } else {
            send({ "t" => "cmd", "cmd" => cmd });
        }
        if (Attention has :vibrate) {
            Attention.vibrate([new Attention.VibeProfile(40, 60)]);
        }
    }

    // START: finish a rep set; otherwise pause or resume.
    function primary() as Void {
        if (isRepSet() && !paused) {
            command("done");
        } else if (phase.equals("work") || phase.equals("rest") || phase.equals("prep") || phase.equals("active")) {
            command(paused ? "resume" : "pause");
        }
    }

    function primaryLabel() as String {
        if (isRepSet() && !paused) {
            return "START: set done";
        }
        if (phase.equals("idle") || phase.equals("done")) {
            return "";
        }
        return paused ? "START: resume" : "START: pause";
    }

    /* ---------- weight and reps ---------- */

    function canEditSet() as Boolean {
        return phase.equals("work");
    }

    // The reps to show: what the phone will log (it follows the camera's count), else the count, else the target.
    function repsToLog() as Number {
        if (logReps >= 0) {
            return logReps;
        }
        return reps >= 0 ? reps : target;
    }

    function setLog(newKg10 as Number, newReps as Number) as Void {
        kg10 = newKg10;
        if (isRepSet()) {
            logReps = newReps;
        }
        if (!demo) {
            send({ "t" => "set", "kg10" => newKg10, "reps" => isRepSet() ? newReps : -1 });
        }
        if (Attention has :vibrate) {
            Attention.vibrate([new Attention.VibeProfile(40, 60)]);
        }
    }

    function kgText(value as Number) as String {
        var whole = value / 10;
        var tenth = value % 10;
        return (tenth == 0 ? whole.toString() : whole + "." + tenth) + " kg";
    }

    /* ---------- phone link ---------- */

    function send(data as Dictionary<Communications.TransmitKeyType, Communications.TransmitType>) as Void {
        if (!(Communications has :transmit)) {
            return;
        }
        Communications.transmit(data, {}, new PhoneListener(self));
    }

    // Until the phone answers, say hello again every 10 s: the phone app may open (or get
    // linked) after the watch app.
    private var _lastHelloAt as Number = 0;

    function helloTick() as Void {
        if (heardFromPhone || demo) {
            return;
        }
        var now = System.getTimer();
        if (now - _lastHelloAt >= 10000) {
            _lastHelloAt = now;
            send({ "t" => "hello" });
        }
    }

    function onSendFailed() as Void {
        if (!demo) {
            showBanner("Phone not reachable", true, 2500);
            WatchUi.requestUpdate();
        }
    }

    function onPhoneMessage(msg as Communications.PhoneAppMessage) as Void {
        if (!(msg.data instanceof Dictionary)) {
            return;
        }
        var data = msg.data as Dictionary<String, Object?>;
        heardFromPhone = true;
        if (demo) {
            demo = false; // a real workout on the phone takes over from the demo
        }
        var type = str(data["t"], "");
        if (type.equals("cue")) {
            var text = data["text"];
            showBanner(text instanceof String ? text : "Check form", true, 2500);
            if (Attention has :vibrate) {
                Attention.vibrate([new Attention.VibeProfile(100, 250), new Attention.VibeProfile(0, 120), new Attention.VibeProfile(100, 250)]);
            }
        } else if (type.equals("state")) {
            applyState(data);
        }
        WatchUi.requestUpdate();
    }

    private function applyState(d as Dictionary<String, Object?>) as Void {
        var oldPhase = phase;
        var oldReps = reps;
        phase = str(d["phase"], "idle");
        workout = str(d["workout"], "");
        name = str(d["name"], "");
        nextName = str(d["next"], "");
        setNumber = num(d["set"], 0);
        sets = num(d["sets"], 0);
        mode = str(d["mode"], "reps");
        target = num(d["target"], 0);
        reps = num(d["reps"], 0);
        remaining = num(d["remaining"], -1);
        elapsed = num(d["elapsed"], 0);
        kg10 = num(d["kg10"], 0);
        logReps = num(d["logReps"], -1);
        var p = d["paused"];
        paused = (p instanceof Boolean && p) || (p instanceof Number && p != 0);
        stateAt = System.getTimer();

        // A new step: a firm buzz, so you know without looking.
        if (!phase.equals(oldPhase) && (Attention has :vibrate)) {
            Attention.vibrate([new Attention.VibeProfile(80, 400)]);
        } else if (reps > oldReps && (Attention has :vibrate)) {
            Attention.vibrate([new Attention.VibeProfile(30, 80)]);
        }
    }

    /* ---------- heart rate ---------- */

    function onSensor(info as Sensor.Info) as Void {
        heartRate = info.heartRate;
        var now = System.getTimer();
        if (!demo && heartRate != null && heartRate != _lastHrSent && now - _lastHrAt >= 5000
            && !phase.equals("idle") && !phase.equals("done")) {
            _lastHrSent = heartRate;
            _lastHrAt = now;
            send({ "t" => "hr", "bpm" => heartRate });
        }
    }

    /* ---------- demo (no phone needed: for the simulator and trying the buttons) ---------- */

    function startDemo() as Void {
        demo = true;
        workout = "Demo workout";
        // [phase, name, set, sets, mode, target or seconds, next]
        _demoSteps = [
            ["prep", "Squat", 0, 0, "reps", 10, "Squat"],
            ["work", "Squat", 1, 2, "reps", 8, "Squat"],
            ["rest", "Rest", 0, 0, "reps", 45, "Squat"],
            ["work", "Squat", 2, 2, "reps", 8, "Plank"],
            ["rest", "Rest", 0, 0, "reps", 60, "Plank"],
            ["work", "Plank", 1, 1, "time", 45, ""]
        ];
        _demoIndex = 0;
        demoLoad();
    }

    // Called every second by the view's timer: fake rep counting and step timers.
    function demoTick() as Void {
        if (!demo || paused) {
            return;
        }
        if (isRepSet()) {
            var r = secondsIn() / 3;
            if (r > reps && r <= target) {
                reps = r;
                if (reps == 3) {
                    showBanner("Knees out", true, 2000);
                }
            }
        } else if (remaining >= 0 && secondsLeft() <= 0) {
            demoGo(_demoIndex + 1);
        }
    }

    private function demoCommand(cmd as String) as Void {
        if (cmd.equals("done") || cmd.equals("skip")) {
            demoGo(_demoIndex + 1);
        } else if (cmd.equals("back")) {
            demoGo(_demoIndex > 0 ? _demoIndex - 1 : 0);
        } else if (cmd.equals("pause")) {
            remaining = secondsLeft();
            elapsed = secondsIn();
            paused = true;
        } else if (cmd.equals("resume")) {
            paused = false;
            stateAt = System.getTimer();
        } else if (cmd.equals("add15") && phase.equals("rest")) {
            remaining = secondsLeft() + 15;
            stateAt = System.getTimer();
        } else if (cmd.equals("end")) {
            demo = false;
            phase = "idle";
        }
    }

    private function demoGo(i as Number) as Void {
        if (i >= _demoSteps.size()) {
            phase = "done";
            remaining = -1;
            return;
        }
        _demoIndex = i;
        demoLoad();
    }

    private function demoLoad() as Void {
        var s = _demoSteps[_demoIndex] as Array;
        phase = s[0] as String;
        name = s[1] as String;
        setNumber = s[2] as Number;
        sets = s[3] as Number;
        mode = s[4] as String;
        var n = s[5] as Number;
        nextName = s[6] as String;
        var counted = phase.equals("work") && mode.equals("reps");
        target = counted ? n : 0;
        remaining = counted ? -1 : n;
        reps = 0;
        logReps = -1;
        if (kg10 == 0 && counted) {
            kg10 = 400; // the demo squats at 40 kg
        }
        elapsed = 0;
        paused = false;
        stateAt = System.getTimer();
        if (Attention has :vibrate) {
            Attention.vibrate([new Attention.VibeProfile(80, 400)]);
        }
    }

    /* ---------- helpers ---------- */

    private function str(v as Object?, def as String) as String {
        return v instanceof String ? v : def;
    }

    private function num(v as Object?, def as Number) as Number {
        if (v instanceof Number) {
            return v;
        }
        if (v instanceof Float) {
            return v.toNumber();
        }
        if (v instanceof Long) {
            return v.toNumber();
        }
        if (v instanceof Double) {
            return v.toNumber();
        }
        return def;
    }
}

// Reports when a message to the phone couldn't be delivered.
class PhoneListener extends Communications.ConnectionListener {
    private var _session as Session;

    function initialize(session as Session) {
        Communications.ConnectionListener.initialize();
        _session = session;
    }

    function onComplete() as Void {
    }

    function onError() as Void {
        _session.onSendFailed();
    }
}

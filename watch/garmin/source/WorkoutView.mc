import Toybox.Graphics;
import Toybox.Lang;
import Toybox.System;
import Toybox.Timer;
import Toybox.WatchUi;

// The one screen of the app: what step you're on, the timer or rep count, and what START does.
// Colours match the phone's player: orange = work, blue = rest, purple = get ready / active rest.
class WorkoutView extends WatchUi.View {
    const WORK = 0xFF5A1F;
    const REST = 0x2F7CF6;
    const PREP = 0x8A5CF6;
    const DONE = 0x16A34A;
    const IDLE = 0x111111;
    const BAD = 0xD32F2F;

    private var _session as Session;
    private var _timer as Timer.Timer?;

    function initialize(session as Session) {
        View.initialize();
        _session = session;
    }

    function onShow() as Void {
        var t = new Timer.Timer();
        t.start(method(:onTick), 1000, true);
        _timer = t;
    }

    function onHide() as Void {
        var t = _timer;
        if (t != null) {
            t.stop();
        }
        _timer = null;
    }

    function onTick() as Void {
        _session.demoTick();
        _session.helloTick();
        WatchUi.requestUpdate();
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        var s = _session;
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;

        dc.setColor(Graphics.COLOR_WHITE, background(s.phase));
        dc.clear();
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);

        if (s.phase.equals("idle")) {
            drawFit(dc, cx, h * 30 / 100, "KineticCoach", [Graphics.FONT_MEDIUM, Graphics.FONT_SMALL]);
            dc.drawText(cx, h * 48 / 100, Graphics.FONT_XTINY, s.heardFromPhone ? "Start a workout" : "Waiting for phone...", Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
            dc.drawText(cx, h * 58 / 100, Graphics.FONT_XTINY, "on your phone", Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
            dc.drawText(cx, h * 76 / 100, Graphics.FONT_XTINY, "MENU: demo", Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
            drawBanner(dc, w, h);
            return;
        }

        if (s.phase.equals("done")) {
            drawFit(dc, cx, h * 40 / 100, "Workout done!", [Graphics.FONT_MEDIUM, Graphics.FONT_SMALL]);
            dc.drawText(cx, h * 58 / 100, Graphics.FONT_XTINY, "Great job", Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
            return;
        }

        // Top: the step, plus PAUSED.
        var label = phaseLabel(s.phase);
        if (s.paused) {
            label = label + " - PAUSED";
        }
        dc.drawText(cx, h * 17 / 100, Graphics.FONT_XTINY, label, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);

        // The exercise being done now (or coming next during rests).
        var title = s.phase.equals("work") || s.phase.equals("active") ? s.name : "Next: " + s.nextName;
        drawFit(dc, cx, h * 31 / 100, title, [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY]);

        // Middle: the reps to log during rep sets, otherwise the countdown.
        var big;
        var under = "";
        if (s.isRepSet()) {
            big = s.repsToLog().toString();
            under = (s.target > 0 ? "of " + s.target + " reps" : "reps") + " - " + clock(s.secondsIn());
        } else {
            big = clock(s.secondsLeft());
        }
        dc.drawText(cx, h * 50 / 100, Graphics.FONT_NUMBER_HOT, big, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
        if (!under.equals("")) {
            drawFit(dc, cx, h * 65 / 100, under, [Graphics.FONT_XTINY]);
        }

        // The set and the weight to log.
        if (s.phase.equals("work") && s.sets > 0) {
            var setText = "Set " + s.setNumber + " of " + s.sets;
            if (s.kg10 > 0) {
                setText = setText + " - " + s.kgText(s.kg10);
            }
            drawFit(dc, cx, h * 74 / 100, setText, [Graphics.FONT_XTINY]);
        }

        // Bottom: heart rate and what START does.
        var bottom = s.primaryLabel();
        if (s.heartRate != null) {
            bottom = "HR " + s.heartRate + (bottom.equals("") ? "" : "   " + bottom);
        }
        dc.drawText(cx, h * 84 / 100, Graphics.FONT_XTINY, bottom, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
        if (s.demo) {
            dc.drawText(cx, h * 92 / 100, Graphics.FONT_XTINY, "DEMO", Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
        }

        drawBanner(dc, w, h);
    }

    // A form cue or connection problem across the middle of the screen.
    private function drawBanner(dc as Graphics.Dc, w as Number, h as Number) as Void {
        var text = _session.bannerText();
        if (text == null) {
            return;
        }
        var top = h * 42 / 100;
        var height = h * 20 / 100;
        dc.setColor(_session.bannerBad ? BAD : DONE, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, top, w, height);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, w / 2, top + height / 2, text, [Graphics.FONT_MEDIUM, Graphics.FONT_SMALL, Graphics.FONT_TINY]);
    }

    // Draws text centred, in the biggest of the given fonts that fits the screen width.
    private function drawFit(dc as Graphics.Dc, x as Number, y as Number, text as String, fonts as Array) as Void {
        var maxWidth = dc.getWidth() * 85 / 100;
        var font = fonts[fonts.size() - 1];
        for (var i = 0; i < fonts.size(); i++) {
            if (dc.getTextWidthInPixels(text, fonts[i] as Graphics.FontType) <= maxWidth) {
                font = fonts[i];
                break;
            }
        }
        dc.drawText(x, y, font as Graphics.FontType, text, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }

    private function background(phase as String) as Number {
        if (phase.equals("work")) {
            return WORK;
        }
        if (phase.equals("rest")) {
            return REST;
        }
        if (phase.equals("prep") || phase.equals("active")) {
            return PREP;
        }
        if (phase.equals("done")) {
            return DONE;
        }
        return IDLE;
    }

    private function phaseLabel(phase as String) as String {
        if (phase.equals("work")) {
            return "WORK";
        }
        if (phase.equals("rest")) {
            return "REST";
        }
        if (phase.equals("active")) {
            return "ACTIVE REST";
        }
        return "GET READY";
    }

    private function clock(sec as Number) as String {
        if (sec < 0) {
            return "--";
        }
        return (sec / 60) + ":" + (sec % 60).format("%02d");
    }
}

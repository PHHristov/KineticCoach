import Toybox.Graphics;
import Toybox.Lang;
import Toybox.WatchUi;

// Change the weight (and, in a rep set, the reps) to log for the current set.
//   UP / swipe down     +2.5 kg  or  +1 rep
//   DOWN / swipe up     -2.5 kg  or  -1 rep
//   START / tap         weight -> reps -> save
//   BACK                cancel
class SetEditView extends WatchUi.View {
    const WORK = 0xFF5A1F;

    var kg10 as Number;
    var reps as Number;
    // 0 = weight, 1 = reps
    var field as Number = 0;
    var hasReps as Boolean;

    private var _session as Session;

    function initialize(session as Session) {
        View.initialize();
        _session = session;
        kg10 = session.kg10;
        reps = session.repsToLog();
        hasReps = session.isRepSet();
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var cx = w / 2;
        var center = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;

        dc.setColor(Graphics.COLOR_WHITE, WORK);
        dc.clear();
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);

        dc.drawText(cx, h * 15 / 100, Graphics.FONT_XTINY, field == 0 ? "WEIGHT" : "REPS", center);

        var value = field == 0 ? _session.kgText(kg10) : reps.toString();
        dc.drawText(cx, h * 40 / 100, Graphics.FONT_NUMBER_MEDIUM, value, center);

        // The other value, small, so you see the whole set.
        var other = "";
        if (hasReps) {
            other = field == 0 ? "x " + reps + " reps" : _session.kgText(kg10) + " x";
        }
        if (!other.equals("")) {
            dc.drawText(cx, h * 58 / 100, Graphics.FONT_TINY, other, center);
        }

        var step = field == 0 ? "2.5 kg" : "1";
        dc.drawText(cx, h * 72 / 100, Graphics.FONT_XTINY, "UP +" + step + "   DOWN -" + step, center);
        var last = field == 1 || !hasReps;
        dc.drawText(cx, h * 83 / 100, Graphics.FONT_XTINY, last ? "START: save" : "START: next", center);
    }

    function change(dir as Number) as Void {
        if (field == 0) {
            kg10 += dir * 25;
            if (kg10 < 0) {
                kg10 = 0;
            }
            if (kg10 > 10000) {
                kg10 = 10000;
            }
        } else {
            reps += dir;
            if (reps < 0) {
                reps = 0;
            }
            if (reps > 1000) {
                reps = 1000;
            }
        }
        WatchUi.requestUpdate();
    }
}

class SetEditDelegate extends WatchUi.BehaviorDelegate {
    private var _view as SetEditView;
    private var _session as Session;

    function initialize(view as SetEditView, session as Session) {
        BehaviorDelegate.initialize();
        _view = view;
        _session = session;
    }

    function onPreviousPage() as Boolean {
        _view.change(1);
        return true;
    }

    function onNextPage() as Boolean {
        _view.change(-1);
        return true;
    }

    function onSelect() as Boolean {
        if (_view.field == 0 && _view.hasReps) {
            _view.field = 1;
            WatchUi.requestUpdate();
            return true;
        }
        // Only send it if the set is still on (it may have moved on from the phone meanwhile).
        if (_session.canEditSet()) {
            _session.setLog(_view.kg10, _view.reps);
        }
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        WatchUi.requestUpdate();
        return true;
    }

    function onBack() as Boolean {
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        return true;
    }

    // Holding UP opens the menu elsewhere; here it does nothing.
    function onMenu() as Boolean {
        return true;
    }
}

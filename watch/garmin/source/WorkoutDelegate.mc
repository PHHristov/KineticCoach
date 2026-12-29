import Toybox.Lang;
import Toybox.WatchUi;

// Buttons (and taps/swipes on touch watches):
//   START / tap        set done during a rep set, otherwise pause / resume
//   DOWN / swipe up    skip to the next step
//   UP / swipe down    back to the previous step
//   MENU (hold UP)     weight & reps, pause or resume, +15 s rest, end workout, demo
//   BACK               leave the app (the workout keeps running on the phone)
class WorkoutDelegate extends WatchUi.BehaviorDelegate {
    private var _session as Session;

    function initialize(session as Session) {
        BehaviorDelegate.initialize();
        _session = session;
    }

    function onSelect() as Boolean {
        _session.primary();
        WatchUi.requestUpdate();
        return true;
    }

    function onNextPage() as Boolean {
        if (active()) {
            _session.command("skip");
            WatchUi.requestUpdate();
        }
        return true;
    }

    function onPreviousPage() as Boolean {
        if (active()) {
            _session.command("back");
            WatchUi.requestUpdate();
        }
        return true;
    }

    function onMenu() as Boolean {
        var menu = new WatchUi.Menu2({ :title => "Workout" });
        if (_session.canEditSet()) {
            var sub = _session.kgText(_session.kg10);
            if (_session.isRepSet()) {
                sub = sub + " x " + _session.repsToLog();
            }
            menu.addItem(new WatchUi.MenuItem("Weight & reps", sub, :setlog, {}));
        }
        if (active()) {
            menu.addItem(new WatchUi.MenuItem(_session.paused ? "Resume" : "Pause", null, :pause, {}));
            if (_session.phase.equals("rest")) {
                menu.addItem(new WatchUi.MenuItem("+15 s rest", null, :add15, {}));
            }
            menu.addItem(new WatchUi.MenuItem("Skip", null, :skip, {}));
            menu.addItem(new WatchUi.MenuItem("End workout", null, :end, {}));
        }
        if (!_session.heardFromPhone || _session.demo) {
            menu.addItem(new WatchUi.MenuItem(_session.demo ? "Restart demo" : "Demo", "No phone needed", :demo, {}));
        }
        WatchUi.pushView(menu, new WorkoutMenuDelegate(_session), WatchUi.SLIDE_UP);
        return true;
    }

    private function active() as Boolean {
        return !_session.phase.equals("idle") && !_session.phase.equals("done");
    }
}

class WorkoutMenuDelegate extends WatchUi.Menu2InputDelegate {
    private var _session as Session;

    function initialize(session as Session) {
        Menu2InputDelegate.initialize();
        _session = session;
    }

    function onSelect(item as WatchUi.MenuItem) as Void {
        var id = item.getId();
        if (id == :setlog) {
            var view = new SetEditView(_session);
            WatchUi.switchToView(view, new SetEditDelegate(view, _session), WatchUi.SLIDE_LEFT);
            return;
        }
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        if (id == :pause) {
            _session.command(_session.paused ? "resume" : "pause");
        } else if (id == :add15) {
            _session.command("add15");
        } else if (id == :skip) {
            _session.command("skip");
        } else if (id == :end) {
            WatchUi.pushView(new WatchUi.Confirmation("End workout?"), new EndConfirmDelegate(_session), WatchUi.SLIDE_UP);
        } else if (id == :demo) {
            _session.startDemo();
        }
        WatchUi.requestUpdate();
    }
}

class EndConfirmDelegate extends WatchUi.ConfirmationDelegate {
    private var _session as Session;

    function initialize(session as Session) {
        ConfirmationDelegate.initialize();
        _session = session;
    }

    function onResponse(response as WatchUi.Confirm) as Boolean {
        if (response == WatchUi.CONFIRM_YES) {
            _session.command("end");
        }
        return true;
    }
}

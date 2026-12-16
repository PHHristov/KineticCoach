import Toybox.Application;
import Toybox.Lang;
import Toybox.WatchUi;

class KineticCoachApp extends Application.AppBase {
    var session as Session;

    function initialize() {
        AppBase.initialize();
        session = new Session();
    }

    function onStart(state as Dictionary?) as Void {
        session.start();
    }

    function onStop(state as Dictionary?) as Void {
        session.stop();
    }

    function getInitialView() {
        return [new WorkoutView(session), new WorkoutDelegate(session)];
    }
}

function getApp() as KineticCoachApp {
    return Application.getApp() as KineticCoachApp;
}

import { MatTab } from '../../components/MatTab';
import { PILATES_EXERCISES, PILATES_SESSIONS } from '../../lib/pilates';

export default function PilatesScreen() {
  return (
    <MatTab
      type="Pilates"
      kind="pilates"
      intro="Mat Pilates: slow, controlled moves, steady breathing and a strong centre. All you need is a mat."
      sessions={PILATES_SESSIONS}
      exercises={PILATES_EXERCISES}
      exerciseWord="exercise"
    />
  );
}

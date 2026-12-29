import { MatTab } from '../../components/MatTab';
import { YOGA_EXERCISES, YOGA_SESSIONS } from '../../lib/yoga';

export default function YogaScreen() {
  return (
    <MatTab
      type="Yoga"
      kind="yoga"
      intro="Held poses and flows for strength, balance and flexibility. Move with your breath and ease out of anything that hurts."
      sessions={YOGA_SESSIONS}
      exercises={YOGA_EXERCISES}
      exerciseWord="pose"
    />
  );
}

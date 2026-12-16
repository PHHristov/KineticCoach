import { Platform, Text, View } from 'react-native';
import { confirm } from '../lib/confirm';
import { garminSupported, useGarminWatches, type GarminWatch } from '../lib/garmin';
import { Body, Button, Card, H2, useTheme } from './ui';

const STATUS: Record<GarminWatch['status'], string> = {
  connected: 'Connected',
  'not-connected': 'Not connected: open Garmin Connect and bring the watch close',
  'not-found': 'Not found: link it again',
  'bluetooth-off': 'Bluetooth is off',
  invalid: 'Not recognised: link it again',
  unknown: 'Checking…',
};

/** Settings section for linking a Garmin watch that runs the KineticCoach watch app. */
export function GarminCard() {
  const t = useTheme();
  const { watches, error, link, forget } = useGarminWatches();

  if (!garminSupported) {
    return (
      <Card style={{ gap: 8 }}>
        <H2>Garmin watch</H2>
        <Body muted>
          {Platform.OS === 'ios'
            ? 'This build doesn’t include Garmin support yet. See app/README for how to add the Garmin SDK.'
            : 'Control workouts from your Garmin watch in the KineticCoach iPhone app.'}
        </Body>
      </Card>
    );
  }

  const onForget = async () => {
    if (await confirm('Unlink watch?', 'KineticCoach will stop talking to your Garmin watch until you link it again.', 'Unlink')) forget();
  };

  return (
    <Card style={{ gap: 12 }}>
      <H2>Garmin watch</H2>
      <Body muted>
        See the timer, reps and form cues on your wrist, and press START for set done, pause or skip. Install the KineticCoach watch app on your watch first.
      </Body>
      {watches.map((w) => (
        <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: w.status === 'connected' ? '#22C55E' : t.muted }} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 16, fontWeight: '700' }}>{w.name}</Text>
            <Body muted style={{ fontSize: 13 }}>
              {[w.model, STATUS[w.status] ?? w.status].filter(Boolean).join(' · ')}
            </Body>
          </View>
        </View>
      ))}
      {error ? <Text style={{ color: '#DC2626', fontSize: 13 }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Button title={watches.length ? 'Change watch' : 'Link Garmin watch'} onPress={link} />
        {watches.length ? <Button title="Unlink" variant="ghost" onPress={onForget} /> : null}
      </View>
      <Body muted style={{ fontSize: 12 }}>Linking opens the Garmin Connect app, where you pick your watch. It then brings you back here.</Body>
    </Card>
  );
}

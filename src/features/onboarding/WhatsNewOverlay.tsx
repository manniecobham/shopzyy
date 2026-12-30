import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../../runtime/RuntimeProvider';
import { useTheme } from '../../theme/theme';
import { t as tr } from '../../i18n';
import { OnboardingTour, type Page } from './OnboardingTour';
import { pop, useCycle } from './motion';

function Scene({ active, icons }: { active: boolean; icons: string[] }) {
  const t = useTheme();
  const p = useCycle(active);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.stage, { backgroundColor: t.isDark ? 'rgba(74,206,144,0.10)' : 'rgba(30,158,104,0.10)' }]}>
      <View style={s.row}>
        {icons.map((e, i) => (
          <Animated.View key={i} style={[s.tile, { backgroundColor: t.cell, borderColor: t.separator }, pop(p, 0.05 + i * 0.12, 0.2 + i * 0.12)]}>
            <Text style={{ fontSize: 40 }}>{e}</Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const PAGES: Page[] = [
  { key: 'insights', render: (a) => <Scene active={a} icons={['📊', '🥗', '💰']} />, title: tr('Insights for your household'), body: tr('Open Household, then Insights, for charts, spending trends and a food health report.') },
  { key: 'emoji', render: (a) => <Scene active={a} icons={['😎', '👩🏾‍🍳', '🧑🏿‍🚀']} />, title: tr('Pick your own emoji'), body: tr('Hundreds of emojis for your avatar, with skin tones, hair styles and professions.') },
  { key: 'scan', render: (a) => <Scene active={a} icons={['🧾', '➕', '✅']} />, title: tr('Add items while you scan'), body: tr("Bought something that wasn't on the list? Add it right in the scanner and tick it off.") },
  { key: 'feedback', render: (a) => <Scene active={a} icons={['💬', '⭐', '🔔']} />, title: tr('Feedback and updates'), body: tr('Send us feedback from Settings. Shopzyy also tells you when a new version is out.') },
];

export function WhatsNewOverlay() {
  const t = useTheme();
  const runtime = useAppState();
  const hero = (
    <View style={s.hero}>
      <Text style={{ fontSize: 72 }}>🎉</Text>
      <Text style={[s.heroTitle, { color: t.label }]}>{tr("What's new in Shopzyy")}</Text>
      <Text style={[s.heroBody, { color: t.secondaryLabel }]}>{tr('A quick look at what has changed.')}</Text>
    </View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <OnboardingTour hero={hero} pages={PAGES} doneTitle={tr('Done')} onDone={() => runtime.completeWhatsNew()} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  stage: { width: 310, height: 270, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  tile: { width: 84, height: 96, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  heroTitle: { fontSize: 32, fontWeight: '800', textAlign: 'center' },
  heroBody: { fontSize: 17, textAlign: 'center' },
});

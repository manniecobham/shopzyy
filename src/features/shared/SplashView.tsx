import { useEffect, useMemo, useRef } from 'react';
import { t } from '../../i18n';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LogoAnimation } from '../../components/LogoAnimation';
import { Brand } from '../../theme/theme';
import { isNewYearSeason } from '../../lib/newYear';
import { Fireworks } from './Fireworks';

const LOGO_SIZE = 240;
const NEW_YEAR_MIN_MS = 5000;

export function SplashView({ onFinish }: { onFinish?: () => void }) {
  const now = useMemo(() => new Date(), []);
  const newYear = isNewYearSeason(now);
  const shownAt = useRef(Date.now()).current;
  const finish = () => {
    if (!onFinish) return;
    const wait = newYear ? Math.max(0, NEW_YEAR_MIN_MS - (Date.now() - shownAt)) : 0;
    if (wait === 0) onFinish(); else setTimeout(onFinish, wait);
  };
  const wordmark = useRef(new Animated.Value(0)).current;
  const tagline = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(700),
      Animated.timing(wordmark, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(tagline, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [wordmark, tagline]);

  const wordmarkY = wordmark.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  const tagY = tagline.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  return (
    <View style={[StyleSheet.absoluteFill, s.root]} accessible accessibilityLabel={`${Brand.appName}. ${t(Brand.tagline)}`}>
      {newYear ? <Fireworks /> : null}
      <View style={s.center}>
        <View style={s.logo}><LogoAnimation size={LOGO_SIZE} mode="intro-then-loop" onFinish={finish} /></View>
        <Animated.View style={[s.titles, { opacity: wordmark, transform: [{ translateY: wordmarkY }] }]}>
          <Text style={s.name}>{Brand.appName}</Text>
        </Animated.View>
        {newYear ? <Animated.Text style={[s.greeting, { opacity: tagline }]}>{`${t('Happy New Year')} ${now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1}`}</Animated.Text> : null}
      </View>
      <Animated.Text style={[s.tagline, { opacity: Animated.multiply(tagline, 0.9), transform: [{ translateY: tagY }] }]}>{t(Brand.tagline)}</Animated.Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { backgroundColor: Brand.launchColor, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  logo: { width: LOGO_SIZE, height: LOGO_SIZE, alignItems: 'center', justifyContent: 'center' },
  titles: { alignItems: 'center', marginTop: -14 },
  name: { fontSize: 44, fontWeight: '800', color: '#fff' },
  greeting: { marginTop: 14, fontSize: 24, fontWeight: '800', color: '#FFD54A' },
  tagline: { position: 'absolute', bottom: 48, fontSize: 16, fontStyle: 'italic', color: '#fff' },
});

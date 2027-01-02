import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart, Donut, ScoreRing } from '../../components/charts/Charts';
import { Glyph } from '../../components/Glyph';
import { MemberBadge } from '../../components/ui';
import { locale, t, tn } from '../../i18n';
import { formatCurrency, householdCurrency } from '../../lib/format';
import { healthLevelTitle } from '../../logic/foodHealth';
import { MIN_RECAP_PURCHASES, computeRecap, recapShareText } from '../../logic/yearRecap';
import { recapYear } from '../../lib/recapWindow';
import { useAccount, useRuntime, useStoreVersion } from '../../runtime/RuntimeProvider';

const monthShort = (m: number) => new Date(2023, m, 1).toLocaleDateString(locale(), { month: 'narrow' });
const monthLong = (m: number) => new Date(2023, m, 1).toLocaleDateString(locale(), { month: 'long' });

export function RecapModal({ year, onClose }: { year: number; onClose: () => void }) {
  return <Modal visible animationType="slide" presentationStyle="fullScreen" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}><Recap year={year} onClose={onClose} /></Modal>;
}

export function useRecapYear(): number | null {
  const { store } = useRuntime();
  const account = useAccount();
  useStoreVersion();
  const year = recapYear(new Date());
  if (year === null || !account.userRecordName) return null;
  const count = store.allPurchases().filter((p) => p.member?.userRecordName === account.userRecordName && p.purchasedAt.getFullYear() === year).length;
  return count >= MIN_RECAP_PURCHASES ? year : null;
}

function Recap({ year, onClose }: { year: number; onClose: () => void }) {
  const runtime = useRuntime();
  const account = useAccount();
  useStoreVersion();
  const { store } = runtime;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const me = account.userRecordName;
  const home = runtime.currentHousehold;
  const everyone = store.allPurchases();
  const mine = everyone.filter((p) => p.member?.userRecordName === me);
  const myHouseholds = new Set(mine.map((p) => p.householdID));
  const recap = useMemo(
    () => computeRecap({
      purchases: mine, everyone: everyone.filter((p) => myHouseholds.has(p.householdID)), totals: store.allTripTotals(), members: [], householdID: home?.id ?? '',
      defaultCurrency: householdCurrency(home?.currencyCode ?? ''), year,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [everyone.length, me, year, store.version],
  );
  const name = account.profile?.name ?? '';

  if (!recap) {
    return (
      <LinearGradient colors={['#1E9E68', '#0B5A3A']} style={[s.fill, s.center, { paddingTop: insets.top }]}>
        <Text style={s.big}>{t('Not enough shopping yet')}</Text>
        <Text style={s.body}>{t('Your recap appears once there is a little more shopping history for {year}.', { year })}</Text>
        <Pressable onPress={() => onClose()} style={s.pill}><Text style={s.pillText}>{t('Close')}</Text></Pressable>
      </LinearGradient>
    );
  }

  const d = recap.data;
  const money = (n: number) => formatCurrency(n, d.spend?.currency ?? householdCurrency(home?.currencyCode ?? ''));
  const slides: { colors: [string, string]; node: ReactNode }[] = [];

  slides.push({ colors: ['#1E9E68', '#0B5A3A'], node: (
    <>
      <Text style={s.emoji}>🎉</Text>
      <Text style={s.kicker}>{name}</Text>
      <Text style={s.huge}>{String(year)}</Text>
      <Text style={s.big}>{t('Your year in shopping')}</Text>
      <Text style={s.body}>{t('Swipe to see how it went.')}</Text>
    </>
  ) });
  slides.push({ colors: ['#0A84FF', '#1B2A6B'], node: (
    <>
      <Text style={s.kicker}>{t('You ticked off')}</Text>
      <Text style={s.huge}>{String(d.items.value)}</Text>
      <Text style={s.big}>{tn('item', 'items', d.items.value)}</Text>
      <Text style={s.body}>{t('across {trips} trips on {days} different days.', { trips: d.trips.value, days: recap.shoppingDays })}</Text>
      {recap.longestStreak >= 3 ? <Text style={s.body}>{t('Longest streak: {n} days in a row.', { n: recap.longestStreak })}</Text> : null}
    </>
  ) });
  if (d.topItems[0]) {
    slides.push({ colors: ['#FF9F0A', '#B3470B'], node: (
      <>
        <Text style={s.kicker}>{t('Your most bought item')}</Text>
        <Text style={s.huge} numberOfLines={2} adjustsFontSizeToFit>{d.topItems[0].name}</Text>
        <Text style={s.big}>{t('{n} times', { n: d.topItems[0].count })}</Text>
        <View style={s.list}>{d.topItems.slice(1, 4).map((x, i) => <Text key={x.name} style={s.body}>{`${i + 2}. ${x.name}  ×${x.count}`}</Text>)}</View>
      </>
    ) });
  }
  if (d.categories.length > 0) {
    slides.push({ colors: ['#BF5AF2', '#3B1A6B'], node: (
      <>
        <Text style={s.kicker}>{t('Your cart was mostly')}</Text>
        <Text style={s.huge}>{d.categories[0].emoji}</Text>
        <Text style={s.big}>{d.categories[0].title}</Text>
        <View style={{ marginTop: 20 }}>
          <Donut size={150} thickness={24} segments={d.categories.map((c) => ({ value: c.count, color: c.color }))}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{`${Math.round(d.categories[0].share * 100)}%`}</Text>
          </Donut>
        </View>
      </>
    ) });
  }
  if (recap.busiestMonth !== null) {
    slides.push({ colors: ['#FF375F', '#6B0F2B'], node: (
      <>
        <Text style={s.kicker}>{t('Busiest month')}</Text>
        <Text style={s.huge}>{monthLong(recap.busiestMonth)}</Text>
        <Text style={s.body}>{t('{n} items bought', { n: recap.monthItems[recap.busiestMonth] })}</Text>
        <View style={{ width: width - 80, marginTop: 24 }}>
          <BarChart color="#fff" height={110} bars={recap.monthItems.map((v, i) => ({ label: monthShort(i), value: v, highlight: i === recap.busiestMonth }))} />
        </View>
      </>
    ) });
  }
  if (recap.shareOfHousehold !== null) {
    slides.push({ colors: ['#30B0C7', '#0B3C5D'], node: (
      <>
        <MemberBadge emoji={account.profile?.emoji} colorHex={account.profile?.colorHex} size={96} />
        <Text style={[s.huge, { marginTop: 12 }]}>{`${Math.round(recap.shareOfHousehold * 100)}%`}</Text>
        <Text style={s.big}>{t("of your household's shopping was you")}</Text>
      </>
    ) });
  }
  if (d.spend) {
    slides.push({ colors: ['#34C759', '#0B5A2A'], node: (
      <>
        <Text style={s.kicker}>{t('You spent')}</Text>
        <Text style={s.huge} numberOfLines={1} adjustsFontSizeToFit>{money(d.spend.value)}</Text>
        {d.avgTripSpend !== null ? <Text style={s.body}>{t('About {amount} a trip.', { amount: money(d.avgTripSpend) })}</Text> : null}
        {d.stores[0] ? <Text style={s.body}>{t('Favourite shop: {name}', { name: d.stores[0].name })}</Text> : null}
        {recap.biggestTrip && recap.biggestTrip.items >= 8 ? <Text style={s.body}>{t('Biggest shop: {n} items on {date}.', { n: recap.biggestTrip.items, date: recap.biggestTrip.date.toLocaleDateString(locale(), { day: 'numeric', month: 'long' }) })}</Text> : null}
      </>
    ) });
  }
  if (d.health) {
    slides.push({ colors: ['#8BC34A', '#2E5E1A'], node: (
      <>
        <Text style={s.kicker}>{t('Household food health')}</Text>
        <ScoreRing score={d.health.score} color="#fff" size={170} thickness={16} />
        <Text style={[s.big, { marginTop: 16 }]}>{healthLevelTitle(d.health.level)}</Text>
        <Text style={s.body}>{d.health.tips[0]}</Text>
      </>
    ) });
  }
  slides.push({ colors: ['#5E5CE6', '#1F1B5C'], node: (
    <>
      <Text style={s.kicker}>{t('This year you were')}</Text>
      <Text style={s.emoji}>{recap.persona.emoji}</Text>
      <Text style={s.big}>{recap.persona.title}</Text>
      <Text style={s.body}>{recap.persona.blurb}</Text>
      <Pressable style={s.pill} onPress={() => void Share.share({ message: recapShareText(recap, money) })}>
        <Glyph name="square.and.arrow.up" size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={s.pillText}>{t('Share my recap')}</Text>
      </Pressable>
    </>
  ) });

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPage(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={s.fill}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} scrollEventThrottle={16}>
        {slides.map((sl, i) => (
          <LinearGradient key={i} colors={sl.colors} style={{ width, height, paddingTop: insets.top + 56, paddingBottom: insets.bottom + 56, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 6 }}>
            {sl.node}
          </LinearGradient>
        ))}
      </ScrollView>
      <View style={[s.dots, { top: insets.top + 14 }]} pointerEvents="none">
        {slides.map((_, i) => <View key={i} style={[s.dot, { opacity: i === page ? 1 : 0.35 }]} />)}
      </View>
      <Pressable onPress={() => onClose()} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('Close')} style={[s.close, { top: insets.top + 26 }]}>
        <Glyph name="xmark" size={18} color="#fff" />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emoji: { fontSize: 84, marginBottom: 6 },
  kicker: { fontSize: 18, fontWeight: '600', color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: 6 },
  huge: { fontSize: 76, fontWeight: '900', color: '#fff', textAlign: 'center' },
  big: { fontSize: 30, fontWeight: '800', color: '#fff', textAlign: 'center' },
  body: { fontSize: 17, color: 'rgba(255,255,255,0.88)', textAlign: 'center', lineHeight: 24, marginTop: 6 },
  list: { marginTop: 18, gap: 2 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 22, paddingVertical: 13, borderRadius: 26, marginTop: 28 },
  pillText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  dots: { position: 'absolute', left: 24, right: 72, flexDirection: 'row', gap: 4 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#fff' },
  close: { position: 'absolute', right: 20, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center' },
});

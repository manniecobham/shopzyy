import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, Donut, HBar, ScoreRing, StackedBar } from '../../components/charts/Charts';
import { Glyph } from '../../components/Glyph';
import { NativeMenu } from '../../components/NativeMenu';
import { Sheet } from '../../components/Sheet';
import { FormSection, MemberBadge } from '../../components/ui';
import { locale, t, tn } from '../../i18n';
import { formatCurrency, householdCurrency } from '../../lib/format';
import { healthLevelTitle, partTitle } from '../../logic/foodHealth';
import { INSIGHT_PERIODS, computeInsights, insightPeriodTitle, type Delta, type InsightPeriod, type InsightRange, type InsightsData } from '../../logic/insights';
import { monthRange, monthsWithData, yearRange, yearsWithData } from '../../logic/yearRecap';
import type { Household } from '../../models/entities';
import { useRuntime, useStoreVersion } from '../../runtime/RuntimeProvider';
import { useTheme } from '../../theme/theme';

const HEALTH_COLORS = { thriving: '#34C759', healthy: '#8BC34A', balanced: '#FF9F0A', attention: '#FF453A' } as const;
const MIX = { fresh: '#34C759', wholesome: '#0A84FF', neutral: '#8E8E93', treat: '#FF375F' } as const;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const weekdayShort = (i: number) => new Date(2023, 0, 1 + i).toLocaleDateString(locale(), { weekday: 'narrow' });

type Selection = { kind: 'days'; days: InsightPeriod } | { kind: 'year'; year: number } | { kind: 'month'; year: number; month: number };
const selKey = (x: Selection) => (x.kind === 'days' ? `d${x.days}` : x.kind === 'year' ? `y${x.year}` : `m${x.year}-${x.month}`);
const selTitle = (x: Selection) => x.kind === 'days' ? insightPeriodTitle(x.days)
  : x.kind === 'year' ? String(x.year)
    : new Date(x.year, x.month, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
function selPeriod(x: Selection, now: Date): InsightPeriod | InsightRange {
  if (x.kind === 'days') return x.days;
  const r = x.kind === 'year' ? yearRange(x.year) : monthRange(x.year, x.month);
  return { start: r.start, end: r.end > now ? now : r.end };
}

export function InsightsSheet({ household, onClose }: { household: Household; onClose: () => void }) {
  const th = useTheme();
  const runtime = useRuntime();
  useStoreVersion();
  const { store } = runtime;
  const [sel, setSel] = useState<Selection>({ kind: 'days', days: 30 });

  const members = store.membersOf(household.id);
  const purchases = store.purchasesIn(household.id);
  const totals = store.tripTotalsIn(household.id);
  const years = yearsWithData(purchases);
  const months = monthsWithData(purchases);
  const data = useMemo(
    () => computeInsights({ purchases, totals, members, householdID: household.id, defaultCurrency: householdCurrency(household.currencyCode), period: selPeriod(sel, new Date()) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [purchases.length, totals.length, members.length, household.id, household.currencyCode, selKey(sel), store.version],
  );
  const empty = store.purchasesIn(household.id).length === 0;

  const sections = [
    INSIGHT_PERIODS.map((p) => ({ title: insightPeriodTitle(p), checked: selKey(sel) === `d${p}`, onPress: () => setSel({ kind: 'days', days: p }) })),
    ...(years.length > 0 ? [years.map((y) => ({ title: String(y), checked: selKey(sel) === `y${y}`, onPress: () => setSel({ kind: 'year', year: y }) }))] : []),
    ...(months.length > 0 ? [months.map((m) => ({ title: selTitle({ kind: 'month', ...m }), checked: selKey(sel) === `m${m.year}-${m.month}`, onPress: () => setSel({ kind: 'month', ...m }) }))] : []),
  ];

  return (
    <Sheet visible title={t('Insights')} onCancel={onClose} doneTitle={t('Done')} scroll={false}>
    <ScrollView style={{ flex: 1, backgroundColor: th.groupedBackground }} contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
      {!empty ? (
        <View style={s.filterRow}>
          <NativeMenu label={t('Period')} sections={sections}>
            <View style={[s.filter, { backgroundColor: th.cell }]}>
              <Glyph name="line.3.horizontal.decrease.circle" size={18} color={th.accent} />
              <Text style={{ fontSize: 15, fontWeight: '600', color: th.label }}>{selTitle(sel)}</Text>
              <Glyph name="chevron.up.chevron.down" size={13} color={th.secondaryLabel} />
            </View>
          </NativeMenu>
        </View>
      ) : null}
      {empty ? (
        <View style={s.empty}>
          <Glyph name="chart.pie" size={44} color={th.secondaryLabel} />
          <Text style={{ fontSize: 20, fontWeight: '600', color: th.label }}>{t('No insights yet')}</Text>
          <Text style={{ fontSize: 15, color: th.secondaryLabel, textAlign: 'center' }}>{t('Once your household has ticked off a few items, charts and a food health report appear here.')}</Text>
        </View>
      ) : !data.hasData ? (
        <View style={s.empty}>
          <Text style={{ fontSize: 20, fontWeight: '600', color: th.label }}>{t('Nothing in this period')}</Text>
          <Text style={{ fontSize: 15, color: th.secondaryLabel, textAlign: 'center' }}>{t('Pick a longer period from the menu.')}</Text>
        </View>
      ) : (
        <Report data={data} label={selTitle(sel)} household={household} />
      )}
    </ScrollView>
    </Sheet>
  );
}

function Report({ data, label, household }: { data: InsightsData; label: string; household: Household }) {
  const th = useTheme();
  const money = (n: number) => formatCurrency(n, data.spend?.currency ?? householdCurrency(household.currencyCode));
  const maxMember = Math.max(...data.members.map((m) => m.items), 1);
  const health = data.health;
  const timelineLabel = (b: InsightsData['timeline'][number]) =>
    data.timelineUnit === 'day' ? b.start.toLocaleDateString(locale(), { weekday: 'narrow' })
      : data.timelineUnit === 'month' ? b.start.toLocaleDateString(locale(), { month: 'short' })
        : b.start.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const compactMoney = (n: number) => (n >= 10_000 ? `${Math.round(n / 1000)}k` : Math.round(n).toString());

  return (
    <>
      <FormSection header={t('Household food health')} first footer={health ? <Text style={[s.footer, { color: th.secondaryLabel }]}>{t('A guide based on what is on your shopping lists, not medical advice.')}</Text> : undefined}>
        {health ? (
          <View style={s.pad}>
            <View style={s.healthTop}>
              <ScoreRing score={health.score} color={HEALTH_COLORS[health.level]} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: HEALTH_COLORS[health.level] }}>{healthLevelTitle(health.level)}</Text>
                <Text style={{ fontSize: 13, color: th.secondaryLabel }}>{tn('Based on {n} food item', 'Based on {n} food items', health.foodCount)}</Text>
                {data.healthPrevious !== null ? <Trend now={health.score} before={data.healthPrevious} suffix={t('pts')} /> : null}
              </View>
            </View>
            <View style={{ gap: 7, marginTop: 18 }}>
              <StackedBar parts={[{ value: health.mix.fresh, color: MIX.fresh }, { value: health.mix.wholesome, color: MIX.wholesome }, { value: health.mix.neutral, color: MIX.neutral }, { value: health.mix.treat, color: MIX.treat }]} />
              <View style={s.legend}>
                <Dot color={MIX.fresh} label={`${t('Fruit & veg')} ${pct(health.mix.fresh)}`} />
                <Dot color={MIX.wholesome} label={`${t('Staples')} ${pct(health.mix.wholesome)}`} />
                <Dot color={MIX.neutral} label={`${t('Everyday')} ${pct(health.mix.neutral)}`} />
                <Dot color={MIX.treat} label={`${t('Treats')} ${pct(health.mix.treat)}`} />
              </View>
            </View>
            <View style={{ gap: 12, marginTop: 18 }}>
              {health.parts.map((p) => (
                <View key={p.key} style={{ gap: 5 }}>
                  <View style={s.between}><Text style={{ fontSize: 14, color: th.label }}>{partTitle(p.key)}</Text><Text style={{ fontSize: 13, color: th.secondaryLabel }}>{Math.round(p.score)}</Text></View>
                  <HBar value={p.score} max={100} color={p.score >= 70 ? '#34C759' : p.score >= 45 ? '#FF9F0A' : '#FF453A'} />
                </View>
              ))}
            </View>
            <View style={[s.tips, { backgroundColor: th.fill }]}>
              {health.tips.map((tip, i) => <Text key={i} style={{ fontSize: 14, color: th.label, lineHeight: 20 }}>{`💡 ${tip}`}</Text>)}
              {health.topTreats.length > 0 ? <Text style={{ fontSize: 13, color: th.secondaryLabel }}>{`${t('Most bought treats')}: ${health.topTreats.map((x) => x.name).join(', ')}`}</Text> : null}
              {health.topFresh.length > 0 ? <Text style={{ fontSize: 13, color: th.secondaryLabel }}>{`${t('Most bought fresh food')}: ${health.topFresh.map((x) => x.name).join(', ')}`}</Text> : null}
            </View>
          </View>
        ) : (
          <View style={s.pad}>
            <Text style={{ fontSize: 15, color: th.label, fontWeight: '600' }}>{t('Not enough food shopping yet')}</Text>
            <Text style={{ fontSize: 14, color: th.secondaryLabel, marginTop: 4 }}>{t('Your health report appears after about 8 food items have been bought in this period.')}</Text>
          </View>
        )}
      </FormSection>

      <View style={s.tiles}>
        <Tile title={t('Items bought')} value={String(data.items.value)} d={data.items} />
        <Tile title={t('Trips')} value={String(data.trips.value)} d={data.trips} />
        {data.spend ? <Tile title={t('Spent')} value={money(data.spend.value)} d={data.spend} invert /> : <Tile title={t('Items per trip')} value={String(data.avgTripItems)} />}
        {data.avgTripSpend !== null ? <Tile title={t('Average trip')} value={money(data.avgTripSpend)} /> : <Tile title={t('Items per trip')} value={String(data.avgTripItems)} />}
      </View>

      {data.takeaways.length > 0 ? (
        <FormSection header={t('Smart takeaways')}>
          <View style={[s.pad, { gap: 12 }]}>
            {data.takeaways.map((x, i) => (
              <View key={i} style={s.take}><Text style={{ fontSize: 22 }}>{x.emoji}</Text><Text style={{ flex: 1, fontSize: 15, color: th.label, lineHeight: 21 }}>{x.text}</Text></View>
            ))}
          </View>
        </FormSection>
      ) : null}

      <FormSection header={t('Items bought over time')}>
        <View style={s.pad}><BarChart color="#34C759" bars={data.timeline.map((b, i) => ({ label: timelineLabel(b), value: b.items, highlight: i === data.timeline.length - 1 }))} /></View>
      </FormSection>

      {data.spend ? (
        <FormSection header={t('Spending over time')}>
          <View style={s.pad}><BarChart color="#0A84FF" format={compactMoney} bars={data.timeline.map((b, i) => ({ label: timelineLabel(b), value: b.spend, highlight: i === data.timeline.length - 1 }))} /></View>
        </FormSection>
      ) : null}

      <FormSection header={t('What you buy')}>
        <View style={[s.pad, s.donutRow]}>
          <Donut segments={data.categories.map((c) => ({ value: c.count, color: c.color }))} size={140} thickness={22}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: th.label }}>{data.items.value}</Text>
            <Text style={{ fontSize: 11, color: th.secondaryLabel }}>{t('items')}</Text>
          </Donut>
          <View style={{ flex: 1, gap: 7 }}>
            {data.categories.map((c) => (
              <View key={c.key} style={s.legendRow}>
                <View style={[s.swatch, { backgroundColor: c.color }]} />
                <Text style={{ flex: 1, fontSize: 13, color: th.label }} numberOfLines={1}>{`${c.emoji} ${c.title}`}</Text>
                <Text style={{ fontSize: 13, color: th.secondaryLabel }}>{pct(c.share)}</Text>
              </View>
            ))}
          </View>
        </View>
      </FormSection>

      <FormSection header={t('Who shops')} footer={data.balance !== null ? <Text style={[s.footer, { color: th.secondaryLabel }]}>{t('Shopping balance {n}%. 100% means everyone does an equal share of the trips.', { n: data.balance })}</Text> : undefined}>
        <View style={[s.pad, { gap: 14 }]}>
          {data.members.map((m) => (
            <View key={m.id} style={s.memberRow}>
              <MemberBadge emoji={m.emoji} colorHex={m.colorHex} size={34} />
              <View style={{ flex: 1, gap: 5 }}>
                <View style={s.between}>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: th.label }}>{m.name}</Text>
                  <Text style={{ fontSize: 12, color: th.secondaryLabel }}>{`${tn('{n} item', '{n} items', m.items)} · ${tn('{n} trip', '{n} trips', m.trips)}`}</Text>
                </View>
                <HBar value={m.items} max={maxMember} color={m.colorHex} />
              </View>
            </View>
          ))}
        </View>
      </FormSection>

      <FormSection header={t('When you shop')} footer={data.busiestWeekday !== null ? <Text style={[s.footer, { color: th.secondaryLabel }]}>{t('Busiest day: {day}', { day: new Date(2023, 0, 1 + data.busiestWeekday).toLocaleDateString(locale(), { weekday: 'long' }) })}</Text> : undefined}>
        <View style={s.pad}><BarChart color="#FF9F0A" height={90} bars={data.weekdays.map((v, i) => ({ label: weekdayShort(i), value: v, highlight: i === data.busiestWeekday }))} /></View>
      </FormSection>

      {data.topItems.length > 0 ? (
        <FormSection header={t('Most bought')}>
          <View style={[s.pad, { gap: 10 }]}>
            {data.topItems.map((x, i) => (
              <View key={x.name} style={s.between}>
                <Text style={{ fontSize: 15, color: th.label, flex: 1 }} numberOfLines={1}>{`${i + 1}. ${x.name}`}</Text>
                <Text style={{ fontSize: 15, color: th.secondaryLabel }}>{`×${x.count}`}</Text>
              </View>
            ))}
          </View>
        </FormSection>
      ) : null}

      {data.stores.length > 0 ? (
        <FormSection header={t('Where the money goes')}>
          <View style={[s.pad, { gap: 12 }]}>
            {data.stores.map((x) => (
              <View key={x.name} style={{ gap: 5 }}>
                <View style={s.between}><Text style={{ fontSize: 15, color: th.label }}>{x.name}</Text><Text style={{ fontSize: 14, color: th.secondaryLabel }}>{money(x.amount)}</Text></View>
                <HBar value={x.amount} max={data.stores[0].amount} color="#BF5AF2" />
              </View>
            ))}
          </View>
        </FormSection>
      ) : null}
      <Text style={{ textAlign: 'center', fontSize: 12, color: th.tertiaryLabel, marginTop: 24 }}>{label}</Text>
    </>
  );
}

function Trend({ now, before, suffix }: { now: number; before: number; suffix: string }) {
  const diff = now - before;
  const color = diff > 0 ? '#34C759' : diff < 0 ? '#FF453A' : '#8E8E93';
  return <Text style={{ fontSize: 13, fontWeight: '600', color }}>{`${diff > 0 ? '▲' : diff < 0 ? '▼' : '•'} ${Math.abs(diff)} ${suffix} ${t('vs previous period')}`}</Text>;
}

function Dot({ color, label }: { color: string; label: string }) {
  const th = useTheme();
  return <View style={s.legendRow}><View style={[s.swatch, { backgroundColor: color }]} /><Text style={{ fontSize: 12, color: th.secondaryLabel }}>{label}</Text></View>;
}

function Tile({ title, value, d, invert }: { title: string; value: string; d?: Delta; invert?: boolean }) {
  const th = useTheme();
  const change = d?.change ?? null;
  const good = change === null ? null : invert ? change <= 0 : change >= 0;
  return (
    <View style={[s.tile, { backgroundColor: th.cell }]}>
      <Text style={{ fontSize: 12, color: th.secondaryLabel }} numberOfLines={1}>{title}</Text>
      <Text style={{ fontSize: 24, fontWeight: '800', color: th.label }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 12, fontWeight: '600', color: change === null || Math.abs(change) < 0.005 ? th.tertiaryLabel : good ? '#34C759' : '#FF453A', height: 16 }}>
        {change === null ? ' ' : `${change >= 0 ? '▲' : '▼'} ${pct(Math.abs(change))}`}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  filterRow: { paddingHorizontal: 16, paddingTop: 12, alignItems: 'flex-start' },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 40 },
  pad: { padding: 18 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  healthTop: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  tips: { marginTop: 18, borderRadius: 12, padding: 14, gap: 8 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16, marginTop: 24 },
  tile: { width: '47.8%', flexGrow: 1, borderRadius: 16, padding: 14, gap: 2 },
  take: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: { fontSize: 13, paddingHorizontal: 20, paddingTop: 8 },
});

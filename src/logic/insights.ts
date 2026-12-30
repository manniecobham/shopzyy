import { t, tn } from '../i18n';
import type { GroceryItem, HouseholdMember, PurchaseRecord, TripTotal } from '../models/entities';
import { categoryChoiceEmoji, categoryChoiceTitle } from '../models/choices';
import { getCategoryChoice, itemCategory, purchaseItemName, purchaseMemberName } from '../models/itemOps';
import { groupActivityTrips, type ActivityTrip } from './activityTrips';
import { healthReport, type HealthInput, type HealthReport } from './foodHealth';

export type InsightPeriod = 7 | 30 | 90 | 0;
export interface InsightRange { start: Date; end: Date }
export const INSIGHT_PERIODS: InsightPeriod[] = [7, 30, 90, 0];
export const insightPeriodTitle = (p: InsightPeriod) => ({ 7: t('Past week'), 30: t('Past month'), 90: t('Past 3 months'), 0: t('All time') })[p];

const DAY = 86_400_000;
export const CATEGORY_COLORS = ['#34C759', '#FF9F0A', '#0A84FF', '#FF375F', '#BF5AF2', '#64D2FF', '#FFD60A', '#8E8E93'];

export interface Delta { value: number; previous: number; change: number | null }
export interface TimelineBucket { start: Date; end: Date; items: number; spend: number; trips: number }
export interface CategorySlice { key: string; title: string; emoji: string; count: number; share: number; color: string }
export interface MemberStat { id: string; name: string; emoji: string; colorHex: string; items: number; trips: number; share: number }
export interface Takeaway { emoji: string; text: string }

export interface InsightsData {
  hasData: boolean;
  periodStart: Date;
  items: Delta;
  trips: Delta;
  spend: (Delta & { currency: string }) | null;
  avgTripSpend: number | null;
  avgTripItems: number;
  timeline: TimelineBucket[];
  timelineUnit: 'day' | 'range' | 'month';
  categories: CategorySlice[];
  members: MemberStat[];
  balance: number | null;
  weekdays: number[];
  busiestWeekday: number | null;
  topItems: { name: string; count: number }[];
  stores: { name: string; amount: number; trips: number }[];
  nextTrip: Date | null;
  health: HealthReport | null;
  healthPrevious: number | null;
  takeaways: Takeaway[];
}

const change = (value: number, previous: number): number | null => (previous > 0 ? (value - previous) / previous : null);
const delta = (value: number, previous: number): Delta => ({ value, previous, change: change(value, previous) });
const pct = (x: number) => Math.round(x * 100);

function categoryOf(r: PurchaseRecord): { key: string; title: string; emoji: string } {
  const item = r.item as GroceryItem | null;
  if (!item) return { key: 'other', title: t('Other'), emoji: '🛒' };
  const c = getCategoryChoice(item);
  return { key: c.kind === 'custom' ? `custom:${c.option.id}` : c.value, title: categoryChoiceTitle(c), emoji: categoryChoiceEmoji(c) };
}

function buckets(start: Date, end: Date): { list: TimelineBucket[]; unit: InsightsData['timelineUnit'] } {
  const mk = (s: Date, e: Date): TimelineBucket => ({ start: s, end: e, items: 0, spend: 0, trips: 0 });
  const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / DAY));
  if (days <= 7) {
    const day0 = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (days - 1));
    return { list: Array.from({ length: days }, (_, i) => mk(new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() + i), new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() + i + 1))), unit: 'day' };
  }
  if (days > 120) {
    const first = new Date(start.getFullYear(), start.getMonth(), 1);
    const lastMonth = new Date(end.getFullYear(), end.getMonth(), 1);
    const months = Math.min(12, (lastMonth.getFullYear() - first.getFullYear()) * 12 + lastMonth.getMonth() - first.getMonth() + 1);
    return { list: Array.from({ length: months }, (_, i) => {
      const m = new Date(lastMonth.getFullYear(), lastMonth.getMonth() - (months - 1 - i), 1);
      return mk(m, new Date(m.getFullYear(), m.getMonth() + 1, 1));
    }), unit: 'month' };
  }
  const count = days <= 45 ? 6 : 9;
  const size = (end.getTime() - start.getTime()) / count;
  return { list: Array.from({ length: count }, (_, i) => mk(new Date(start.getTime() + i * size), new Date(start.getTime() + (i + 1) * size))), unit: 'range' };
}

export function computeInsights(args: {
  purchases: PurchaseRecord[]; totals: TripTotal[]; members: HouseholdMember[]; householdID: string; defaultCurrency: string; period: InsightPeriod | InsightRange; now?: Date;
}): InsightsData {
  const now = args.now ?? new Date();
  const { period } = args;
  const households = [...new Set(args.purchases.map((p) => p.householdID))];
  const trips = (households.length > 0 ? households : [args.householdID]).flatMap((h) => groupActivityTrips(args.purchases.filter((p) => p.householdID === h), args.totals, h));
  const earliest = args.purchases.reduce((min, p) => Math.min(min, p.purchasedAt.getTime()), now.getTime());
  const range = typeof period === 'object' ? period : null;
  const days = typeof period === 'number' ? period : 0;
  const end = range ? range.end : now;
  const start = range ? range.start : days === 0 ? new Date(earliest) : new Date(now.getTime() - days * DAY);
  const prevStart = range ? new Date(start.getTime() - (end.getTime() - start.getTime())) : days === 0 ? null : new Date(start.getTime() - days * DAY);

  const inWindow = (d: Date, from: Date, to: Date) => d >= from && d < to;
  const cur = (d: Date) => inWindow(d, start, new Date(end.getTime() + 1));
  const prev = (d: Date) => !!prevStart && inWindow(d, prevStart, start);

  const purchases = args.purchases.filter((p) => cur(p.purchasedAt));
  const prevPurchases = args.purchases.filter((p) => prev(p.purchasedAt));
  const curTrips = trips.filter((x) => cur(x.trip.end));
  const prevTrips = trips.filter((x) => prev(x.trip.end));

  const spendOf = (list: ActivityTrip[]) => list.map((x) => x.total).filter((x): x is TripTotal => !!x);
  const curTotals = spendOf(curTrips);
  const currencyCounts = new Map<string, number>();
  for (const x of curTotals) currencyCounts.set(x.currencyCode, (currencyCounts.get(x.currencyCode) ?? 0) + 1);
  const currency = [...currencyCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? args.defaultCurrency;
  const sum = (list: TripTotal[]) => list.filter((x) => x.currencyCode === currency).reduce((s, x) => s + x.amount, 0);
  const totalsCur = curTotals.filter((x) => x.currencyCode === currency);
  const spend = totalsCur.length > 0 ? { ...delta(sum(totalsCur), sum(spendOf(prevTrips))), currency } : null;

  const { list: timeline, unit } = buckets(start, end);
  for (const p of purchases) { const b = timeline.find((x) => p.purchasedAt >= x.start && p.purchasedAt < x.end) ?? (p.purchasedAt >= timeline[timeline.length - 1].end ? timeline[timeline.length - 1] : null); if (b) b.items += 1; }
  for (const x of curTrips) {
    const b = timeline.find((y) => x.trip.end >= y.start && x.trip.end < y.end) ?? timeline[timeline.length - 1];
    b.trips += 1;
    if (x.total && x.total.currencyCode === currency) b.spend += x.total.amount;
  }

  const catMap = new Map<string, { title: string; emoji: string; count: number }>();
  for (const p of purchases) {
    const c = categoryOf(p);
    const e = catMap.get(c.key) ?? { title: c.title, emoji: c.emoji, count: 0 };
    e.count += 1;
    catMap.set(c.key, e);
  }
  const sorted = [...catMap.entries()].sort((a, b) => b[1].count - a[1].count);
  const slices: CategorySlice[] = sorted.slice(0, 7).map(([key, v], i) => ({ key, title: v.title, emoji: v.emoji, count: v.count, share: purchases.length ? v.count / purchases.length : 0, color: CATEGORY_COLORS[i] }));
  const rest = sorted.slice(7).reduce((s, [, v]) => s + v.count, 0);
  if (rest > 0) slices.push({ key: 'rest', title: t('Everything else'), emoji: '➕', count: rest, share: rest / purchases.length, color: CATEGORY_COLORS[7] });

  const memberBy = new Map(args.members.map((m) => [m.userRecordName, m]));
  const stats = new Map<string, MemberStat>();
  for (const p of purchases) {
    const m = p.member;
    const id = m?.id ?? 'unknown';
    const s = stats.get(id) ?? { id, name: m ? m.name : purchaseMemberName(p), emoji: m?.emoji ?? '👤', colorHex: m?.colorHex ?? '#8E8E93', items: 0, trips: 0, share: 0 };
    s.items += 1;
    stats.set(id, s);
  }
  for (const x of curTrips) {
    const m = x.trip.buyerKey ? memberBy.get(x.trip.buyerKey) : undefined;
    const s = stats.get(m?.id ?? 'unknown');
    if (s) s.trips += 1;
  }
  const members = [...stats.values()].sort((a, b) => b.items - a.items).map((s) => ({ ...s, share: purchases.length ? s.items / purchases.length : 0 }));
  const tripTotal = members.reduce((s, m) => s + m.trips, 0);
  const balance = members.length >= 2 && tripTotal >= 3
    ? Math.round(100 * (1 - members.reduce((s, m) => s + Math.abs(m.trips / tripTotal - 1 / members.length), 0) / (2 * (1 - 1 / members.length))))
    : null;

  const weekdays = Array(7).fill(0) as number[];
  for (const x of curTrips) weekdays[x.trip.end.getDay()] += 1;
  const maxDay = Math.max(...weekdays);
  const busiestWeekday = curTrips.length >= 3 && maxDay > 0 ? weekdays.indexOf(maxDay) : null;

  const itemCounts = new Map<string, number>();
  for (const p of purchases) { const n = purchaseItemName(p); itemCounts.set(n, (itemCounts.get(n) ?? 0) + 1); }
  const topItems = [...itemCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([name, count]) => ({ name, count }));

  const storeMap = new Map<string, { amount: number; trips: number }>();
  for (const x of totalsCur) {
    const name = x.storeName?.trim();
    if (!name) continue;
    const e = storeMap.get(name) ?? { amount: 0, trips: 0 };
    e.amount += x.amount; e.trips += 1;
    storeMap.set(name, e);
  }
  const stores = [...storeMap.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.amount - a.amount).slice(0, 5);

  const ends = trips.map((x) => x.trip.end.getTime()).sort((a, b) => a - b);
  let nextTrip: Date | null = null;
  if (ends.length >= 4) {
    const recent = ends.slice(-9);
    const gaps = recent.slice(1).map((v, i) => v - recent[i]).filter((g) => g > 3_600_000).sort((a, b) => a - b);
    if (gaps.length >= 3) nextTrip = new Date(ends[ends.length - 1] + gaps[Math.floor(gaps.length / 2)]);
  }

  const toHealth = (list: PurchaseRecord[], tripList: ActivityTrip[]): HealthInput[] => {
    const tripOf = new Map<string, string>();
    for (const x of tripList) for (const r of x.records) tripOf.set(r.id, x.id);
    return list.map((p) => ({ name: purchaseItemName(p), category: p.item ? itemCategory(p.item) : null, tripID: tripOf.get(p.id) ?? p.id }));
  };
  const health = healthReport(toHealth(purchases, curTrips));
  const healthPrevious = prevStart ? healthReport(toHealth(prevPurchases, prevTrips))?.score ?? null : null;

  const takeaways: Takeaway[] = [];
  if (spend && spend.change !== null && Math.abs(spend.change) >= 0.1) {
    takeaways.push(spend.change > 0
      ? { emoji: '📈', text: t('Spending is up {pct}% on the previous period.', { pct: pct(spend.change) }) }
      : { emoji: '📉', text: t('Spending is down {pct}% on the previous period.', { pct: pct(-spend.change) }) });
  }
  if (members.length >= 2 && members[0].share >= 0.5 && purchases.length >= 6) {
    takeaways.push({ emoji: '🏆', text: t('{name} did {pct}% of the shopping.', { name: members[0].name, pct: pct(members[0].share) }) });
  }
  if (busiestWeekday !== null) {
    takeaways.push({ emoji: '🗓️', text: t('{day} is your main shopping day, with {pct}% of trips.', { day: weekdayName(busiestWeekday), pct: pct(weekdays[busiestWeekday] / curTrips.length) }) });
  }
  if (slices[0] && purchases.length >= 6) {
    takeaways.push({ emoji: slices[0].emoji, text: t('{category} is {pct}% of everything you buy.', { category: slices[0].title, pct: pct(slices[0].share) }) });
  }
  if (nextTrip) {
    takeaways.push({ emoji: '🛒', text: nextTrip.getTime() <= now.getTime()
      ? t('Based on your routine, another shop is due about now.')
      : t('Based on your routine, your next shop is around {day}.', { day: nextTrip.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' }) }) });
  }
  if (health && healthPrevious !== null && Math.abs(health.score - healthPrevious) >= 5) {
    takeaways.push(health.score > healthPrevious
      ? { emoji: '🌱', text: t('Your food health score is up {n} points.', { n: health.score - healthPrevious }) }
      : { emoji: '🍩', text: t('Your food health score is down {n} points.', { n: healthPrevious - health.score }) });
  }

  return {
    hasData: purchases.length > 0,
    periodStart: start,
    items: delta(purchases.length, prevPurchases.length),
    trips: delta(curTrips.length, prevTrips.length),
    spend,
    avgTripSpend: spend && totalsCur.length > 0 ? spend.value / totalsCur.length : null,
    avgTripItems: curTrips.length ? Math.round(purchases.length / curTrips.length) : 0,
    timeline, timelineUnit: unit, categories: slices, members, balance, weekdays, busiestWeekday, topItems, stores, nextTrip,
    health, healthPrevious, takeaways,
  };
}

export function weekdayName(index: number): string {
  return new Date(2023, 0, 1 + index).toLocaleDateString(undefined, { weekday: 'long' });
}

export const tripsLabel = (n: number) => tn('{n} trip', '{n} trips', n);

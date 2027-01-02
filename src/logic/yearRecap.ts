import { t } from '../i18n';
import type { HouseholdMember, PurchaseRecord, TripTotal } from '../models/entities';
import { groupActivityTrips } from './activityTrips';
import { computeInsights, type InsightsData } from './insights';

export interface Persona { emoji: string; title: string; blurb: string }

export interface Recap {
  year: number;
  data: InsightsData;
  monthItems: number[];
  busiestMonth: number | null;
  biggestTrip: { items: number; date: Date } | null;
  shoppingDays: number;
  longestStreak: number;
  persona: Persona;
  shareOfHousehold: number | null;
}

export const MIN_RECAP_PURCHASES = 5;

export function yearsWithData(purchases: PurchaseRecord[]): number[] {
  return [...new Set(purchases.map((p) => p.purchasedAt.getFullYear()))].sort((a, b) => b - a);
}

export function monthsWithData(purchases: PurchaseRecord[], limit = 12): { year: number; month: number }[] {
  const keys = new Set(purchases.map((p) => p.purchasedAt.getFullYear() * 12 + p.purchasedAt.getMonth()));
  return [...keys].sort((a, b) => b - a).slice(0, limit).map((k) => ({ year: Math.floor(k / 12), month: k % 12 }));
}

export const monthRange = (year: number, month: number) => ({ start: new Date(year, month, 1), end: new Date(year, month + 1, 1, 0, 0, 0, -1) });
export const yearRange = (year: number) => ({ start: new Date(year, 0, 1), end: new Date(year + 1, 0, 1, 0, 0, 0, -1) });

function persona(data: InsightsData): Persona {
  const h = data.health;
  if (h && (h.score >= 75 || h.mix.fresh >= 0.3)) return { emoji: '🥬', title: t('The Fresh Fanatic'), blurb: t('Fruit, veg and wholesome food led your year.') };
  if (h && h.mix.treat >= 0.25) return { emoji: '🍫', title: t('The Sweet Tooth'), blurb: t('Treats were a big part of your year. Life is short!') };
  if (data.avgTripItems >= 15) return { emoji: '📦', title: t('The Stocker'), blurb: t('Big shops, well stocked. You like to be prepared.') };
  if (data.trips.value >= 60) return { emoji: '🛒', title: t('The Regular'), blurb: t('Always popping to the shops. The shelves know your name.') };
  return { emoji: '📝', title: t('The Planner'), blurb: t('Organised, steady and rarely caught short.') };
}

export function computeRecap(args: { everyone?: PurchaseRecord[]; purchases: PurchaseRecord[]; totals: TripTotal[]; members: HouseholdMember[]; householdID: string; defaultCurrency: string; year: number; now?: Date }): Recap | null {
  const { start, end } = yearRange(args.year);
  const inYear = args.purchases.filter((p) => p.purchasedAt >= start && p.purchasedAt <= end);
  if (inYear.length < MIN_RECAP_PURCHASES) return null;
  const now = args.now ?? new Date();
  const data = computeInsights({ ...args, period: { start, end: now < end ? now : end }, now });

  const others = (args.everyone ?? []).filter((p) => p.purchasedAt >= start && p.purchasedAt <= end).length;
  const shareOfHousehold = others > inYear.length ? inYear.length / others : null;

  const monthItems = Array(12).fill(0) as number[];
  for (const p of inYear) monthItems[p.purchasedAt.getMonth()] += 1;
  const maxMonth = Math.max(...monthItems);

  const trips = groupActivityTrips(inYear, args.totals, args.householdID);
  const biggest = trips.reduce<{ items: number; date: Date } | null>((best, x) => (!best || x.records.length > best.items ? { items: x.records.length, date: x.trip.end } : best), null);

  const dayKeys = [...new Set(inYear.map((p) => Math.floor(new Date(p.purchasedAt.getFullYear(), p.purchasedAt.getMonth(), p.purchasedAt.getDate()).getTime() / 86_400_000)))].sort((a, b) => a - b);
  let streak = 0; let run = 0;
  dayKeys.forEach((k, i) => { run = i > 0 && k - dayKeys[i - 1] <= 1 ? run + 1 : 1; streak = Math.max(streak, run); });

  return {
    year: args.year, data, monthItems, busiestMonth: maxMonth > 0 ? monthItems.indexOf(maxMonth) : null,
    biggestTrip: biggest, shoppingDays: dayKeys.length, longestStreak: streak, persona: persona(data), shareOfHousehold,
  };
}

export function recapShareText(r: Recap, currency: (n: number) => string): string {
  const lines = [
    t('My {year} in shopping', { year: r.year }),
    `🛒 ${t('{items} items on {trips} trips', { items: r.data.items.value, trips: r.data.trips.value })}`,
  ];
  if (r.data.spend) lines.push(`💰 ${t('Spent {amount}', { amount: currency(r.data.spend.value) })}`);
  if (r.data.topItems[0]) lines.push(`⭐ ${t('Most bought: {name} ({n} times)', { name: r.data.topItems[0].name, n: r.data.topItems[0].count })}`);
  if (r.data.health) lines.push(`🥗 ${t('Food health score {n}/100', { n: r.data.health.score })}`);
  lines.push(`${r.persona.emoji} ${r.persona.title}`);
  lines.push('', t('Made with Shopzyy'));
  return lines.join('\n');
}

import { t } from '../i18n';
import type { ItemCategory } from '../models/enums';

export type FoodClass = 'fresh' | 'wholesome' | 'neutral' | 'treat' | 'nonfood';

const words = (list: string) => new RegExp(`\\b(${list})(e?s)?\\b`, 'i');

const TREAT = words('soda|cola|coke|pepsi|fanta|sprite|soft drink|energy drink|juice|squash|candy|sweet|sweets|chocolate|cookie|biscuit|cake|donut|doughnut|ice cream|chips|crisps|popcorn|sugar|syrup|fries|pastry|pie|gummy|gummies|lollipop|toffee|sausage roll|wafer|cupcake|brownie|marshmallow|nutella|jam|beer|wine|vodka|whisky|whiskey|gin|rum|cider');
const FRESH = words('apple|banana|orange|tomato|onion|spinach|kale|carrot|lettuce|cucumber|pepper|broccoli|avocado|mango|berry|strawberry|blueberry|grape|lemon|lime|garlic|ginger|cabbage|potato|yam|plantain|okra|pumpkin|pineapple|watermelon|melon|pawpaw|papaya|salad|fruit|veg|vegetable|greens|zucchini|courgette|aubergine|eggplant|celery|beetroot|cauliflower|mushroom|peach|pear|plum|cherry|kiwi|coconut|herb|basil|parsley|mint|cassava|corn|peas|ugu|ewedu|garden egg|scotch bonnet|ata');
const WHOLESOME = words('bean|beans|lentil|oat|oats|oatmeal|brown rice|whole ?wheat|whole ?grain|wholemeal|quinoa|nut|nuts|almond|cashew|walnut|groundnut|peanut|egg|fish|salmon|tuna|sardine|mackerel|tilapia|chicken breast|yogurt|yoghurt|water|tofu|chickpea|hummus|seed|millet|sorghum|barley|olive oil|honey');
const NONFOOD_WORDS = words('soap|detergent|bleach|tissue|toilet|shampoo|toothpaste|diaper|nappy|wipes|sponge|foil|cling|bin bag|battery|bulb|lotion|deodorant|razor|pad|tampon|cat litter|dog food|cat food|charcoal|candle|match|matches');

const CATEGORY_DEFAULT: Record<ItemCategory, FoodClass> = {
  produce: 'fresh', seafood: 'wholesome', dairy: 'neutral', meat: 'neutral', bakery: 'neutral', pantry: 'neutral',
  frozen: 'neutral', beverages: 'neutral', snacks: 'treat',
  household: 'nonfood', personalCare: 'nonfood', baby: 'nonfood', pets: 'nonfood', other: 'neutral',
};

export function classifyFood(name: string, category: ItemCategory | null): FoodClass {
  const base: FoodClass = category ? CATEGORY_DEFAULT[category] : 'neutral';
  if (NONFOOD_WORDS.test(name)) return 'nonfood';
  if (base === 'nonfood') return 'nonfood';
  if (TREAT.test(name)) return 'treat';
  if (FRESH.test(name) && base !== 'treat') return 'fresh';
  if (WHOLESOME.test(name)) return 'wholesome';
  return base;
}

export interface HealthInput { name: string; category: ItemCategory | null; tripID: string }

export interface HealthPart { key: 'fresh' | 'wholesome' | 'treats' | 'variety' | 'consistency'; score: number }

export interface HealthReport {
  score: number;
  level: 'thriving' | 'healthy' | 'balanced' | 'attention';
  parts: HealthPart[];
  mix: { fresh: number; wholesome: number; neutral: number; treat: number };
  foodCount: number;
  topTreats: { name: string; count: number }[];
  topFresh: { name: string; count: number }[];
  tips: string[];
}

export const MIN_FOOD_PURCHASES = 8;
const VARIETY_GROUPS: ItemCategory[] = ['produce', 'dairy', 'meat', 'seafood', 'pantry', 'bakery'];
const clamp = (n: number) => Math.max(0, Math.min(100, n));
const share = (n: number, d: number) => (d === 0 ? 0 : n / d);

export const healthLevel = (score: number): HealthReport['level'] =>
  score >= 80 ? 'thriving' : score >= 65 ? 'healthy' : score >= 45 ? 'balanced' : 'attention';

export const healthLevelTitle = (l: HealthReport['level']) =>
  ({ thriving: t('Thriving'), healthy: t('Healthy'), balanced: t('Room to improve'), attention: t('Needs attention') })[l];

export function partTitle(k: HealthPart['key']): string {
  return ({ fresh: t('Fruit & veg'), wholesome: t('Wholesome staples'), treats: t('Treats in check'), variety: t('Variety'), consistency: t('Fresh every trip') })[k];
}

function top(map: Map<string, number>, n: number) {
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([name, count]) => ({ name, count }));
}

export function healthReport(rows: HealthInput[]): HealthReport | null {
  const food = rows.map((r) => ({ ...r, cls: classifyFood(r.name, r.category) })).filter((r) => r.cls !== 'nonfood');
  if (food.length < MIN_FOOD_PURCHASES) return null;
  const n = food.length;
  const count = (c: FoodClass) => food.filter((r) => r.cls === c).length;
  const fresh = share(count('fresh'), n);
  const wholesome = share(count('wholesome'), n);
  const treat = share(count('treat'), n);
  const neutral = 1 - fresh - wholesome - treat;

  const groups = new Set(food.map((r) => r.category).filter((c): c is ItemCategory => !!c && VARIETY_GROUPS.includes(c)));
  const trips = new Set(food.map((r) => r.tripID));
  const freshTrips = new Set(food.filter((r) => r.cls === 'fresh').map((r) => r.tripID));

  const parts: HealthPart[] = [
    { key: 'fresh', score: clamp((fresh / 0.3) * 100) },
    { key: 'wholesome', score: clamp((wholesome / 0.2) * 100) },
    { key: 'treats', score: clamp(100 - ((treat - 0.1) / 0.25) * 100) },
    { key: 'variety', score: clamp((groups.size / 5) * 100) },
    { key: 'consistency', score: clamp((share(freshTrips.size, trips.size) / 0.8) * 100) },
  ];
  const weights = { fresh: 0.3, wholesome: 0.2, treats: 0.25, variety: 0.1, consistency: 0.15 };
  const score = Math.round(parts.reduce((sum, p) => sum + p.score * weights[p.key], 0));

  const countBy = (c: FoodClass) => {
    const m = new Map<string, number>();
    for (const r of food) if (r.cls === c) m.set(r.name, (m.get(r.name) ?? 0) + 1);
    return top(m, 3);
  };
  const pct = (x: number) => Math.round(x * 100);
  const byScore = [...parts].sort((a, b) => a.score - b.score);
  const tips: string[] = [];
  for (const p of byScore.slice(0, 3)) {
    if (p.score >= 75) continue;
    if (p.key === 'fresh') tips.push(t('Fruit and veg are {pct}% of your food shopping. A third is a good aim.', { pct: pct(fresh) }));
    else if (p.key === 'treats') tips.push(t('Treats and sugary drinks are {pct}% of your food shopping. Under 10% keeps things balanced.', { pct: pct(treat) }));
    else if (p.key === 'wholesome') tips.push(t('Try more beans, oats, eggs, fish or nuts. They are only {pct}% of what you buy.', { pct: pct(wholesome) }));
    else if (p.key === 'variety') tips.push(t('Your shopping covers {n} of 5 main food groups. Adding the missing ones adds variety.', { n: groups.size }));
    else tips.push(t('Only {pct}% of trips included fruit or veg. Add one fresh item to every shop.', { pct: pct(share(freshTrips.size, trips.size)) }));
  }
  if (tips.length === 0) tips.push(t('Great balance. Keep stocking fresh food and keeping treats occasional.'));

  return {
    score, level: healthLevel(score), parts,
    mix: { fresh, wholesome, neutral: Math.max(0, neutral), treat },
    foodCount: n, topTreats: countBy('treat'), topFresh: countBy('fresh'), tips,
  };
}

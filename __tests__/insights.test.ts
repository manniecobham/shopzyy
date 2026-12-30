import { classifyFood, healthReport } from '../src/logic/foodHealth';
import { computeInsights } from '../src/logic/insights';
import { makeItem, makeMember, makePurchase, makeTripTotal, suggestedProfile } from '../src/models/factories';
import type { ItemCategory } from '../src/models/enums';
import { uuid } from '../src/lib/uuid';
import { makeEnv } from './env';
import { NOW } from './testSupport';

const daysAgo = (d: number, h = 0) => new Date(NOW.getTime() - d * 86_400_000 - h * 3_600_000);

describe('food classification', () => {
  test('keywords beat the category and non-food stays out', () => {
    expect(classifyFood('Orange juice', 'beverages')).toBe('treat');
    expect(classifyFood('Spinach', 'produce')).toBe('fresh');
    expect(classifyFood('Potato chips', 'snacks')).toBe('treat');
    expect(classifyFood('Brown rice', 'pantry')).toBe('wholesome');
    expect(classifyFood('Water', 'beverages')).toBe('wholesome');
    expect(classifyFood('Toothpaste', 'personalCare')).toBe('nonfood');
    expect(classifyFood('Washing powder', 'household')).toBe('nonfood');
    expect(classifyFood('Bread', 'bakery')).toBe('neutral');
  });
});

describe('health report', () => {
  const rows = (names: [string, ItemCategory][], trips = 3) => names.map(([name, category], i) => ({ name, category, tripID: `t${i % trips}` }));

  test('needs enough food purchases', () => {
    expect(healthReport(rows([['Apple', 'produce']]))).toBeNull();
  });

  test('a fresh-heavy basket scores far higher than a treat-heavy one', () => {
    const good = healthReport(rows([['Spinach', 'produce'], ['Banana', 'produce'], ['Tomato', 'produce'], ['Beans', 'pantry'], ['Eggs', 'dairy'], ['Salmon', 'seafood'], ['Oats', 'pantry'], ['Milk', 'dairy'], ['Chicken', 'meat'], ['Bread', 'bakery']]))!;
    const bad = healthReport(rows([['Cola', 'beverages'], ['Chips', 'snacks'], ['Chocolate', 'snacks'], ['Candy', 'snacks'], ['Ice cream', 'frozen'], ['Cookies', 'snacks'], ['Soda', 'beverages'], ['Donut', 'bakery'], ['Crisps', 'snacks'], ['Bread', 'bakery']]))!;
    expect(good.score).toBeGreaterThan(bad.score + 30);
    expect(good.level === 'thriving' || good.level === 'healthy').toBe(true);
    expect(bad.level).toBe('attention');
    expect(bad.topTreats.length).toBeGreaterThan(0);
    expect(bad.tips.length).toBeGreaterThan(0);
    expect(good.mix.fresh + good.mix.wholesome + good.mix.neutral + good.mix.treat).toBeCloseTo(1);
  });
});

describe('insights', () => {
  function setup() {
    const env = makeEnv();
    const hid = uuid();
    const ada = env.store.insertMember(makeMember(hid, '_ada', suggestedProfile('Ada')));
    const kofi = env.store.insertMember(makeMember(hid, '_kofi', suggestedProfile('Kofi')));
    const buy = (name: string, category: ItemCategory, when: Date, who = ada) => {
      const item = env.store.insertItem(makeItem(name, category, hid));
      const p = env.store.insertPurchase(makePurchase(when, 1, null, 'dev', hid));
      env.store.linkPurchase(p, item, who);
      return p;
    };
    const run = (period: 7 | 30 | 90 | 0 = 30) => computeInsights({
      purchases: env.store.purchasesIn(hid), totals: env.store.tripTotalsIn(hid), members: env.store.membersOf(hid), householdID: hid, defaultCurrency: 'EUR', period, now: NOW,
    });
    return { env, hid, ada, kofi, buy, run };
  }

  test('counts items, trips, categories and members in the period', () => {
    const { buy, run, kofi } = setup();
    buy('Milk', 'dairy', daysAgo(2)); buy('Apple', 'produce', daysAgo(2, -0.1));
    buy('Bread', 'bakery', daysAgo(5), kofi);
    buy('Old thing', 'pantry', daysAgo(60));
    const d = run(30);
    expect(d.items.value).toBe(3);
    expect(d.trips.value).toBe(2);
    expect(d.items.previous).toBe(1);
    expect(d.categories.reduce((s, c) => s + c.count, 0)).toBe(3);
    expect(d.members.map((m) => m.name).sort()).toEqual(['Ada', 'Kofi']);
    expect(d.timeline.reduce((s, b) => s + b.items, 0)).toBe(3);
    expect(run(0).items.value).toBe(4);
  });

  test('spend uses trip totals in the main currency and compares with the previous period', () => {
    const { env, hid, buy, run } = setup();
    buy('Milk', 'dairy', daysAgo(3));
    buy('Eggs', 'dairy', daysAgo(40));
    const [recent, old] = [env.store.purchasesIn(hid).find((p) => p.item?.name === 'Milk')!, env.store.purchasesIn(hid).find((p) => p.item?.name === 'Eggs')!];
    env.store.insertTripTotal(makeTripTotal({ householdID: hid, tripKey: 'x', amount: 30, currencyCode: 'EUR', storeName: 'Lidl', tripEndedAt: recent.purchasedAt, enteredBy: '_ada' }));
    env.store.insertTripTotal(makeTripTotal({ householdID: hid, tripKey: 'y', amount: 20, currencyCode: 'EUR', storeName: 'Lidl', tripEndedAt: old.purchasedAt, enteredBy: '_ada' }));
    const d = run(30);
    expect(d.spend?.value).toBe(30);
    expect(d.spend?.previous).toBe(20);
    expect(d.spend?.change).toBeCloseTo(0.5);
    expect(d.stores[0]).toEqual({ name: 'Lidl', amount: 30, trips: 1 });
    expect(d.takeaways.some((x) => x.text.includes('50%'))).toBe(true);
  });

  test('empty household gives no data', () => {
    expect(setup().run().hasData).toBe(false);
  });
});

describe('date ranges and year recap', () => {
  const { computeRecap, monthRange, yearRange, yearsWithData } = jest.requireActual('../src/logic/yearRecap');
  test('a custom range limits the window and compares with the span before it', () => {
    const env = makeEnv();
    const hid = uuid();
    const ada = env.store.insertMember(makeMember(hid, '_ada', suggestedProfile('Ada')));
    const buy = (name: string, when: Date) => {
      const item = env.store.insertItem(makeItem(name, 'produce', hid));
      env.store.linkPurchase(env.store.insertPurchase(makePurchase(when, 1, null, 'dev', hid)), item, ada);
    };
    buy('A', new Date(2026, 2, 5)); buy('B', new Date(2026, 2, 20)); buy('C', new Date(2026, 1, 10)); buy('D', new Date(2025, 5, 1));
    const args = { purchases: env.store.purchasesIn(hid), totals: [], members: env.store.membersOf(hid), householdID: hid, defaultCurrency: 'EUR' };
    const march = computeInsights({ ...args, period: monthRange(2026, 2), now: NOW });
    expect(march.items.value).toBe(2);
    expect(march.items.previous).toBe(1);
    expect(yearsWithData(args.purchases)).toEqual([2026, 2025]);
    expect(computeInsights({ ...args, period: yearRange(2026), now: NOW }).items.value).toBe(3);
    expect(computeRecap({ ...args, year: 2026, now: new Date(2026, 11, 31) })).toBeNull();
    for (let i = 0; i < 3; i++) buy(`X${i}`, new Date(2026, 6, 1 + i));
    const recap = computeRecap({ ...args, purchases: env.store.purchasesIn(hid), year: 2026, now: new Date(2026, 11, 31) })!;
    expect(recap.data.items.value).toBe(6);
    expect(recap.busiestMonth).toBe(6);
    expect(recap.longestStreak).toBe(3);
    expect(recap.persona.title.length).toBeGreaterThan(0);
  });
});

describe('recap window', () => {
  const { recapYear } = jest.requireActual('../src/lib/recapWindow');
  test('on show from 25 November to 30 January', () => {
    expect(recapYear(new Date(2026, 10, 24))).toBeNull();
    expect(recapYear(new Date(2026, 10, 25))).toBe(2026);
    expect(recapYear(new Date(2026, 11, 31, 23, 59))).toBe(2026);
    expect(recapYear(new Date(2027, 0, 1))).toBe(2026);
    expect(recapYear(new Date(2027, 0, 30, 23, 59))).toBe(2026);
    expect(recapYear(new Date(2027, 0, 31))).toBeNull();
    expect(recapYear(new Date(2027, 6, 1))).toBeNull();
  });
});

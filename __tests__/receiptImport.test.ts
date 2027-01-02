jest.mock('../src/services/AppLog', () => ({ AppLog: { info: jest.fn(), warning: jest.fn(), error: jest.fn() } }));

import { importReceipt } from '../src/services/receiptImport';
import { itemCategory } from '../src/models/itemOps';
import { fixture } from './env';

const run = (f: ReturnType<typeof fixture>, entries: Parameters<typeof importReceipt>[0]['entries']) =>
  importReceipt({ list: f.list, households: f.households, householdID: f.householdID, by: null, entries, total: 12, currencyCode: 'EUR', storeName: null });

describe('receipt import with typed items', () => {
  test('keeps the unit and quantity of an item typed in the review', () => {
    const f = fixture();
    const done = run(f, [{ name: 'rice', quantity: 2, item: null, unit: 'kilogram', explicit: true }]);
    expect(done.count).toBe(1);
    const rice = f.store.itemsIn(f.householdID).find((i) => i.name.toLowerCase() === 'rice')!;
    const record = f.store.purchasesIn(f.householdID)[0];
    expect(record.quantity).toBe(2);
    expect(record.unitRaw).toBe('kilogram');
    expect(rice.preferredUnitRaw).toBe('kilogram');
    expect(itemCategory(rice)).not.toBe('other');
  });

  test('reuses a known item that is not on the list, with its category', () => {
    const f = fixture();
    const milk = f.item('Milk', 'dairy');
    milk.isOnList = false;
    run(f, [{ name: 'milk', quantity: 1, item: null }]);
    expect(f.store.itemsIn(f.householdID).filter((i) => i.name.toLowerCase() === 'milk')).toHaveLength(1);
    expect(itemCategory(milk)).toBe('dairy');
  });

  test('undo removes what the import created', () => {
    const f = fixture();
    const done = run(f, [{ name: 'oat bars', quantity: 1, item: null }]);
    done.undo();
    expect(f.store.itemsIn(f.householdID).filter((i) => i.isOnList)).toHaveLength(0);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotal } from '../src/cart.ai.js';

describe('calculateTotal (тести асистента)', () => {
  it('повертає 0 для порожнього масиву', () => {
    assert.equal(calculateTotal([]), 0);
  });

  it('обчислює загальну вартість без купона', () => {
    assert.equal(calculateTotal([{ price: 120, qty: 2 }, { price: 60, qty: 1 }]), 300);
  });

  it('застосовує купони SALE10, SALE20 та FREE у різних регістрах', () => {
    const items = [{ price: 400, qty: 2 }];
    assert.equal(calculateTotal(items, 'SALE10'), 720);
    assert.equal(calculateTotal(items, 'sale20'), 640);
    assert.equal(calculateTotal(items, 'Free'), 0);
  });

  it('віднімає 50 грн, якщо сума після купона більша за 1000', () => {
    assert.equal(calculateTotal([{ price: 600, qty: 2 }]), 1150);
    assert.equal(calculateTotal([{ price: 700, qty: 2 }], 'SALE20'), 1070);
  });

  it('зберігає точність до копійок без похибок IEEE 754', () => {
    assert.equal(calculateTotal([{ price: 0.1, qty: 3 }]), 0.3);
    assert.equal(calculateTotal([{ price: 19.99, qty: 3 }], 'SALE10'), 53.97);
  });

  it('викидає RangeError для невідомого купона або від’ємних значень', () => {
    assert.throws(() => calculateTotal([{ price: 100, qty: 1 }], 'INVALID'), RangeError);
    assert.throws(() => calculateTotal([{ price: -5, qty: 1 }]), RangeError);
    assert.throws(() => calculateTotal([{ price: 10, qty: 0 }]), RangeError);
  });

  it('викидає TypeError для некоректних типів', () => {
    assert.throws(() => calculateTotal('not-array'), TypeError);
    assert.throws(() => calculateTotal([{ price: '100', qty: 1 }]), TypeError);
  });
});
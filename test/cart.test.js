import { test } from 'node:test';
import assert from 'node:assert/strict';

const targetModule = process.env.CART_TARGET === 'orig' ? '../src/cart.js' : '../src/cart.ai.js';
const { calculateTotal } = await import(targetModule);

const item = (price, qty) => ({ price, qty });

test('порожній кошик – нуль', () => {
  assert.equal(calculateTotal([]), 0);
});

test('сума без купона', () => {
  assert.equal(calculateTotal([item(100, 2), item(50, 1)]), 250);
});

test('купони SALE10 / SALE20 / FREE', () => {
  assert.equal(calculateTotal([item(500, 2)], 'SALE10'), 900);
  assert.equal(calculateTotal([item(500, 2)], 'SALE20'), 800);
  assert.equal(calculateTotal([item(500, 2)], 'FREE'), 0);
});

test('купон нечутливий до регістру', () => {
  assert.equal(calculateTotal([item(500, 2)], 'sale10'), 900);
});

test('знижка 50 грн, якщо сума після купона перевищує 1000', () => {
  assert.equal(calculateTotal([item(600, 2)]), 1150);
  assert.equal(calculateTotal([item(600, 2)], 'SALE10'), 1030);
  assert.equal(calculateTotal([item(500, 2)]), 1000);
});

test('точність до копійок', () => {
  assert.equal(calculateTotal([item(0.1, 3)]), 0.3);
  assert.equal(calculateTotal([item(19.99, 3)], 'SALE10'), 53.97);
});

test('вхідні дані не змінюються', () => {
  const items = [item(100, 2)];
  const copy = structuredClone(items);
  calculateTotal(items, 'SALE10');
  assert.deepEqual(items, copy);
});

test('невідомий купон – RangeError', () => {
  assert.throws(() => calculateTotal([item(100, 1)], 'HACK'), RangeError);
});

test('некоректні позиції', () => {
  assert.throws(() => calculateTotal([item(-1, 1)]), RangeError);
  assert.throws(() => calculateTotal([item(10, 0)]), RangeError);
  assert.throws(() => calculateTotal([item(10, 1.5)]), RangeError);
  assert.throws(() => calculateTotal([item('10', 1)]), TypeError);
  assert.throws(() => calculateTotal([item(NaN, 1)]), RangeError);
});

test('items не масив – TypeError', () => {
  assert.throws(() => calculateTotal(null), TypeError);
});

test('купон null, пробіли по краях та нерядковий тип купона (Етап 6)', () => {
  assert.equal(calculateTotal([item(100, 2)], null), 200);
  assert.equal(calculateTotal([item(500, 2)], '  sale10  '), 900);
  assert.throws(() => calculateTotal([item(100, 1)], 123), TypeError);
});
const COUPON_DISCOUNTS = new Map([
  ['SALE10', 0.1],
  ['SALE20', 0.2],
  ['FREE', 1],
]);

const BULK_DISCOUNT_THRESHOLD_KOPECKS = 100_000;
const BULK_DISCOUNT_KOPECKS = 5_000;

function validateItem(item) {
  if (typeof item !== 'object' || item === null) {
    throw new TypeError('Позиція кошика має бути об’єктом');
  }

  const { price, qty } = item;

  if (typeof price !== 'number') {
    throw new TypeError('Ціна (price) має бути числом');
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new RangeError('Ціна (price) має бути скінченним числом ≥ 0');
  }

  if (typeof qty !== 'number') {
    throw new TypeError('Кількість (qty) має бути числом');
  }
  if (!Number.isInteger(qty) || qty < 1) {
    throw new RangeError('Кількість (qty) має бути цілим числом ≥ 1');
  }
}

function normalizeCoupon(coupon) {
  // Ручне виправлення (Етап 6): підтримка null як відсутнього купона, перевірка типу та trim()
  if (coupon == null) return null;
  if (typeof coupon !== 'string') {
    throw new TypeError('Купон має бути рядком');
  }

  const normalized = coupon.trim().toUpperCase();
  if (!normalized) return null;

  if (!COUPON_DISCOUNTS.has(normalized)) {
    throw new RangeError(`Невідомий купон: ${coupon}`);
  }
  return normalized;
}

export function calculateTotal(items, coupon) {
  if (!Array.isArray(items)) {
    throw new TypeError('Аргумент items має бути масивом');
  }

  const validCoupon = normalizeCoupon(coupon);
  if (items.length === 0) return 0;

  let totalKopecks = 0;
  for (const item of items) {
    validateItem(item);
    totalKopecks += Math.round(item.price * 100) * item.qty;
  }

  if (validCoupon !== null) {
    const discountRate = COUPON_DISCOUNTS.get(validCoupon);
    totalKopecks = Math.round(totalKopecks * (1 - discountRate));
  }

  if (totalKopecks > BULK_DISCOUNT_THRESHOLD_KOPECKS) {
    totalKopecks -= BULK_DISCOUNT_KOPECKS;
  }

  return totalKopecks / 100;
}
// src/cart.js – вихідна версія (навмисно недосконала)
export function calculateTotal(items, coupon) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    items[i].subtotal = items[i].price * items[i].qty;
    total = total + items[i].subtotal;
  }
  if (coupon == 'SALE10') total = total - total * 0.1;
  if (coupon == 'SALE20') total = total - total * 0.2;
  if (coupon == 'FREE') total = 0;
  if (total > 1000) total = total - 50;
  return total;
}
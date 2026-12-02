// Pure business logic for CampusBox Outlet: cart math, order creation,
// weekly store limits and order status transitions. Kept free of any
// React Native / storage dependencies so it can be unit tested in Node.
//
// Order entity (design document): OrderID, UserID, StoreID, BoxID,
// Status, OrderDate. An order here holds one or more box line items for a
// single store, plus the pickup slot chosen at checkout.

export const ORDER_STATUSES = ['PLACED', 'READY', 'PICKED_UP', 'CANCELLED'];

const ALLOWED_TRANSITIONS = {
  PLACED: ['READY', 'CANCELLED'],
  READY: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: [],
  CANCELLED: [],
};

export function formatMoney(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

// Simple non-cryptographic hash used ONLY so demo accounts do not store
// plain-text passwords in local storage. Not a security control.
export function hashPassword(password) {
  let hash = 5381;
  const text = String(password);
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return `h${hash.toString(16)}`;
}

export function cartCount(cart) {
  return Object.values(cart || {}).reduce((sum, qty) => sum + qty, 0);
}

export function cartItems(cart, boxes) {
  return Object.entries(cart || {})
    .filter(([, qty]) => qty > 0)
    .map(([boxId, qty]) => {
      const box = boxes.find((b) => b.id === boxId);
      if (!box) return null;
      return {
        box,
        qty,
        lineTotal: box.discountedPrice * qty,
        lineBaseTotal: box.basePrice * qty,
      };
    })
    .filter(Boolean);
}

export function cartTotals(cart, boxes) {
  const items = cartItems(cart, boxes);
  const baseTotal = items.reduce((sum, i) => sum + i.lineBaseTotal, 0);
  const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { baseTotal, total, savings: baseTotal - total, count: cartCount(cart) };
}

// Groups cart line items by the store that sells each box, so checkout
// creates one order per store.
export function groupCartByStore(cart, boxes) {
  const groups = new Map();
  for (const item of cartItems(cart, boxes)) {
    const storeId = item.box.storeId;
    if (!groups.has(storeId)) {
      groups.set(storeId, { storeId, items: [], total: 0, baseTotal: 0, boxCount: 0 });
    }
    const group = groups.get(storeId);
    group.items.push(item);
    group.total += item.lineTotal;
    group.baseTotal += item.lineBaseTotal;
    group.boxCount += item.qty;
  }
  return [...groups.values()];
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d;
}

// Number of boxes already ordered from a store in the current week
// (cancelled orders do not count). Stores cap this with a weekly limit so
// inventory stays manageable (design document risk mitigation).
export function boxesOrderedThisWeek(orders, storeId, now = new Date()) {
  const weekStart = startOfWeek(now);
  return (orders || [])
    .filter(
      (o) =>
        o.storeId === storeId &&
        o.status !== 'CANCELLED' &&
        new Date(o.orderDate) >= weekStart
    )
    .reduce(
      (sum, o) => sum + o.items.reduce((s, item) => s + item.qty, 0),
      0
    );
}

export function checkStoreCapacity(orders, storeId, weeklyLimit, requestedQty, now = new Date()) {
  const used = boxesOrderedThisWeek(orders, storeId, now);
  const remaining = Math.max(0, weeklyLimit - used);
  return { ok: requestedQty <= remaining, used, remaining };
}

export function generatePickupCode(orderId) {
  let hash = 0;
  const text = String(orderId);
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return String(100000 + (hash % 900000));
}

export function createOrder({ id, userId, group, pickupSlot, now = new Date() }) {
  return {
    id,
    userId,
    storeId: group.storeId,
    items: group.items.map((item) => ({
      boxId: item.box.id,
      type: item.box.type,
      qty: item.qty,
      unitPrice: item.box.discountedPrice,
      baseUnitPrice: item.box.basePrice,
    })),
    total: group.total,
    baseTotal: group.baseTotal,
    status: 'PLACED',
    orderDate: now.toISOString(),
    pickupSlot,
    pickupCode: generatePickupCode(id),
    // DEMO CHECKOUT: payment is simulated in-app (no real payment
    // processor is connected in this student build), so orders are
    // recorded as paid by the demo checkout.
    paymentStatus: 'PAID (demo checkout)',
  };
}

export function transitionOrder(order, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(
      `Cannot move an order from ${order.status} to ${nextStatus}.`
    );
  }
  return { ...order, status: nextStatus };
}

export function orderBoxCount(order) {
  return order.items.reduce((sum, item) => sum + item.qty, 0);
}

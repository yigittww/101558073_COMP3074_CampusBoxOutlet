// Static catalog data for CampusBox Outlet.
//
// Entities follow the project design document:
//   Store: StoreID, Name, Address, Latitude, Longitude, OwnerID
//   Box:   BoxID, Type, BasePrice, DiscountedPrice, Description
// Boxes are shelf-stable products close to their best-before date that a
// partner store sells at a large discount instead of throwing them away.

export const STORES = [
  {
    id: 'store-1',
    name: 'Casa Loma Grocery',
    address: '160 Kendal Ave, Toronto, ON',
    latitude: 43.6769,
    longitude: -79.4096,
    distanceKm: 0.4,
    ownerId: 'user-owner-1',
    defaultWeeklyLimit: 40,
  },
  {
    id: 'store-2',
    name: 'St. George Mini Mart',
    address: '285 St George St, Toronto, ON',
    latitude: 43.6689,
    longitude: -79.4012,
    distanceKm: 1.1,
    ownerId: null,
    defaultWeeklyLimit: 30,
  },
  {
    id: 'store-3',
    name: 'Bloor Fresh Market',
    address: '728 Bloor St W, Toronto, ON',
    latitude: 43.6645,
    longitude: -79.4138,
    distanceKm: 1.8,
    ownerId: null,
    defaultWeeklyLimit: 25,
  },
];

export const BOXES = [
  {
    id: 'box-survival',
    type: 'Survival Box',
    basePrice: 24.99,
    discountedPrice: 11.99,
    description:
      'Everyday essentials close to their best-before date: pasta, rice, canned soup and crackers. Perfect for stocking a dorm kitchen on a budget.',
    contents: [
      'Pasta (500 g)',
      'Rice (900 g)',
      'Canned soup x2',
      'Crackers',
      'Instant noodles x2',
    ],
    storeId: 'store-1',
  },
  {
    id: 'box-pantry',
    type: 'Pantry Box',
    basePrice: 29.99,
    discountedPrice: 14.49,
    description:
      'Baking and breakfast staples: oats, flour, peanut butter, jam and cereal. Great for meal prep at the start of the week.',
    contents: [
      'Rolled oats (1 kg)',
      'Flour (1 kg)',
      'Peanut butter (500 g)',
      'Strawberry jam',
      'Cereal box',
    ],
    storeId: 'store-2',
  },
  {
    id: 'box-treat',
    type: 'Treat Box',
    basePrice: 19.99,
    discountedPrice: 8.99,
    description:
      'A study-session snack box: granola bars, cookies, chocolate and trail mix. The "Study Treat Box" from the design document scenario.',
    contents: [
      'Granola bars x6',
      'Cookies (300 g)',
      'Chocolate bar x2',
      'Trail mix (400 g)',
      'Fruit gummies',
    ],
    storeId: 'store-3',
  },
];

export const PICKUP_SLOTS = [
  'Today 12:00 - 14:00',
  'Today 14:00 - 16:00',
  'Today 16:00 - 18:00',
  'Today 18:00 - 20:00',
  'Tomorrow 10:00 - 12:00',
  'Tomorrow 12:00 - 14:00',
  'Tomorrow 16:00 - 18:00',
];

export function getStore(storeId) {
  return STORES.find((s) => s.id === storeId) || null;
}

export function getBox(boxId) {
  return BOXES.find((b) => b.id === boxId) || null;
}

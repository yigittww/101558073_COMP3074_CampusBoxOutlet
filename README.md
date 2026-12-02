# CampusBox Outlet — COMP3074 Final Project Implementation

**Student:** Yigit Alkoc — 101558073 (Team ID 101558073, group of 1)

CampusBox Outlet helps local stores and campus grocery shops sell
shelf-stable products that are close to expiring. Instead of letting food
go to waste, students buy preset boxes at a big discount and pick them up
in store — a simple "pickup-first" model with no delivery.

This is the final implementation of the CampusBox Outlet design document:
all Must Have features are implemented, plus the Should Have features
(map display and order tracking).

## Features

- **Registration & Login** — student and store-owner accounts (local data
  layer, see "Data" below). Demo accounts:
  - Student: `student@campusbox.ca` / `student123`
  - Store owner: `owner@campusbox.ca` / `owner123` (manages Casa Loma Grocery)
- **Preset Box Catalog** — the 3 standard boxes from the design document
  (Survival Box, Pantry Box, Treat Box), each with base price, discounted
  price and savings, sold by a partner store
- **Box Detail** — possible contents, store info, live weekly availability
- **Cart & Checkout** — quantities, order summary, pickup time-slot
  selection, "Pay & Confirm Order". Checkout creates one order per store.
- **Orders & Order Tracking** — order history with live status
  (PLACED → READY → PICKED_UP), order detail with a **pickup QR code** and
  pickup code
- **Store Dashboard** — owners see incoming orders for their store, mark
  orders Ready / Picked Up, and set the store's **weekly box limit**
  (inventory risk mitigation from the design document); checkout enforces
  the limit
- **Map** — bottom-tab screen plotting partner stores from their real
  latitude/longitude, with distances and remaining weekly boxes; full
  store list included

## Navigation

Bottom tabs: **Home, Map, Orders, Profile**. Stack screens on top:
Box Detail, Cart, Checkout, Order Detail, Store Dashboard (from Profile,
owner accounts).

## Data

Entities follow the design document — User (UserID, Name, Email,
PasswordHash, Role), Store (StoreID, Name, Address, Latitude, Longitude,
OwnerID), Box (BoxID, Type, BasePrice, DiscountedPrice, Description),
Order (OrderID, UserID, StoreID, BoxID/items, Status, OrderDate).

The design proposed Firebase/Firestore + Stripe. This build instead uses
an on-device data layer (AsyncStorage) with the same entities and flows,
so the complete application works with no external accounts or API keys.
Payment at checkout is therefore a clearly-labelled **demo checkout**
(simulated successful payment); the order/pickup/store flows around it
are fully functional.

## Project structure

```
App.js                             navigation (auth stack, tabs, app stack)
src/
  data/catalog.js                  stores, boxes, pickup slots
  store/orderLogic.js              pure logic: cart math, weekly limits,
                                   order creation, status transitions
  store/AppContext.js              state + AsyncStorage persistence
  components/BoxCard.js
  screens/ LoginScreen, RegisterScreen, HomeScreen, BoxDetailScreen,
           CartScreen, CheckoutScreen, OrdersScreen, OrderDetailScreen,
           MapScreen, ProfileScreen, StoreDashboardScreen
  theme.js
```

## Run it

```bash
npm install
npx expo start
```

Then press `a` to open the app on a running Android Emulator.

## Verification performed

- Business logic unit-tested in Node (16 checks, all passing): cart
  totals and savings, per-store grouping, order creation, status
  transition rules (invalid transitions rejected), weekly-limit capacity
  checks (cancelled and last-week orders do not consume capacity).
- Full Android JS bundle produced successfully with
  `npx expo export --platform android` (Metro/Hermes compile check).

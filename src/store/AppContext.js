import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BOXES, STORES } from '../data/catalog';
import {
  checkStoreCapacity,
  createOrder,
  groupCartByStore,
  hashPassword,
  transitionOrder,
} from './orderLogic';

// CampusBox Outlet keeps its data locally on the device (AsyncStorage).
// The design document planned Firebase/Firestore, but this build uses a
// local data layer with the same entities (User, Store, Box, Order) so the
// complete flow works without any external account or API keys.

const KEYS = {
  users: 'campusbox_users_v1',
  session: 'campusbox_session_v1',
  cart: 'campusbox_cart_v1',
  orders: 'campusbox_orders_v1',
  limits: 'campusbox_limits_v1',
};

const SEED_USERS = [
  {
    id: 'user-owner-1',
    name: 'Casa Loma Grocery Owner',
    email: 'owner@campusbox.ca',
    passwordHash: hashPassword('owner123'),
    role: 'owner',
    storeId: 'store-1',
  },
  {
    id: 'user-student-1',
    name: 'Demo Student',
    email: 'student@campusbox.ca',
    passwordHash: hashPassword('student123'),
    role: 'student',
    storeId: null,
  },
];

const AppContext = createContext(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

async function readJSON(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState(SEED_USERS);
  const [sessionUserId, setSessionUserId] = useState(null);
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [storeLimits, setStoreLimits] = useState(() =>
    Object.fromEntries(STORES.map((s) => [s.id, s.defaultWeeklyLimit]))
  );
  const idCounter = useRef(1);

  useEffect(() => {
    (async () => {
      const [storedUsers, storedSession, storedCart, storedOrders, storedLimits] =
        await Promise.all([
          readJSON(KEYS.users, null),
          readJSON(KEYS.session, null),
          readJSON(KEYS.cart, null),
          readJSON(KEYS.orders, null),
          readJSON(KEYS.limits, null),
        ]);
      if (storedUsers) setUsers(storedUsers);
      if (storedSession) setSessionUserId(storedSession);
      if (storedCart) setCart(storedCart);
      if (storedOrders) setOrders(storedOrders);
      if (storedLimits) setStoreLimits(storedLimits);
      setReady(true);
    })();
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) || null,
    [users, sessionUserId]
  );

  const nextId = useCallback((prefix) => {
    idCounter.current += 1;
    return `${prefix}-${Date.now().toString(36)}-${idCounter.current}`;
  }, []);

  const register = useCallback(
    ({ name, email, password, role }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim()) return { error: 'Please enter your full name.' };
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
        return { error: 'Please enter a valid email address.' };
      }
      if (password.length < 6) {
        return { error: 'Password must be at least 6 characters.' };
      }
      if (users.some((u) => u.email === cleanEmail)) {
        return { error: 'An account with this email already exists.' };
      }
      const user = {
        id: nextId('user'),
        name: name.trim(),
        email: cleanEmail,
        passwordHash: hashPassword(password),
        role: role === 'owner' ? 'owner' : 'student',
        // A newly registered store owner manages the first partner store
        // in this demo build.
        storeId: role === 'owner' ? 'store-1' : null,
      };
      const updated = [...users, user];
      setUsers(updated);
      writeJSON(KEYS.users, updated);
      setSessionUserId(user.id);
      writeJSON(KEYS.session, user.id);
      return { user };
    },
    [users, nextId]
  );

  const login = useCallback(
    (email, password) => {
      const cleanEmail = email.trim().toLowerCase();
      const user = users.find((u) => u.email === cleanEmail);
      if (!user || user.passwordHash !== hashPassword(password)) {
        return { error: 'Email or password is incorrect.' };
      }
      setSessionUserId(user.id);
      writeJSON(KEYS.session, user.id);
      return { user };
    },
    [users]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    writeJSON(KEYS.session, null);
    setCart({});
    writeJSON(KEYS.cart, {});
  }, []);

  const addToCart = useCallback((boxId) => {
    setCart((prev) => {
      const updated = { ...prev, [boxId]: (prev[boxId] || 0) + 1 };
      writeJSON(KEYS.cart, updated);
      return updated;
    });
  }, []);

  const setCartQty = useCallback((boxId, qty) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (qty <= 0) delete updated[boxId];
      else updated[boxId] = qty;
      writeJSON(KEYS.cart, updated);
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
    writeJSON(KEYS.cart, {});
  }, []);

  // Validates weekly store limits, then creates one order per store.
  // Returns { orders } or { error }.
  const placeOrders = useCallback(
    (pickupSlot) => {
      if (!currentUser) return { error: 'You must be logged in to check out.' };
      const groups = groupCartByStore(cart, BOXES);
      if (groups.length === 0) return { error: 'Your cart is empty.' };

      for (const group of groups) {
        const limit = storeLimits[group.storeId] ?? 0;
        const capacity = checkStoreCapacity(
          orders,
          group.storeId,
          limit,
          group.boxCount
        );
        if (!capacity.ok) {
          const store = STORES.find((s) => s.id === group.storeId);
          return {
            error: `${store ? store.name : 'A store'} has only ${capacity.remaining} box(es) left in its weekly limit. Please reduce the quantity.`,
          };
        }
      }

      const created = groups.map((group) =>
        createOrder({
          id: nextId('order'),
          userId: currentUser.id,
          group,
          pickupSlot,
        })
      );
      const updated = [...created, ...orders];
      setOrders(updated);
      writeJSON(KEYS.orders, updated);
      clearCart();
      return { orders: created };
    },
    [cart, currentUser, orders, storeLimits, nextId, clearCart]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      try {
        const updated = orders.map((o) =>
          o.id === orderId ? transitionOrder(o, nextStatus) : o
        );
        setOrders(updated);
        writeJSON(KEYS.orders, updated);
        return { ok: true };
      } catch (err) {
        return { error: err.message };
      }
    },
    [orders]
  );

  const setStoreLimit = useCallback((storeId, limit) => {
    setStoreLimits((prev) => {
      const updated = { ...prev, [storeId]: limit };
      writeJSON(KEYS.limits, updated);
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      ready,
      currentUser,
      users,
      cart,
      orders,
      storeLimits,
      register,
      login,
      logout,
      addToCart,
      setCartQty,
      clearCart,
      placeOrders,
      updateOrderStatus,
      setStoreLimit,
    }),
    [
      ready,
      currentUser,
      users,
      cart,
      orders,
      storeLimits,
      register,
      login,
      logout,
      addToCart,
      setCartQty,
      clearCart,
      placeOrders,
      updateOrderStatus,
      setStoreLimit,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

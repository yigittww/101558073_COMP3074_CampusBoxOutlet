import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import {
  boxesOrderedThisWeek,
  formatMoney,
  orderBoxCount,
} from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

// Store Dashboard (design document Must Have): the store owner sees
// incoming orders for their store, marks orders Ready / Picked up, and
// sets the store's weekly box limit.
export default function StoreDashboardScreen() {
  const {
    currentUser,
    users,
    orders,
    storeLimits,
    setStoreLimit,
    updateOrderStatus,
  } = useApp();
  const [limitText, setLimitText] = useState('');
  const [message, setMessage] = useState(null);

  const store =
    currentUser?.role === 'owner' && currentUser.storeId
      ? getStore(currentUser.storeId)
      : null;

  if (!store) {
    return (
      <View style={[commonStyles.screen, styles.emptyWrap]}>
        <Text style={commonStyles.title}>Store Dashboard</Text>
        <Text style={commonStyles.subtitle}>
          The dashboard is available to store owner accounts.
        </Text>
      </View>
    );
  }

  const storeOrders = orders.filter((o) => o.storeId === store.id);
  const activeOrders = storeOrders.filter(
    (o) => o.status === 'PLACED' || o.status === 'READY'
  );
  const pastOrders = storeOrders.filter(
    (o) => o.status === 'PICKED_UP' || o.status === 'CANCELLED'
  );
  const limit = storeLimits[store.id] ?? store.defaultWeeklyLimit;
  const used = boxesOrderedThisWeek(orders, store.id);

  function handleSaveLimit() {
    const value = Number(limitText);
    if (!Number.isInteger(value) || value < 0) {
      setMessage('Enter a whole number of 0 or more.');
      return;
    }
    setStoreLimit(store.id, value);
    setLimitText('');
    setMessage(`Weekly limit updated to ${value} boxes.`);
  }

  function renderOrder(order) {
    const customer = users.find((u) => u.id === order.userId);
    return (
      <View key={order.id} style={commonStyles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.customer}>
            {customer ? customer.name : 'Customer'}
          </Text>
          <Text style={styles.status}>{order.status.replace('_', ' ')}</Text>
        </View>
        <Text style={styles.detail}>
          {order.items.map((i) => `${i.type} × ${i.qty}`).join(', ')}
        </Text>
        <Text style={styles.detail}>
          {orderBoxCount(order)} box(es) · {formatMoney(order.total)} ·
          Pickup: {order.pickupSlot}
        </Text>
        <Text style={styles.detail}>
          Pickup code: {order.pickupCode} · Ordered{' '}
          {new Date(order.orderDate).toLocaleString()}
        </Text>
        {order.status === 'PLACED' ? (
          <Pressable
            style={styles.actionButton}
            onPress={() => updateOrderStatus(order.id, 'READY')}
          >
            <Text style={styles.actionButtonText}>Mark Ready for Pickup</Text>
          </Pressable>
        ) : null}
        {order.status === 'READY' ? (
          <Pressable
            style={styles.actionButton}
            onPress={() => updateOrderStatus(order.id, 'PICKED_UP')}
          >
            <Text style={styles.actionButtonText}>Mark Picked Up</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <Text style={commonStyles.title}>{store.name}</Text>
      <Text style={commonStyles.subtitle}>{store.address}</Text>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>Weekly box limit</Text>
        <Text style={styles.detail}>
          {used} of {limit} boxes ordered this week ({Math.max(0, limit - used)}{' '}
          remaining).
        </Text>
        <Text style={commonStyles.label}>Set weekly limit (boxes)</Text>
        <TextInput
          style={commonStyles.input}
          value={limitText}
          onChangeText={setLimitText}
          placeholder={String(limit)}
          keyboardType="number-pad"
        />
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <Pressable style={commonStyles.primaryButton} onPress={handleSaveLimit}>
          <Text style={commonStyles.primaryButtonText}>Save Limit</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Incoming orders</Text>
      {activeOrders.length === 0 ? (
        <Text style={styles.detail}>No active orders right now.</Text>
      ) : (
        activeOrders.map(renderOrder)
      )}

      {pastOrders.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Completed</Text>
          {pastOrders.map(renderOrder)}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    padding: 20,
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10,
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customer: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  status: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 3,
  },
  message: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});

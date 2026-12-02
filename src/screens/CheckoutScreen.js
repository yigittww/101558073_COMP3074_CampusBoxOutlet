import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BOXES, PICKUP_SLOTS, getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { cartTotals, formatMoney, groupCartByStore } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

// DEMO CHECKOUT: this student build has no real payment processor
// connected (no Stripe account/keys), so "Pay & Confirm Order" simulates
// a successful card payment in-app and records the order as paid. The
// order, pickup and store flows around it are fully functional.
export default function CheckoutScreen({ navigation }) {
  const { cart, placeOrders } = useApp();
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [error, setError] = useState(null);
  const [placed, setPlaced] = useState(null);

  const totals = cartTotals(cart, BOXES);
  const groups = groupCartByStore(cart, BOXES);

  function handlePay() {
    const result = placeOrders(pickupSlot);
    if (result.error) {
      setError(result.error);
      return;
    }
    setPlaced(result.orders);
  }

  if (placed) {
    return (
      <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
        <Text style={styles.successTitle}>Order confirmed</Text>
        <Text style={commonStyles.subtitle}>
          Payment completed with the demo checkout. Show your pickup code
          (or QR code) at the store during your pickup slot.
        </Text>
        {placed.map((order) => {
          const store = getStore(order.storeId);
          return (
            <View key={order.id} style={commonStyles.card}>
              <Text style={styles.storeName}>{store ? store.name : 'Store'}</Text>
              <Text style={styles.detail}>Pickup: {order.pickupSlot}</Text>
              <Text style={styles.detail}>
                Pickup code: {order.pickupCode}
              </Text>
              <Text style={styles.detail}>
                Total: {formatMoney(order.total)} · Status: {order.status}
              </Text>
            </View>
          );
        })}
        <Pressable
          style={commonStyles.primaryButton}
          onPress={() => navigation.navigate('Tabs', { screen: 'Orders' })}
        >
          <Text style={commonStyles.primaryButtonText}>View My Orders</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (groups.length === 0) {
    return (
      <View style={[commonStyles.screen, styles.emptyWrap]}>
        <Text style={commonStyles.title}>Nothing to check out</Text>
        <Text style={commonStyles.subtitle}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <Text style={commonStyles.title}>Checkout</Text>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>Order summary</Text>
        {groups.map((group) => {
          const store = getStore(group.storeId);
          return (
            <View key={group.storeId} style={styles.groupBlock}>
              <Text style={styles.storeName}>
                {store ? store.name : 'Store'}
              </Text>
              {group.items.map(({ box, qty, lineTotal }) => (
                <View key={box.id} style={styles.lineRow}>
                  <Text style={styles.lineText}>
                    {box.type} × {qty}
                  </Text>
                  <Text style={styles.lineText}>{formatMoney(lineTotal)}</Text>
                </View>
              ))}
            </View>
          );
        })}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatMoney(totals.total)}</Text>
        </View>
        <Text style={styles.savings}>
          You save {formatMoney(totals.savings)} versus regular prices.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Pickup time</Text>
      <View style={styles.slotWrap}>
        {PICKUP_SLOTS.map((slot) => (
          <Pressable
            key={slot}
            style={[styles.slot, pickupSlot === slot && styles.slotSelected]}
            onPress={() => setPickupSlot(slot)}
          >
            <Text
              style={[
                styles.slotText,
                pickupSlot === slot && styles.slotTextSelected,
              ]}
            >
              {slot}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>Payment</Text>
        <Text style={styles.detail}>
          Demo checkout — no real card is charged in this build. Tap below
          to simulate a successful payment.
        </Text>
      </View>

      {error ? <Text style={commonStyles.error}>{error}</Text> : null}

      <Pressable style={commonStyles.primaryButton} onPress={handlePay}>
        <Text style={commonStyles.primaryButtonText}>
          Pay & Confirm Order · {formatMoney(totals.total)}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    padding: 20,
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 6,
  },
  groupBlock: {
    marginBottom: 10,
  },
  storeName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  lineText: {
    fontSize: 14,
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  savings: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: '#9a6200',
  },
  slotWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  slot: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  slotSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  slotText: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
  },
  slotTextSelected: {
    color: '#fff',
  },
  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 3,
  },
});

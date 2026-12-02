import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BOXES, getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { cartItems, cartTotals, formatMoney } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

export default function CartScreen({ navigation }) {
  const { cart, setCartQty, clearCart } = useApp();
  const items = cartItems(cart, BOXES);
  const totals = cartTotals(cart, BOXES);

  if (items.length === 0) {
    return (
      <View style={[commonStyles.screen, styles.emptyWrap]}>
        <Text style={commonStyles.title}>Your cart is empty</Text>
        <Text style={commonStyles.subtitle}>
          Browse this week's boxes on the Home tab and add one to get
          started.
        </Text>
        <Pressable
          style={commonStyles.primaryButton}
          onPress={() => navigation.navigate('Tabs', { screen: 'Home' })}
        >
          <Text style={commonStyles.primaryButtonText}>Browse Boxes</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={commonStyles.screen}>
      <ScrollView contentContainerStyle={commonStyles.content}>
        {items.map(({ box, qty, lineTotal, lineBaseTotal }) => {
          const store = getStore(box.storeId);
          return (
            <View key={box.id} style={commonStyles.card}>
              <Text style={styles.boxType}>{box.type}</Text>
              <Text style={styles.store}>
                Pickup at {store ? store.name : 'store'}
              </Text>
              <View style={styles.row}>
                <View style={styles.qtyControls}>
                  <Pressable
                    style={styles.qtyButton}
                    onPress={() => setCartQty(box.id, qty - 1)}
                  >
                    <Text style={styles.qtyButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.qty}>{qty}</Text>
                  <Pressable
                    style={styles.qtyButton}
                    onPress={() => setCartQty(box.id, qty + 1)}
                  >
                    <Text style={styles.qtyButtonText}>+</Text>
                  </Pressable>
                </View>
                <View style={styles.linePrices}>
                  <Text style={styles.lineTotal}>{formatMoney(lineTotal)}</Text>
                  <Text style={styles.lineBase}>
                    {formatMoney(lineBaseTotal)}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        <View style={commonStyles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Regular total</Text>
            <Text style={styles.summaryValue}>
              {formatMoney(totals.baseTotal)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>You save</Text>
            <Text style={[styles.summaryValue, styles.savings]}>
              −{formatMoney(totals.savings)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Total to pay</Text>
            <Text style={styles.summaryTotal}>{formatMoney(totals.total)}</Text>
          </View>
        </View>

        <Pressable
          style={commonStyles.primaryButton}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={commonStyles.primaryButtonText}>Go to Checkout</Text>
        </Pressable>
        <Pressable style={commonStyles.secondaryButton} onPress={clearCart}>
          <Text style={commonStyles.secondaryButtonText}>Clear Cart</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    padding: 20,
    justifyContent: 'center',
  },
  boxType: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  store: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonText: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '700',
  },
  qty: {
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 14,
    color: COLORS.text,
  },
  linePrices: {
    alignItems: 'flex-end',
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  lineBase: {
    fontSize: 13,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 15,
    color: COLORS.muted,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  savings: {
    color: '#9a6200',
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  summaryTotal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
});

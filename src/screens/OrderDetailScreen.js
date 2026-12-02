import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { formatMoney } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

export default function OrderDetailScreen({ route }) {
  const { orderId } = route.params;
  const { orders } = useApp();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <View style={commonStyles.content}>
        <Text style={commonStyles.error}>Order not found.</Text>
      </View>
    );
  }

  const store = getStore(order.storeId);
  const qrValue = `CAMPUSBOX|${order.id}|${order.pickupCode}|${order.storeId}`;

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <View style={commonStyles.card}>
        <Text style={styles.storeName}>{store ? store.name : 'Store'}</Text>
        <Text style={styles.detail}>{store ? store.address : ''}</Text>
        <Text style={styles.status}>Status: {order.status.replace('_', ' ')}</Text>
        <Text style={styles.detail}>Pickup slot: {order.pickupSlot}</Text>
        <Text style={styles.detail}>
          Ordered: {new Date(order.orderDate).toLocaleString()}
        </Text>
        <Text style={styles.detail}>Payment: {order.paymentStatus}</Text>
      </View>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>Items</Text>
        {order.items.map((item) => (
          <View key={item.boxId} style={styles.lineRow}>
            <Text style={styles.lineText}>
              {item.type} × {item.qty}
            </Text>
            <Text style={styles.lineText}>
              {formatMoney(item.unitPrice * item.qty)}
            </Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total paid</Text>
          <Text style={styles.totalValue}>{formatMoney(order.total)}</Text>
        </View>
        <Text style={styles.savings}>
          You saved {formatMoney(order.baseTotal - order.total)} on this
          order.
        </Text>
      </View>

      <View style={[commonStyles.card, styles.qrCard]}>
        <Text style={styles.sectionTitle}>Pickup QR code</Text>
        <Text style={styles.detail}>
          Show this code at the store counter so staff can verify your
          pickup.
        </Text>
        <View style={styles.qrWrap}>
          <QRCode value={qrValue} size={190} />
        </View>
        <Text style={styles.pickupCode}>Pickup code: {order.pickupCode}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  storeName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  status: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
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
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  savings: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: '#9a6200',
  },
  qrCard: {
    alignItems: 'center',
  },
  qrWrap: {
    marginTop: 14,
    padding: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
  },
  pickupCode: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.text,
  },
});

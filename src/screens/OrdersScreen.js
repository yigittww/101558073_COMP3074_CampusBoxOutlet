import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { formatMoney, orderBoxCount } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

const STATUS_COLORS = {
  PLACED: '#9a6200',
  READY: COLORS.primary,
  PICKED_UP: COLORS.muted,
  CANCELLED: COLORS.danger,
};

export default function OrdersScreen({ navigation }) {
  const { currentUser, orders } = useApp();
  const myOrders = orders.filter((o) => o.userId === currentUser?.id);

  if (myOrders.length === 0) {
    return (
      <View style={[commonStyles.screen, styles.emptyWrap]}>
        <Text style={commonStyles.title}>No orders yet</Text>
        <Text style={commonStyles.subtitle}>
          When you buy a box, your order and its pickup QR code will appear
          here.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      {myOrders.map((order) => {
        const store = getStore(order.storeId);
        return (
          <Pressable
            key={order.id}
            style={commonStyles.card}
            onPress={() =>
              navigation.navigate('OrderDetail', { orderId: order.id })
            }
          >
            <View style={styles.headerRow}>
              <Text style={styles.storeName}>
                {store ? store.name : 'Store'}
              </Text>
              <Text
                style={[
                  styles.status,
                  { color: STATUS_COLORS[order.status] || COLORS.text },
                ]}
              >
                {order.status.replace('_', ' ')}
              </Text>
            </View>
            <Text style={styles.detail}>
              {order.items
                .map((i) => `${i.type} × ${i.qty}`)
                .join(', ')}
            </Text>
            <Text style={styles.detail}>
              {orderBoxCount(order)} box(es) · {formatMoney(order.total)} ·
              Pickup: {order.pickupSlot}
            </Text>
            <Text style={styles.detail}>
              Ordered {new Date(order.orderDate).toLocaleString()}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    padding: 20,
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  status: {
    fontSize: 13,
    fontWeight: '800',
  },
  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 3,
  },
});

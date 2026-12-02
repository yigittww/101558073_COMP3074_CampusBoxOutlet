import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { getStore } from '../data/catalog';
import { formatMoney } from '../store/orderLogic';

export default function BoxCard({ box, onPress }) {
  const store = getStore(box.storeId);
  const savings = box.basePrice - box.discountedPrice;
  const pct = Math.round((savings / box.basePrice) * 100);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.headerRow}>
        <Text style={styles.type}>{box.type}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Save {pct}%</Text>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {box.description}
      </Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatMoney(box.discountedPrice)}</Text>
        <Text style={styles.basePrice}>{formatMoney(box.basePrice)}</Text>
        <Text style={styles.savings}>You save {formatMoney(savings)}</Text>
      </View>
      {store ? (
        <Text style={styles.store}>
          Pickup at {store.name} · {store.distanceKm} km away
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  type: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.text,
  },
  badge: {
    backgroundColor: COLORS.savingsBg,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#9a6200',
    fontWeight: '700',
    fontSize: 13,
  },
  description: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.muted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  basePrice: {
    fontSize: 14,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  savings: {
    fontSize: 13,
    color: '#9a6200',
    fontWeight: '600',
    marginLeft: 8,
  },
  store: {
    marginTop: 8,
    fontSize: 13,
    color: COLORS.muted,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getBox, getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { boxesOrderedThisWeek, formatMoney } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

export default function BoxDetailScreen({ route, navigation }) {
  const { boxId } = route.params;
  const box = getBox(boxId);
  const { addToCart, orders, storeLimits } = useApp();

  if (!box) {
    return (
      <View style={commonStyles.content}>
        <Text style={commonStyles.error}>Box not found.</Text>
      </View>
    );
  }

  const store = getStore(box.storeId);
  const savings = box.basePrice - box.discountedPrice;
  const limit = storeLimits[box.storeId] ?? 0;
  const used = boxesOrderedThisWeek(orders, box.storeId);
  const remaining = Math.max(0, limit - used);

  function handleAdd() {
    addToCart(box.id);
    navigation.navigate('Cart');
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <Text style={commonStyles.title}>{box.type}</Text>
      <Text style={styles.description}>{box.description}</Text>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>What may be in the box</Text>
        {box.contents.map((item) => (
          <Text key={item} style={styles.contentItem}>
            •  {item}
          </Text>
        ))}
        <Text style={styles.note}>
          Contents vary with the store's surplus stock for the week.
        </Text>
      </View>

      <View style={commonStyles.card}>
        <Text style={styles.sectionTitle}>Price</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatMoney(box.discountedPrice)}</Text>
          <Text style={styles.basePrice}>{formatMoney(box.basePrice)}</Text>
        </View>
        <Text style={styles.savings}>You save {formatMoney(savings)}</Text>
      </View>

      {store ? (
        <View style={commonStyles.card}>
          <Text style={styles.sectionTitle}>Pickup store</Text>
          <Text style={styles.storeName}>{store.name}</Text>
          <Text style={styles.storeDetail}>{store.address}</Text>
          <Text style={styles.storeDetail}>{store.distanceKm} km away</Text>
          <Text style={styles.storeDetail}>
            {remaining} of {limit} boxes left this week
          </Text>
        </View>
      ) : null}

      <Pressable
        style={[commonStyles.primaryButton, remaining === 0 && styles.disabled]}
        onPress={handleAdd}
        disabled={remaining === 0}
      >
        <Text style={commonStyles.primaryButtonText}>
          {remaining === 0 ? 'Sold out this week' : 'Add to Cart'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  description: {
    marginTop: 8,
    fontSize: 15,
    color: COLORS.muted,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  contentItem: {
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 4,
  },
  note: {
    marginTop: 8,
    fontSize: 13,
    color: COLORS.muted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  basePrice: {
    fontSize: 16,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
    marginLeft: 10,
  },
  savings: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#9a6200',
  },
  storeName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  storeDetail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 2,
  },
  disabled: {
    backgroundColor: '#9db8a8',
  },
});

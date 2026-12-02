import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BOXES } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { cartCount, cartTotals, formatMoney } from '../store/orderLogic';
import BoxCard from '../components/BoxCard';
import { COLORS, commonStyles } from '../theme';

export default function HomeScreen({ navigation }) {
  const { currentUser, cart } = useApp();
  const totals = cartTotals(cart, BOXES);
  const count = cartCount(cart);

  return (
    <View style={commonStyles.screen}>
      <ScrollView contentContainerStyle={commonStyles.content}>
        <Text style={commonStyles.title}>
          Hi {currentUser ? currentUser.name.split(' ')[0] : 'there'},
        </Text>
        <Text style={commonStyles.subtitle}>
          This week's discounted boxes near campus. Order now, pick up at
          the store — you save money and good food is not wasted.
        </Text>

        <View style={styles.list}>
          {BOXES.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              onPress={() => navigation.navigate('BoxDetail', { boxId: box.id })}
            />
          ))}
        </View>
      </ScrollView>

      {count > 0 ? (
        <Pressable
          style={styles.cartBar}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartBarText}>
            View cart · {count} item{count === 1 ? '' : 's'}
          </Text>
          <Text style={styles.cartBarTotal}>
            {formatMoney(totals.total)} (save {formatMoney(totals.savings)})
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: 16,
  },
  cartBar: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cartBarTotal: {
    color: '#dff2e4',
    fontSize: 14,
    fontWeight: '600',
  },
});

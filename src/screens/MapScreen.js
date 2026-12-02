import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BOXES, STORES } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { boxesOrderedThisWeek } from '../store/orderLogic';
import { COLORS, commonStyles } from '../theme';

// Map screen: partner stores plotted by their real latitude/longitude on
// a stylized map view (relative positions are computed from the actual
// coordinates). A full store list with distances is shown underneath.
const CAMPUS = { latitude: 43.6764, longitude: -79.4107, label: 'GBC Casa Loma' };

export default function MapScreen() {
  const { orders, storeLimits } = useApp();
  const [selectedId, setSelectedId] = useState(STORES[0].id);

  const pins = useMemo(() => {
    const points = [...STORES, CAMPUS];
    const lats = points.map((p) => p.latitude);
    const lngs = points.map((p) => p.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const project = (p) => ({
      x: 8 + ((p.longitude - minLng) / (maxLng - minLng || 1)) * 84,
      y: 8 + (1 - (p.latitude - minLat) / (maxLat - minLat || 1)) * 80,
    });
    return {
      stores: STORES.map((s) => ({ store: s, ...project(s) })),
      campus: project(CAMPUS),
    };
  }, []);

  const selected = STORES.find((s) => s.id === selectedId);
  const selectedBoxes = BOXES.filter((b) => b.storeId === selectedId);

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <Text style={commonStyles.title}>Stores near you</Text>
      <Text style={commonStyles.subtitle}>
        Partner stores with boxes available for pickup this week.
      </Text>

      <View style={styles.map}>
        <View style={[styles.road, styles.roadH1]} />
        <View style={[styles.road, styles.roadH2]} />
        <View style={[styles.road, styles.roadV1]} />
        <View style={[styles.road, styles.roadV2]} />
        <View
          style={[
            styles.campusPin,
            { left: `${pins.campus.x}%`, top: `${pins.campus.y}%` },
          ]}
        >
          <Text style={styles.campusPinText}>GBC</Text>
        </View>
        {pins.stores.map(({ store, x, y }) => (
          <Pressable
            key={store.id}
            style={[
              styles.pin,
              { left: `${x}%`, top: `${y}%` },
              selectedId === store.id && styles.pinSelected,
            ]}
            onPress={() => setSelectedId(store.id)}
          >
            <Text style={styles.pinText}>{store.name.charAt(0)}</Text>
          </Pressable>
        ))}
        <Text style={styles.mapCaption}>
          Pin positions are plotted from each store's real coordinates.
        </Text>
      </View>

      {selected ? (
        <View style={commonStyles.card}>
          <Text style={styles.storeName}>{selected.name}</Text>
          <Text style={styles.detail}>{selected.address}</Text>
          <Text style={styles.detail}>{selected.distanceKm} km from campus</Text>
          <Text style={styles.detail}>
            {Math.max(
              0,
              (storeLimits[selected.id] ?? 0) -
                boxesOrderedThisWeek(orders, selected.id)
            )}{' '}
            boxes left this week (limit {storeLimits[selected.id]})
          </Text>
          <Text style={styles.boxesTitle}>Boxes at this store:</Text>
          {selectedBoxes.map((b) => (
            <Text key={b.id} style={styles.detail}>
              • {b.type}
            </Text>
          ))}
        </View>
      ) : null}

      {STORES.map((store) => (
        <Pressable
          key={store.id}
          style={[
            commonStyles.card,
            selectedId === store.id && styles.cardSelected,
          ]}
          onPress={() => setSelectedId(store.id)}
        >
          <Text style={styles.storeName}>{store.name}</Text>
          <Text style={styles.detail}>
            {store.address} · {store.distanceKm} km
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  map: {
    marginTop: 14,
    height: 260,
    backgroundColor: '#e8f1e6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  road: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    opacity: 0.85,
  },
  roadH1: { left: 0, right: 0, top: '34%', height: 12 },
  roadH2: { left: 0, right: 0, top: '68%', height: 9 },
  roadV1: { top: 0, bottom: 0, left: '30%', width: 12 },
  roadV2: { top: 0, bottom: 0, left: '66%', width: 9 },
  pin: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -17,
    marginTop: -17,
    borderWidth: 2,
    borderColor: '#fff',
  },
  pinSelected: {
    backgroundColor: COLORS.accent,
  },
  pinText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  campusPin: {
    position: 'absolute',
    backgroundColor: '#334155',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    marginLeft: -18,
    marginTop: -12,
  },
  campusPinText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  mapCaption: {
    position: 'absolute',
    bottom: 6,
    left: 10,
    fontSize: 11,
    color: COLORS.muted,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  detail: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 3,
  },
  boxesTitle: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
});

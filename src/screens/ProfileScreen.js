import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { getStore } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { commonStyles } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { currentUser, logout, orders } = useApp();

  if (!currentUser) {
    return (
      <View style={commonStyles.content}>
        <Text style={commonStyles.subtitle}>You are not logged in.</Text>
      </View>
    );
  }

  const myStore =
    currentUser.role === 'owner' && currentUser.storeId
      ? getStore(currentUser.storeId)
      : null;
  const myOrderCount = orders.filter(
    (o) => o.userId === currentUser.id
  ).length;

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <View style={commonStyles.card}>
        <Text style={commonStyles.title}>{currentUser.name}</Text>
        <Text style={commonStyles.subtitle}>{currentUser.email}</Text>
        <Text style={commonStyles.subtitle}>
          Role: {currentUser.role === 'owner' ? 'Store Owner' : 'Student'}
        </Text>
        <Text style={commonStyles.subtitle}>
          Student/Account ID: {currentUser.id}
        </Text>
        <Text style={commonStyles.subtitle}>
          Orders placed: {myOrderCount}
        </Text>
        {myStore ? (
          <Text style={commonStyles.subtitle}>
            Managing store: {myStore.name}
          </Text>
        ) : null}
      </View>

      {currentUser.role === 'owner' ? (
        <Pressable
          style={commonStyles.primaryButton}
          onPress={() => navigation.navigate('StoreDashboard')}
        >
          <Text style={commonStyles.primaryButtonText}>
            Open Store Dashboard
          </Text>
        </Pressable>
      ) : null}

      <Pressable style={commonStyles.secondaryButton} onPress={logout}>
        <Text style={commonStyles.secondaryButtonText}>Log Out</Text>
      </Pressable>
    </ScrollView>
  );
}

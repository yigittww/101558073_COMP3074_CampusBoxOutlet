import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../store/AppContext';
import { COLORS, commonStyles } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  function handleLogin() {
    const result = login(email, password);
    if (result.error) setError(result.error);
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.logo}>CampusBox Outlet</Text>
      <Text style={styles.tagline}>
        Discounted surplus food boxes from stores near campus. Order in the
        app, pick up in store — no delivery, no waste.
      </Text>

      <Text style={commonStyles.label}>Email</Text>
      <TextInput
        style={commonStyles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Text style={commonStyles.label}>Password</Text>
      <TextInput
        style={commonStyles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
      />

      {error ? <Text style={commonStyles.error}>{error}</Text> : null}

      <Pressable style={commonStyles.primaryButton} onPress={handleLogin}>
        <Text style={commonStyles.primaryButtonText}>Log In</Text>
      </Pressable>

      <Pressable
        style={commonStyles.secondaryButton}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={commonStyles.secondaryButtonText}>
          Create an account
        </Text>
      </Pressable>

      <View style={styles.demoBox}>
        <Text style={styles.demoTitle}>Demo accounts</Text>
        <Text style={styles.demoText}>Student: student@campusbox.ca / student123</Text>
        <Text style={styles.demoText}>Store owner: owner@campusbox.ca / owner123</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 48,
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  tagline: {
    marginTop: 8,
    fontSize: 15,
    color: COLORS.muted,
    lineHeight: 21,
  },
  demoBox: {
    marginTop: 28,
    backgroundColor: COLORS.savingsBg,
    borderRadius: 10,
    padding: 14,
  },
  demoTitle: {
    fontWeight: '700',
    color: '#9a6200',
    marginBottom: 4,
  },
  demoText: {
    color: '#6d4a00',
    fontSize: 13,
  },
});

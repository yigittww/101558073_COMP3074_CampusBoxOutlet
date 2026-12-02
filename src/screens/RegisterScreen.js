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

export default function RegisterScreen({ navigation }) {
  const { register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState(null);

  function handleRegister() {
    const result = register({ name, email, password, role });
    if (result.error) setError(result.error);
  }

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={styles.content}>
      <Text style={commonStyles.title}>Create your account</Text>
      <Text style={commonStyles.subtitle}>
        Students buy discounted boxes. Store owners manage incoming orders
        and weekly box limits.
      </Text>

      <Text style={commonStyles.label}>Full name</Text>
      <TextInput
        style={commonStyles.input}
        value={name}
        onChangeText={setName}
        placeholder="Your full name"
      />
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
        placeholder="At least 6 characters"
        secureTextEntry
      />

      <Text style={commonStyles.label}>I am a...</Text>
      <View style={styles.roleRow}>
        <Pressable
          style={[styles.roleButton, role === 'student' && styles.roleSelected]}
          onPress={() => setRole('student')}
        >
          <Text
            style={[
              styles.roleText,
              role === 'student' && styles.roleTextSelected,
            ]}
          >
            Student
          </Text>
        </Pressable>
        <Pressable
          style={[styles.roleButton, role === 'owner' && styles.roleSelected]}
          onPress={() => setRole('owner')}
        >
          <Text
            style={[
              styles.roleText,
              role === 'owner' && styles.roleTextSelected,
            ]}
          >
            Store Owner
          </Text>
        </Pressable>
      </View>

      {error ? <Text style={commonStyles.error}>{error}</Text> : null}

      <Pressable style={commonStyles.primaryButton} onPress={handleRegister}>
        <Text style={commonStyles.primaryButtonText}>Register</Text>
      </Pressable>

      <Pressable
        style={commonStyles.secondaryButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={commonStyles.secondaryButtonText}>
          Back to Log In
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingTop: 32,
  },
  roleRow: {
    flexDirection: 'row',
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#fff',
  },
  roleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roleText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  roleTextSelected: {
    color: '#fff',
  },
});

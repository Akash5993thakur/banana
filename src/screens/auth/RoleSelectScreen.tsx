import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelect'>;

export default function RoleSelectScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>banana</Text>
      <Text style={styles.subtitle}>Home services, on demand</Text>

      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('Login', { role: 'customer' })}
      >
        <Text style={styles.cardTitle}>I need a service</Text>
        <Text style={styles.cardSubtitle}>Book an electrician, plumber, carpenter & more</Text>
      </Pressable>

      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('Login', { role: 'worker' })}
      >
        <Text style={styles.cardTitle}>I'm a worker</Text>
        <Text style={styles.cardSubtitle}>Get job requests near you</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});

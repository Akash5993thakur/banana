import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BookStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<BookStackParamList, 'CategoryDetail'>;

export default function CategoryDetailScreen({ route, navigation }: Props) {
  const { category } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{category.icon}</Text>
      <Text style={styles.title}>{category.name}</Text>
      <Text style={styles.description}>{category.description}</Text>

      <View style={styles.metaRow}>
        <View>
          <Text style={styles.metaLabel}>Price</Text>
          <Text style={styles.metaValue}>₹{category.basePrice}</Text>
        </View>
        <View>
          <Text style={styles.metaLabel}>Duration</Text>
          <Text style={styles.metaValue}>~{category.durationMinutes} min</Text>
        </View>
      </View>

      <Pressable style={styles.button} onPress={() => navigation.navigate('BookingForm', { category })}>
        <Text style={styles.buttonText}>Book this service</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 32, backgroundColor: '#fff' },
  icon: { fontSize: 48, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '700' },
  description: { fontSize: 15, color: '#666', marginTop: 8, lineHeight: 21 },
  metaRow: { flexDirection: 'row', gap: 32, marginTop: 24 },
  metaLabel: { fontSize: 13, color: '#888' },
  metaValue: { fontSize: 18, fontWeight: '600', marginTop: 2 },
  button: {
    backgroundColor: '#111',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 40,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

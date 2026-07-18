import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Category, fetchCategories } from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'Categories'>;

export default function CategoriesScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load categories'));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi {profile?.name} 👋</Text>
      <Text style={styles.subtitle}>What do you need help with today?</Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {!categories && !error && <ActivityIndicator style={{ marginTop: 24 }} />}

      {categories && categories.length === 0 && (
        <Text style={styles.empty}>No service categories yet — check back soon.</Text>
      )}

      <FlatList
        data={categories ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigation.navigate('CategoryDetail', { category: item })}>
            <Text style={styles.cardIcon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>{item.description}</Text>
            </View>
            <Text style={styles.cardPrice}>₹{item.basePrice}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 60, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 8 },
  error: { color: '#c0392b', marginTop: 16 },
  empty: { color: '#666', marginTop: 24, textAlign: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardIcon: { fontSize: 28, marginRight: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardSubtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  cardPrice: { fontSize: 15, fontWeight: '600', marginLeft: 8 },
});

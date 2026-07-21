import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Category,
  PromoCode,
  RecentWorker,
  colors,
  fetchActivePromo,
  fetchCategories,
  fetchRecentWorkers,
  fontFamily,
  spacing,
} from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'Home'>;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function initials(name?: string) {
  if (!name) return '';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

export default function HomeScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [promo, setPromo] = useState<PromoCode | null>(null);
  const [recentWorkers, setRecentWorkers] = useState<RecentWorker[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
    fetchActivePromo().then(setPromo).catch(() => {});
    if (profile) fetchRecentWorkers(profile.uid).then(setRecentWorkers).catch(() => {});
  }, [profile]);

  const filtered = useMemo(
    () => categories.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase())),
    [categories, search]
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={[]}
      keyExtractor={() => 'x'}
      renderItem={null}
      ListHeaderComponent={
        <View style={{ gap: spacing.s4 }}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>{greeting()}</Text>
              <Text style={styles.name}>{profile?.name}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(profile?.name)}</Text>
            </View>
          </View>

          <View style={styles.searchBar}>
            <Search size={16} color={colors.text} style={{ opacity: 0.6 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for a service"
              placeholderTextColor={colors.neutral600}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {promo && (
            <View style={styles.promoCard}>
              <Text style={styles.promoTag}>LIMITED OFFER</Text>
              <Text style={styles.promoTitle}>{promo.description}</Text>
              <Text style={styles.promoSubtitle}>Use code {promo.code} at checkout</Text>
            </View>
          )}

          <View style={{ gap: spacing.s3 }}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <View style={styles.grid}>
              {filtered.map((c) => (
                <Pressable
                  key={c.id}
                  style={styles.gridCell}
                  onPress={() => navigation.navigate('ServiceList', { category: c })}
                >
                  <Text style={styles.gridIcon}>{c.icon}</Text>
                  <Text style={styles.gridLabel}>{c.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {recentWorkers.length > 0 && (
            <View style={{ gap: spacing.s3 }}>
              <View style={styles.hr} />
              <Text style={styles.sectionTitle}>Book again</Text>
              {recentWorkers.map(({ worker, lastBooking }) => (
                <View key={worker.uid} style={styles.recentRow}>
                  <View style={styles.recentAvatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recentName}>{worker.name}</Text>
                    <Text style={styles.recentService}>{lastBooking.serviceName}</Text>
                  </View>
                  <Pressable onPress={() => navigation.navigate('ServiceList', { category: { id: lastBooking.categoryId, name: lastBooking.categoryName, description: '', icon: '' } })}>
                    <Text style={styles.rebookText}>Rebook</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, paddingTop: 60, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  greeting: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text, opacity: 0.65 },
  name: { fontFamily: fontFamily.heading, fontSize: 21, color: colors.text },
  avatar: { width: 36, height: 36, backgroundColor: colors.neutral900, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fontFamily.heading, fontSize: 12, color: colors.bg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.s3,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.text },
  promoCard: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s4, gap: spacing.s2 },
  promoTag: {
    alignSelf: 'flex-start',
    fontFamily: fontFamily.heading,
    fontSize: 10,
    color: colors.bg,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  promoTitle: { fontFamily: fontFamily.heading, fontSize: 16, color: colors.text },
  promoSubtitle: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text, opacity: 0.7 },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: 14, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderColor: colors.divider, gap: 1, backgroundColor: colors.divider },
  gridCell: { width: '33%', backgroundColor: colors.bg, paddingVertical: 14, paddingHorizontal: 10, gap: spacing.s2 },
  gridIcon: { fontSize: 20 },
  gridLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 11.5, color: colors.text },
  hr: { height: 2, backgroundColor: colors.divider },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  recentAvatar: { width: 36, height: 36, backgroundColor: colors.neutral300 },
  recentName: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  recentService: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.6 },
  rebookText: { fontFamily: fontFamily.bodyMedium, fontSize: 12, color: colors.accent700 },
});

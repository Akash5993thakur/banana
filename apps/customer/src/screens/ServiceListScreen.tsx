import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Service, colors, fetchServices, fontFamily, spacing } from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<BookStackParamList, 'ServiceList'>;

export default function ServiceListScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    fetchServices(category.id).then(setServices).catch(() => setServices([]));
  }, [category.id]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={16} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{category.name}</Text>
      </View>

      <Text style={styles.sectionTitle}>Select a service</Text>

      {!services && <ActivityIndicator style={{ marginTop: 24 }} />}
      {services && services.length === 0 && <Text style={styles.empty}>No services listed for this category yet.</Text>}

      {services?.map((svc) => (
        <Pressable
          key={svc.id}
          style={styles.row}
          onPress={() => navigation.navigate('BookingForm', { category, service: svc })}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.rowName}>{svc.name}</Text>
            <Text style={styles.rowDuration}>{svc.durationLabel}</Text>
          </View>
          <Text style={styles.rowPrice}>₹{svc.price}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.s4, paddingTop: 60, gap: spacing.s4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  backButton: { borderWidth: 1, borderColor: colors.divider, padding: 8 },
  title: { fontFamily: fontFamily.heading, fontSize: 20, color: colors.text },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: 13, color: colors.text },
  empty: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowName: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.text },
  rowDuration: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.6, marginTop: 2 },
  rowPrice: { fontFamily: fontFamily.heading, fontSize: 14, color: colors.text },
});

import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Booking, colors, fontFamily, listenWorkerJobs, spacing } from '@banana/shared';
import type { JobsStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<JobsStackParamList, 'JobsList'>;

export default function JobsListScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!profile) return;
    return listenWorkerJobs(profile.uid, setBookings);
  }, [profile]);

  const newRequests = bookings.filter((b) => b.status === 'matched');
  const myJobs = bookings.filter((b) => b.status === 'accepted' || b.status === 'in_progress');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>New requests</Text>
      {newRequests.length === 0 && <Text style={styles.empty}>No new requests right now.</Text>}
      {newRequests.map((item) => (
        <Pressable
          key={item.id}
          style={styles.card}
          onPress={() => navigation.navigate('JobRequestDetail', { bookingId: item.id })}
        >
          <Text style={styles.cardTitle}>{item.serviceName}</Text>
          <Text style={styles.cardMeta}>
            {item.addressLine} · {item.pincode}
          </Text>
          <Text style={styles.cardMeta}>{new Date(item.scheduledAt).toLocaleString()}</Text>
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>My jobs</Text>
      {myJobs.length === 0 && <Text style={styles.empty}>No active jobs.</Text>}
      {myJobs.map((item) => (
        <Pressable key={item.id} style={styles.card} onPress={() => navigation.navigate('ActiveJob', { bookingId: item.id })}>
          <Text style={styles.cardTitle}>{item.serviceName}</Text>
          <Text style={styles.cardMeta}>
            {item.addressLine} · {item.pincode}
          </Text>
          <Text style={styles.cardStatus}>{item.status === 'accepted' ? 'Not started' : 'In progress'}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, paddingTop: 60, paddingBottom: 40 },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: 15, color: colors.text, marginTop: spacing.s4, marginBottom: spacing.s2 },
  empty: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.6, marginBottom: spacing.s2 },
  card: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, marginBottom: spacing.s2 },
  cardTitle: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.text },
  cardMeta: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text, opacity: 0.6, marginTop: 2 },
  cardStatus: { fontFamily: fontFamily.bodyMedium, fontSize: 12, color: colors.accent700, marginTop: 6 },
});

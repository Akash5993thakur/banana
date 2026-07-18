import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Booking,
  Review,
  acceptBooking,
  declineBooking,
  fetchReviewForBooking,
  listenWorkerJobs,
  updateBookingStatus,
} from '@banana/shared';
import { useAuth } from '../context/AuthContext';

function CompletedJobCard({ booking }: { booking: Booking }) {
  const [review, setReview] = useState<Review | null | undefined>(undefined);

  useEffect(() => {
    fetchReviewForBooking(booking.id).then(setReview);
  }, [booking.id]);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{booking.categoryName}</Text>
      <Text style={styles.cardMeta}>
        {booking.addressLine} · {booking.pincode}
      </Text>
      {review === undefined && <ActivityIndicator style={{ marginTop: 8 }} />}
      {review === null && <Text style={styles.noReview}>No rating left yet.</Text>}
      {review && (
        <View style={styles.reviewBox}>
          <Text style={styles.stars}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
          {review.comment.length > 0 && <Text style={styles.reviewComment}>"{review.comment}"</Text>}
        </View>
      )}
    </View>
  );
}

export default function JobsScreen() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    return listenWorkerJobs(profile.uid, setBookings);
  }, [profile]);

  const newRequests = bookings.filter((b) => b.status === 'matched');
  const myJobs = bookings.filter((b) => b.status === 'accepted' || b.status === 'in_progress');
  const completedJobs = bookings.filter((b) => b.status === 'completed');

  const withBusy = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    try {
      await action();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.sectionTitle}>New requests</Text>
      {newRequests.length === 0 && <Text style={styles.empty}>No new requests right now.</Text>}
      {newRequests.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.categoryName}</Text>
          <Text style={styles.cardMeta}>
            {item.addressLine} · {item.pincode}
          </Text>
          <Text style={styles.cardMeta}>{new Date(item.scheduledAt).toLocaleString()}</Text>
          <View style={styles.actions}>
            <Pressable
              style={[styles.actionButton, styles.decline]}
              disabled={busyId === item.id}
              onPress={() => withBusy(item.id, () => declineBooking(item))}
            >
              <Text style={styles.declineText}>Decline</Text>
            </Pressable>
            <Pressable
              style={[styles.actionButton, styles.accept]}
              disabled={busyId === item.id}
              onPress={() => withBusy(item.id, () => acceptBooking(item.id))}
            >
              {busyId === item.id ? <ActivityIndicator color="#fff" /> : <Text style={styles.acceptText}>Accept</Text>}
            </Pressable>
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>My jobs</Text>
      {myJobs.length === 0 && <Text style={styles.empty}>No active jobs.</Text>}
      {myJobs.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.categoryName}</Text>
          <Text style={styles.cardMeta}>
            {item.addressLine} · {item.pincode}
          </Text>
          {item.status === 'accepted' ? (
            <Pressable
              style={[styles.actionButton, styles.accept, { marginTop: 12 }]}
              disabled={busyId === item.id}
              onPress={() => withBusy(item.id, () => updateBookingStatus(item.id, 'in_progress'))}
            >
              <Text style={styles.acceptText}>Start job</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.actionButton, styles.accept, { marginTop: 12 }]}
              disabled={busyId === item.id}
              onPress={() => withBusy(item.id, () => updateBookingStatus(item.id, 'completed'))}
            >
              <Text style={styles.acceptText}>Complete job</Text>
            </Pressable>
          )}
        </View>
      ))}

      <Text style={styles.sectionTitle}>Completed</Text>
      {completedJobs.length === 0 && <Text style={styles.empty}>No completed jobs yet.</Text>}
      {completedJobs.map((item) => (
        <CompletedJobCard key={item.id} booking={item} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 24, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  empty: { color: '#666', marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#e2e2e2', borderRadius: 14, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardMeta: { fontSize: 13, color: '#666', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  actionButton: { flex: 1, borderRadius: 10, padding: 12, alignItems: 'center' },
  accept: { backgroundColor: '#111' },
  acceptText: { color: '#fff', fontWeight: '600' },
  decline: { borderWidth: 1, borderColor: '#c0392b' },
  declineText: { color: '#c0392b', fontWeight: '600' },
  noReview: { color: '#999', fontSize: 13, marginTop: 8, fontStyle: 'italic' },
  reviewBox: { marginTop: 8 },
  stars: { color: '#f5a623', fontSize: 16 },
  reviewComment: { color: '#444', fontSize: 13, marginTop: 4, fontStyle: 'italic' },
});

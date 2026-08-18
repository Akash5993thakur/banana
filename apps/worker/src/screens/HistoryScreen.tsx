import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { collection, getDocs, query, where } from '@react-native-firebase/firestore';
import { Booking, Review, UserProfile, colors, db, fetchReviewForBooking, fetchUserProfile, fetchWorkerStats, fontFamily, spacing, WorkerStats } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

function relativeDate(ms: number) {
  const diffDays = Math.floor((Date.now() - ms) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} days ago`;
}

function HistoryRow({ booking }: { booking: Booking }) {
  const [customer, setCustomer] = useState<UserProfile | null>(null);
  const [review, setReview] = useState<Review | null>(null);

  useEffect(() => {
    fetchUserProfile(booking.customerId).then(setCustomer);
    fetchReviewForBooking(booking.id).then(setReview);
  }, [booking.id, booking.customerId]);

  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.rowService}>{booking.serviceName}</Text>
        <Text style={styles.rowMeta}>
          {customer?.name ?? '…'} · {relativeDate(booking.completedAt ?? booking.createdAt)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={styles.rowPrice}>₹{booking.price}</Text>
        {review && <Text style={styles.rowRating}>{review.rating.toFixed(1)} ★</Text>}
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [stats, setStats] = useState<WorkerStats | null>(null);

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, 'bookings'), where('workerId', '==', profile.uid), where('status', '==', 'completed'));
    getDocs(q).then((snap) => {
      const list = snap.docs
        .map((d) => d.data() as Booking)
        .sort((a, b) => (b.completedAt ?? b.createdAt) - (a.completedAt ?? a.createdAt));
      setBookings(list);
    });
    fetchWorkerStats(profile.uid).then(setStats);
  }, [profile]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Job history</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCell}>
          <Text style={styles.statValue}>₹{stats?.earningsThisMonth ?? 0}</Text>
          <Text style={styles.statLabel}>This month</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={styles.statValue}>{profile?.avgRating ? `${profile.avgRating.toFixed(1)} ★` : '—'}</Text>
          <Text style={styles.statLabel}>Average rating · {profile?.totalJobs ?? 0} jobs</Text>
        </View>
      </View>

      <View style={styles.hr} />

      {!bookings && <ActivityIndicator style={{ marginTop: 24 }} />}
      {bookings && bookings.length === 0 && <Text style={styles.empty}>No completed jobs yet.</Text>}
      {bookings?.map((b) => (
        <HistoryRow key={b.id} booking={b} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, paddingTop: 60, paddingBottom: 40, gap: spacing.s4 },
  title: { fontFamily: fontFamily.heading, fontSize: 20, color: colors.text },
  statsGrid: { flexDirection: 'row', gap: 1, backgroundColor: colors.divider, borderWidth: 1, borderColor: colors.divider },
  statCell: { flex: 1, backgroundColor: colors.bg, padding: spacing.s3, gap: 2 },
  statValue: { fontFamily: fontFamily.heading, fontSize: 18, color: colors.text },
  statLabel: { fontFamily: fontFamily.body, fontSize: 10.5, color: colors.text, opacity: 0.6 },
  hr: { height: 2, backgroundColor: colors.divider },
  empty: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: spacing.s3,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowService: { fontFamily: fontFamily.bodyMedium, fontSize: 13.5, color: colors.text },
  rowMeta: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.6 },
  rowPrice: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  rowRating: { fontFamily: fontFamily.body, fontSize: 11, color: colors.accent700 },
});

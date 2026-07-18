import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Booking, KeyboardDismissView, fetchReviewForBooking, listenBooking, submitReview } from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'BookingDetail'>;

const STATUS_LABEL: Record<Booking['status'], string> = {
  requested: 'Finding a worker for you…',
  matched: 'Worker assigned, awaiting confirmation',
  accepted: 'Worker confirmed',
  in_progress: 'Job in progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function BookingDetailScreen({ route }: Props) {
  const { profile } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [hasReview, setHasReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => listenBooking(route.params.bookingId, setBooking), [route.params.bookingId]);

  useEffect(() => {
    if (booking?.status === 'completed') {
      fetchReviewForBooking(booking.id).then((r) => setHasReview(r !== null));
    }
  }, [booking?.status, booking?.id]);

  const handleSubmitReview = async () => {
    if (!booking || !profile || !booking.workerId || rating === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      await submitReview({
        bookingId: booking.id,
        customerId: profile.uid,
        workerId: booking.workerId,
        rating,
        comment: comment.trim(),
      });
      setHasReview(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (!booking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <KeyboardDismissView style={styles.container}>
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{booking.categoryName}</Text>
      <Text style={styles.status}>{STATUS_LABEL[booking.status]}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Address</Text>
        <Text style={styles.value}>{booking.addressLine}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Pincode</Text>
        <Text style={styles.value}>{booking.pincode}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Scheduled</Text>
        <Text style={styles.value}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Price</Text>
        <Text style={styles.value}>₹{booking.basePrice}</Text>
      </View>

      {booking.status === 'completed' && !hasReview && (
        <View style={styles.reviewBox}>
          <Text style={styles.reviewTitle}>Rate this service</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setRating(n)}>
                <Text style={[styles.star, n <= rating && styles.starFilled]}>★</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Leave a comment (optional)"
            value={comment}
            onChangeText={setComment}
            multiline
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Pressable style={styles.button} onPress={handleSubmitReview} disabled={rating === 0 || submitting}>
            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit rating</Text>}
          </Pressable>
        </View>
      )}

      {booking.status === 'completed' && hasReview && <Text style={styles.thanks}>Thanks for your rating!</Text>}
    </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 32, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700' },
  status: { fontSize: 15, color: '#666', marginTop: 6, marginBottom: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  label: { color: '#888' },
  value: { fontWeight: '500' },
  reviewBox: { marginTop: 32 },
  reviewTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  stars: { flexDirection: 'row', marginBottom: 12 },
  star: { fontSize: 32, color: '#ddd', marginRight: 4 },
  starFilled: { color: '#f5a623' },
  input: {
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
    minHeight: 60,
  },
  button: { backgroundColor: '#111', borderRadius: 10, padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#c0392b', marginBottom: 8 },
  thanks: { marginTop: 32, color: '#2e7d32', fontWeight: '500' },
});

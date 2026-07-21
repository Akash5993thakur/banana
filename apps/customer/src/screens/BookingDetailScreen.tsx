import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check, Phone } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Booking,
  KeyboardDismissView,
  UserProfile,
  colors,
  fetchReviewForBooking,
  fetchUserProfile,
  fontFamily,
  listenBooking,
  spacing,
  submitReview,
} from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'BookingDetail'>;

interface StatusStep {
  label: string;
  done: boolean;
}

function statusSteps(booking: Booking): StatusStep[] {
  const order: Booking['status'][] = ['requested', 'matched', 'accepted', 'in_progress', 'completed'];
  const currentIndex = order.indexOf(booking.status);
  return [
    { label: 'Booking confirmed', done: currentIndex >= 0 },
    { label: 'Worker assigned', done: currentIndex >= 1 },
    { label: 'Job in progress', done: currentIndex >= 3 },
    { label: 'Completed & rated', done: booking.status === 'completed' },
  ];
}

const HEADLINE: Record<Booking['status'], string> = {
  requested: 'Finding a worker for you…',
  matched: 'Worker assigned, awaiting confirmation',
  accepted: 'Your worker is confirmed',
  in_progress: 'Job in progress',
  completed: 'Job completed',
  cancelled: 'Booking cancelled',
};

export default function BookingDetailScreen({ route }: Props) {
  const { profile } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [worker, setWorker] = useState<UserProfile | null>(null);
  const [hasReview, setHasReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => listenBooking(route.params.bookingId, setBooking), [route.params.bookingId]);

  useEffect(() => {
    if (booking?.workerId) fetchUserProfile(booking.workerId).then(setWorker);
  }, [booking?.workerId]);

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
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text style={styles.headline}>{HEADLINE[booking.status]}</Text>

        {worker && (
          <View style={styles.workerCard}>
            <View style={styles.workerAvatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.workerName}>{worker.name}</Text>
              <Text style={styles.workerMeta}>
                {worker.avgRating ? `★ ${worker.avgRating.toFixed(1)} · ` : ''}
                {booking.categoryName} specialist
              </Text>
            </View>
            {worker.phone && (
              <Pressable style={styles.callButton} onPress={() => Linking.openURL(`tel:${worker.phone}`)}>
                <Phone size={16} color={colors.bg} />
              </Pressable>
            )}
          </View>
        )}

        <View style={styles.timeline}>
          {statusSteps(booking).map((step, i) => (
            <View key={i} style={styles.timelineRow}>
              <View style={[styles.timelineDot, step.done && styles.timelineDotDone]}>
                {step.done && <Check size={10} color={colors.bg} />}
              </View>
              <Text style={[styles.timelineLabel, step.done && styles.timelineLabelDone]}>{step.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryKicker}>Booking summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryText}>{booking.serviceName}</Text>
            <Text style={styles.summaryText}>₹{booking.price}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryText}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
            <Text style={styles.summaryText}>{booking.addressLine}</Text>
          </View>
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
            <Pressable style={styles.submitButton} onPress={handleSubmitReview} disabled={rating === 0 || submitting}>
              {submitting ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.submitButtonText}>Submit rating</Text>}
            </Pressable>
          </View>
        )}

        {booking.status === 'completed' && hasReview && <Text style={styles.thanks}>Thanks for your rating!</Text>}
      </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, gap: spacing.s4 },
  headline: { fontFamily: fontFamily.heading, fontSize: 18, color: colors.text },
  workerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  workerAvatar: { width: 44, height: 44, backgroundColor: colors.neutral300 },
  workerName: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.text },
  workerMeta: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.65, marginTop: 2 },
  callButton: { backgroundColor: colors.accent, padding: 10 },
  timeline: { gap: 4 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3, paddingVertical: 6 },
  timelineDot: { width: 18, height: 18, backgroundColor: colors.neutral300, alignItems: 'center', justifyContent: 'center' },
  timelineDotDone: { backgroundColor: colors.accent },
  timelineLabel: { fontFamily: fontFamily.body, fontSize: 13.5, color: colors.text, opacity: 0.5 },
  timelineLabelDone: { fontFamily: fontFamily.bodyMedium, opacity: 1 },
  summaryCard: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, gap: 6 },
  summaryKicker: { fontFamily: fontFamily.heading, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.accent700 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryText: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.text, opacity: 0.75 },
  reviewBox: { gap: spacing.s3 },
  reviewTitle: { fontFamily: fontFamily.heading, fontSize: 14, color: colors.text },
  stars: { flexDirection: 'row', gap: 4 },
  star: { fontSize: 32, color: colors.neutral300 },
  starFilled: { color: colors.accent },
  input: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, fontFamily: fontFamily.body, fontSize: 14, minHeight: 60, color: colors.text },
  submitButton: { backgroundColor: colors.accent, padding: 14, alignItems: 'center' },
  submitButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
  error: { fontFamily: fontFamily.body, fontSize: 12, color: colors.accent700 },
  thanks: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: '#2e7d32' },
});

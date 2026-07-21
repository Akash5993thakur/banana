import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Booking, UserProfile, acceptBooking, colors, declineBooking, fetchUserProfile, fontFamily, listenBooking, spacing } from '@banana/shared';
import type { JobsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<JobsStackParamList, 'JobRequestDetail'>;

export default function JobRequestDetailScreen({ route, navigation }: Props) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [customer, setCustomer] = useState<UserProfile | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => listenBooking(route.params.bookingId, setBooking), [route.params.bookingId]);

  useEffect(() => {
    if (booking?.customerId) fetchUserProfile(booking.customerId).then(setCustomer);
  }, [booking?.customerId]);

  useEffect(() => {
    // If it's no longer awaiting this worker's response (accepted, declined
    // away, or reassigned elsewhere), there's nothing left to show here.
    if (booking && booking.status !== 'matched') navigation.goBack();
  }, [booking, navigation]);

  const handleAccept = async () => {
    if (!booking) return;
    setBusy(true);
    try {
      await acceptBooking(booking.id);
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async () => {
    if (!booking) return;
    setBusy(true);
    try {
      await declineBooking(booking);
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  };

  if (!booking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.bg} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.tag}>NEW REQUEST</Text>
        <View style={{ gap: 4 }}>
          <Text style={styles.title}>{booking.serviceName}</Text>
          <Text style={styles.subtitle}>{booking.categoryName}</Text>
        </View>
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Customer</Text>
            <Text style={styles.detailValue}>{customer?.name ?? '—'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Address</Text>
            <Text style={styles.detailValue}>{booking.addressLine}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Scheduled</Text>
            <Text style={styles.detailValue}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>You earn</Text>
            <Text style={styles.earnValue}>₹{booking.price}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.acceptButton} onPress={handleAccept} disabled={busy}>
          {busy ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <>
              <Text style={styles.acceptText}>Accept job</Text>
              <Check size={14} color={colors.bg} style={{ marginLeft: 'auto' }} />
            </>
          )}
        </Pressable>
        <Pressable style={styles.declineButton} onPress={handleDecline} disabled={busy}>
          <Text style={styles.declineText}>Decline</Text>
          <X size={14} color={colors.bg} style={{ marginLeft: 'auto' }} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral900 },
  content: { flex: 1, padding: spacing.s4, paddingTop: 76, gap: spacing.s4 },
  tag: {
    alignSelf: 'flex-start',
    fontFamily: fontFamily.heading,
    fontSize: 10,
    color: colors.bg,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  title: { fontFamily: fontFamily.heading, fontSize: 22, color: colors.bg },
  subtitle: { fontFamily: fontFamily.body, fontSize: 13, color: colors.bg, opacity: 0.7 },
  detailsCard: { borderWidth: 1, borderColor: 'rgba(243,242,242,0.25)', padding: spacing.s4, gap: spacing.s3 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { fontFamily: fontFamily.body, fontSize: 13, color: colors.bg, opacity: 0.65 },
  detailValue: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.bg },
  earnValue: { fontFamily: fontFamily.heading, fontSize: 14, color: colors.accent400 },
  actions: { padding: spacing.s4, paddingBottom: spacing.s6, gap: spacing.s2 },
  acceptButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, padding: 14 },
  acceptText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
  declineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(243,242,242,0.3)',
    padding: 14,
  },
  declineText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
});

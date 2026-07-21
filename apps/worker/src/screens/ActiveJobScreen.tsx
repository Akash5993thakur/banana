import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Phone } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Booking,
  UserProfile,
  colors,
  fetchUserProfile,
  fontFamily,
  listenBooking,
  spacing,
  updateBookingStatus,
} from '@banana/shared';
import type { JobsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<JobsStackParamList, 'ActiveJob'>;

const STEPS: { key: 'accepted' | 'in_progress' | 'completed'; label: string }[] = [
  { key: 'accepted', label: 'Job accepted' },
  { key: 'in_progress', label: 'Mark as started' },
  { key: 'completed', label: 'Mark as completed' },
];

export default function ActiveJobScreen({ route, navigation }: Props) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [customer, setCustomer] = useState<UserProfile | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => listenBooking(route.params.bookingId, setBooking), [route.params.bookingId]);

  useEffect(() => {
    if (booking?.customerId) fetchUserProfile(booking.customerId).then(setCustomer);
  }, [booking?.customerId]);

  useEffect(() => {
    if (booking?.status === 'completed') navigation.goBack();
  }, [booking?.status, navigation]);

  const handlePrimaryAction = async () => {
    if (!booking) return;
    setBusy(true);
    try {
      await updateBookingStatus(booking.id, booking.status === 'accepted' ? 'in_progress' : 'completed');
    } finally {
      setBusy(false);
    }
  };

  if (!booking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator style={{ marginTop: 40 }} />
      </View>
    );
  }

  const stepDone = (key: string) => {
    const order = ['accepted', 'in_progress', 'completed'];
    return order.indexOf(booking.status) >= order.indexOf(key);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{booking.serviceName}</Text>
          <Text style={styles.tag}>{booking.status === 'accepted' ? 'ACCEPTED' : 'EN ROUTE'}</Text>
        </View>

        {customer && (
          <View style={styles.customerRow}>
            <View style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{customer.name}</Text>
              <Text style={styles.customerAddress}>{booking.addressLine}</Text>
            </View>
            {customer.phone && (
              <Pressable style={styles.callButton} onPress={() => Linking.openURL(`tel:${customer.phone}`)}>
                <Phone size={14} color={colors.text} />
              </Pressable>
            )}
          </View>
        )}

        <View style={styles.detailsCard}>
          <Text style={styles.cardKicker}>Job details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service</Text>
            <Text style={styles.detailValue}>{booking.serviceName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Scheduled</Text>
            <Text style={styles.detailValue}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payout</Text>
            <Text style={styles.payoutValue}>₹{booking.price}</Text>
          </View>
        </View>

        <View>
          {STEPS.map((step) => (
            <View key={step.key} style={styles.stepRow}>
              <View style={[styles.stepDot, stepDone(step.key) && styles.stepDotDone]}>
                {stepDone(step.key) && <Check size={10} color={colors.bg} />}
              </View>
              <Text style={[styles.stepLabel, stepDone(step.key) && styles.stepLabelDone]}>{step.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.bottomBar}>
        <Pressable style={styles.actionButton} onPress={handlePrimaryAction} disabled={busy}>
          {busy ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <Text style={styles.actionButtonText}>
              {booking.status === 'accepted' ? 'Mark as started' : 'Mark as completed'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, padding: spacing.s4, paddingTop: 60, gap: spacing.s4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fontFamily.heading, fontSize: 18, color: colors.text },
  tag: {
    fontFamily: fontFamily.heading,
    fontSize: 10,
    color: colors.bg,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  avatar: { width: 44, height: 44, backgroundColor: colors.neutral300 },
  customerName: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.text },
  customerAddress: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.65, marginTop: 2 },
  callButton: { borderWidth: 1, borderColor: colors.divider, padding: 10 },
  detailsCard: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, gap: 6 },
  cardKicker: { fontFamily: fontFamily.heading, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.accent700 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.text, opacity: 0.75 },
  detailValue: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.text, opacity: 0.75 },
  payoutValue: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3, paddingVertical: 6 },
  stepDot: { width: 18, height: 18, backgroundColor: colors.neutral300, alignItems: 'center', justifyContent: 'center' },
  stepDotDone: { backgroundColor: colors.accent },
  stepLabel: { fontFamily: fontFamily.body, fontSize: 13.5, color: colors.text, opacity: 0.5 },
  stepLabelDone: { fontFamily: fontFamily.bodyMedium, opacity: 1 },
  bottomBar: { borderTopWidth: 2, borderTopColor: colors.divider, padding: spacing.s4, paddingBottom: spacing.s6 },
  actionButton: { backgroundColor: colors.accent, padding: 14, alignItems: 'center' },
  actionButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
});

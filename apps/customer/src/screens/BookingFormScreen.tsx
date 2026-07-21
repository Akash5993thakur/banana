import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Address, colors, createBooking, fetchAddresses, fontFamily, matchBooking, spacing } from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'BookingForm'>;

const TIME_SLOTS = ['9:00 AM', '11:30 AM', '2:00 PM', '4:00 PM', '6:00 PM', '7:30 PM'];

function nextDays(count: number) {
  const days: Date[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

function dayLabel(date: Date, index: number) {
  return index === 0 ? 'TODAY' : date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

export default function BookingFormScreen({ route, navigation }: Props) {
  const { category, service } = route.params;
  const { profile } = useAuth();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const days = useMemo(() => nextDays(4), []);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;
    fetchAddresses(profile.uid).then((list) => {
      setAddresses(list);
      const preferred = list.find((a) => a.isDefault) ?? list[0];
      if (preferred) setSelectedAddressId(preferred.id);
    });
  }, [profile]);

  const selectedAddress = addresses?.find((a) => a.id === selectedAddressId) ?? null;

  const handleSubmit = async () => {
    if (!profile || !selectedAddress) return;
    setError(null);
    setLoading(true);
    try {
      const [hourStr, meridiem] = selectedTime.split(/(?=[AP]M)/);
      const [h, m] = hourStr.trim().split(':').map(Number);
      let hour24 = h % 12;
      if (meridiem === 'PM') hour24 += 12;
      const scheduledAt = new Date(days[selectedDayIndex]);
      scheduledAt.setHours(hour24, m, 0, 0);

      const booking = await createBooking({
        customerId: profile.uid,
        categoryId: category.id,
        categoryName: category.name,
        serviceId: service.id,
        serviceName: service.name,
        price: service.price,
        pincode: selectedAddress.pincode,
        addressLine: selectedAddress.addressLine,
        scheduledAt: scheduledAt.getTime(),
      });
      await matchBooking(booking);
      navigation.replace('BookingDetail', { bookingId: booking.id });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <ArrowLeft size={16} color={colors.text} />
          </Pressable>
          <Text style={styles.title}>{service.name}</Text>
        </View>

        <View style={{ gap: spacing.s2 }}>
          <Text style={styles.sectionTitle}>Address</Text>
          {!addresses && <ActivityIndicator />}
          {addresses && addresses.length === 0 && (
            <Text style={styles.empty}>No saved addresses — add one from the Profile tab first.</Text>
          )}
          {addresses?.map((a) => (
            <Pressable
              key={a.id}
              style={[styles.addressCard, selectedAddressId === a.id && styles.addressCardSelected]}
              onPress={() => setSelectedAddressId(a.id)}
            >
              <MapPin size={16} color={colors.accent700} />
              <View>
                <Text style={styles.addressLabel}>{a.label}</Text>
                <Text style={styles.addressLine}>
                  {a.addressLine}, {a.pincode}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: spacing.s2 }}>
          <Text style={styles.sectionTitle}>Date & time</Text>
          <View style={styles.dateStrip}>
            {days.map((d, i) => (
              <Pressable
                key={i}
                style={[styles.dateCell, selectedDayIndex === i && styles.dateCellSelected]}
                onPress={() => setSelectedDayIndex(i)}
              >
                <Text style={[styles.dateDay, selectedDayIndex === i && styles.dateTextSelected]}>{dayLabel(d, i)}</Text>
                <Text style={[styles.dateNum, selectedDayIndex === i && styles.dateTextSelected]}>{d.getDate()}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.timeGrid}>
            {TIME_SLOTS.map((t) => (
              <Pressable
                key={t}
                style={[styles.timeCell, selectedTime === t && styles.timeCellSelected]}
                onPress={() => setSelectedTime(t)}
              >
                <Text style={[styles.timeText, selectedTime === t && styles.dateTextSelected]}>{t}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Estimated total</Text>
          <Text style={styles.totalValue}>₹{service.price}</Text>
        </View>
        <Pressable style={styles.confirmButton} onPress={handleSubmit} disabled={loading || !selectedAddress}>
          {loading ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <>
              <Text style={styles.confirmButtonText}>Confirm booking</Text>
              <ArrowRight size={14} color={colors.bg} style={{ marginLeft: 'auto' }} />
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: spacing.s4, paddingTop: 60, gap: spacing.s4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  backButton: { borderWidth: 1, borderColor: colors.divider, padding: 8 },
  title: { fontFamily: fontFamily.heading, fontSize: 20, color: colors.text },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: 13, color: colors.text },
  empty: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text, opacity: 0.6 },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  addressCardSelected: { borderColor: colors.accent, borderWidth: 2 },
  addressLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  addressLine: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.65 },
  dateStrip: { flexDirection: 'row', gap: 1, backgroundColor: colors.divider, borderWidth: 1, borderColor: colors.divider },
  dateCell: { flex: 1, backgroundColor: colors.bg, paddingVertical: 9, paddingHorizontal: 8, gap: 2 },
  dateCellSelected: { backgroundColor: colors.accent },
  dateDay: { fontFamily: fontFamily.bodyMedium, fontSize: 10, color: colors.text },
  dateNum: { fontFamily: fontFamily.heading, fontSize: 15, color: colors.text },
  dateTextSelected: { color: colors.bg },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 1, backgroundColor: colors.divider, borderWidth: 1, borderColor: colors.divider },
  timeCell: { width: '33%', backgroundColor: colors.bg, paddingVertical: 9, paddingHorizontal: 10 },
  timeCellSelected: { backgroundColor: colors.accent },
  timeText: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.text },
  error: { fontFamily: fontFamily.body, fontSize: 12, color: colors.accent700 },
  bottomBar: {
    borderTopWidth: 2,
    borderTopColor: colors.divider,
    padding: spacing.s4,
    paddingBottom: spacing.s6,
    backgroundColor: colors.bg,
    gap: spacing.s2,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontFamily: fontFamily.body, fontSize: 11, color: colors.text, opacity: 0.6 },
  totalValue: { fontFamily: fontFamily.heading, fontSize: 18, color: colors.text },
  confirmButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, padding: 14 },
  confirmButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
});

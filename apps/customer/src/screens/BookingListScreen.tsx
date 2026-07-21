import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Booking, colors, fontFamily, listenCustomerBookings, spacing } from '@banana/shared';
import type { BookingsStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookingsStackParamList, 'BookingList'>;

const STATUS_LABEL: Record<Booking['status'], string> = {
  requested: 'Finding a worker…',
  matched: 'Worker assigned',
  accepted: 'Worker confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function BookingListScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!profile) return;
    return listenCustomerBookings(profile.uid, setBookings);
  }, [profile]);

  if (bookings.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No bookings yet — book a service from the Book tab.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.s4 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigation.navigate('BookingDetail', { bookingId: item.id })}>
            <Text style={styles.cardTitle}>{item.serviceName}</Text>
            <Text style={styles.cardStatus}>{STATUS_LABEL[item.status]}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  empty: { fontFamily: fontFamily.body, color: colors.text, opacity: 0.6, textAlign: 'center', marginTop: 40 },
  card: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, marginBottom: spacing.s2 },
  cardTitle: { fontFamily: fontFamily.bodyMedium, fontSize: 15, color: colors.text },
  cardStatus: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.text, opacity: 0.6, marginTop: 4 },
});

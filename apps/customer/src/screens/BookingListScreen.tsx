import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Booking, listenCustomerBookings } from '@banana/shared';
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
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate('BookingDetail', { bookingId: item.id })}
          >
            <Text style={styles.cardTitle}>{item.categoryName}</Text>
            <Text style={styles.cardStatus}>{STATUS_LABEL[item.status]}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 24, backgroundColor: '#fff' },
  empty: { color: '#666', textAlign: 'center', marginTop: 40 },
  card: {
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardStatus: { fontSize: 13, color: '#666', marginTop: 4 },
});

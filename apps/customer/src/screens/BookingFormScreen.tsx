import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardDismissView, createBooking, matchBooking } from '@banana/shared';
import type { BookStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<BookStackParamList, 'BookingForm'>;

function defaultScheduledAt() {
  return new Date(Date.now() + 60 * 60 * 1000);
}

export default function BookingFormScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const { profile } = useAuth();
  const [pincode, setPincode] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [scheduledAt, setScheduledAt] = useState(defaultScheduledAt());
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!profile) return;
    if (pincode.trim().length === 0 || addressLine.trim().length === 0) {
      setError('Please fill in your pincode and address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const booking = await createBooking({
        customerId: profile.uid,
        categoryId: category.id,
        categoryName: category.name,
        basePrice: category.basePrice,
        pincode: pincode.trim(),
        addressLine: addressLine.trim(),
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
    <KeyboardDismissView style={styles.container}>
      <Text style={styles.title}>Book {category.name}</Text>

      <TextInput
        style={styles.input}
        placeholder="Pincode"
        keyboardType="number-pad"
        value={pincode}
        onChangeText={setPincode}
      />
      <TextInput
        style={styles.input}
        placeholder="Address"
        value={addressLine}
        onChangeText={setAddressLine}
      />

      <Pressable style={styles.dateButton} onPress={() => setShowPicker(true)}>
        <Text style={styles.dateButtonText}>{scheduledAt.toLocaleString()}</Text>
      </Pressable>
      {showPicker && (
        <DateTimePicker
          value={scheduledAt}
          mode="datetime"
          minimumDate={new Date()}
          onChange={(_, date) => {
            setShowPicker(Platform.OS === 'ios');
            if (date) setScheduledAt(date);
          }}
        />
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirm booking</Text>}
      </Pressable>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 32, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  dateButtonText: { fontSize: 16 },
  button: {
    backgroundColor: '#111',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#c0392b', marginBottom: 8 },
});

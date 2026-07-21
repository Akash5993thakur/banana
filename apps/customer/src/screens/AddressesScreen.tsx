import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MapPin, Trash2 } from 'lucide-react-native';
import { Address, KeyboardDismissView, colors, deleteAddress, fetchAddresses, fontFamily, saveAddress, spacing } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

export default function AddressesScreen() {
  const { profile } = useAuth();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (profile) fetchAddresses(profile.uid).then(setAddresses).catch(() => setAddresses([]));
  };

  useEffect(load, [profile]);

  const handleAdd = async () => {
    if (!profile || !label.trim() || !addressLine.trim() || !pincode.trim()) return;
    setSaving(true);
    try {
      await saveAddress({ customerId: profile.uid, label: label.trim(), addressLine: addressLine.trim(), pincode: pincode.trim() });
      setLabel('');
      setAddressLine('');
      setPincode('');
      setAdding(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAddress(id);
    load();
  };

  return (
    <KeyboardDismissView style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {!addresses && <ActivityIndicator style={{ marginTop: 24 }} />}
        {addresses?.map((a) => (
          <View key={a.id} style={styles.row}>
            <MapPin size={16} color={colors.accent700} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{a.label}</Text>
              <Text style={styles.rowAddress}>
                {a.addressLine}, {a.pincode}
              </Text>
            </View>
            <Pressable onPress={() => handleDelete(a.id)}>
              <Trash2 size={16} color={colors.accent700} />
            </Pressable>
          </View>
        ))}

        {addresses && addresses.length === 0 && !adding && (
          <Text style={styles.empty}>No saved addresses yet.</Text>
        )}

        {adding ? (
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Label</Text>
              <TextInput style={styles.input} placeholder="Home" value={label} onChangeText={setLabel} />
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Address</Text>
              <TextInput style={styles.input} placeholder="42 Lakeview Rd, Bengaluru" value={addressLine} onChangeText={setAddressLine} />
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Pincode</Text>
              <TextInput style={styles.input} placeholder="560034" keyboardType="number-pad" value={pincode} onChangeText={setPincode} />
            </View>
            <Pressable style={styles.saveButton} onPress={handleAdd} disabled={saving}>
              {saving ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.saveButtonText}>Save address</Text>}
            </Pressable>
          </View>
        ) : (
          <Pressable style={styles.addButton} onPress={() => setAdding(true)}>
            <Text style={styles.addButtonText}>+ Add new address</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, gap: spacing.s3 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  rowLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  rowAddress: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.65, marginTop: 2 },
  empty: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.6 },
  addButton: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, alignItems: 'flex-start' },
  addButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.accent700 },
  form: { gap: spacing.s3, borderWidth: 1, borderColor: colors.divider, padding: spacing.s4 },
  field: { gap: 4 },
  fieldLabel: { fontFamily: fontFamily.heading, fontSize: 11, color: colors.text },
  input: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, fontFamily: fontFamily.body, fontSize: 14, color: colors.text },
  saveButton: { backgroundColor: colors.accent, padding: 14, alignItems: 'center' },
  saveButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
});

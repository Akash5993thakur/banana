import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Category, KeyboardDismissView, fetchCategories, updateWorkerServiceInfo } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { profile, logOut } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [pincodes, setPincodes] = useState((profile?.servicePincodes ?? []).join(', '));
  const [isAvailable, setIsAvailable] = useState(profile?.isAvailable ?? true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const toggleSkill = (id: string) => {
    setSaved(false);
    setSkills((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    if (!profile) return;
    setError(null);
    setSaving(true);
    try {
      await updateWorkerServiceInfo(profile.uid, {
        skills,
        servicePincodes: pincodes
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean),
        isAvailable,
      });
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardDismissView style={styles.container}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.title}>{profile?.name}</Text>
      <Text style={styles.subtitle}>{profile?.email}</Text>

      {(skills.length === 0 || pincodes.trim().length === 0) && (
        <Text style={styles.warning}>Set your skills and service pincodes to start receiving job requests.</Text>
      )}

      <Text style={styles.sectionTitle}>Skills</Text>
      {categories.map((c) => (
        <Pressable key={c.id} style={styles.skillRow} onPress={() => toggleSkill(c.id)}>
          <Text style={styles.skillIcon}>{c.icon}</Text>
          <Text style={styles.skillName}>{c.name}</Text>
          <View style={[styles.checkbox, skills.includes(c.id) && styles.checkboxChecked]} />
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>Service pincodes</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 110001, 110002"
        value={pincodes}
        onChangeText={(v) => {
          setSaved(false);
          setPincodes(v);
        }}
      />

      <View style={styles.availableRow}>
        <Text style={styles.sectionTitle}>Available for jobs</Text>
        <Switch
          value={isAvailable}
          onValueChange={(v) => {
            setSaved(false);
            setIsAvailable(v);
          }}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.button} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{saved ? 'Saved ✓' : 'Save'}</Text>}
      </Pressable>

      <Pressable style={styles.logout} onPress={logOut}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  warning: { color: '#b26a00', backgroundColor: '#fff4e0', padding: 12, borderRadius: 10, marginTop: 16, fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  skillRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  skillIcon: { fontSize: 18, marginRight: 10 },
  skillName: { flex: 1, fontSize: 15 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: '#ccc' },
  checkboxChecked: { backgroundColor: '#111', borderColor: '#111' },
  input: { borderWidth: 1, borderColor: '#e2e2e2', borderRadius: 10, padding: 14, fontSize: 16 },
  availableRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: { backgroundColor: '#111', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 24 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#c0392b', marginTop: 16 },
  logout: { alignItems: 'center', marginTop: 24 },
  logoutText: { color: '#c0392b', fontSize: 16 },
});

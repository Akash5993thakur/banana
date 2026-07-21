import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import {
  Category,
  KeyboardDismissView,
  WorkerStats,
  colors,
  fetchCategories,
  fetchWorkerStats,
  fontFamily,
  spacing,
  updateWorkerServiceInfo,
} from '@banana/shared';
import { useAuth } from '../context/AuthContext';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function initials(name?: string) {
  if (!name) return '';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

export default function HomeScreen() {
  const { profile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [pincodes, setPincodes] = useState((profile?.servicePincodes ?? []).join(', '));
  const [isAvailable, setIsAvailable] = useState(profile?.isAvailable ?? true);
  const [stats, setStats] = useState<WorkerStats | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
    if (profile) fetchWorkerStats(profile.uid).then(setStats).catch(() => {});
  }, [profile]);

  const toggleSkill = (id: string) => {
    setSaved(false);
    setSkills((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const persist = async (next: { skills?: string[]; pincodesText?: string; isAvailable?: boolean }) => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateWorkerServiceInfo(profile.uid, {
        skills: next.skills ?? skills,
        servicePincodes: (next.pincodesText ?? pincodes)
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean),
        isAvailable: next.isAvailable ?? isAvailable,
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardDismissView style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.name}>{profile?.name}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(profile?.name)}</Text>
          </View>
        </View>

        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusKicker}>Status</Text>
            <Text style={styles.statusValue}>{isAvailable ? 'Available for jobs' : 'Not available'}</Text>
          </View>
          <Switch
            value={isAvailable}
            onValueChange={(v) => {
              setIsAvailable(v);
              persist({ isAvailable: v });
            }}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={{ gap: spacing.s2 }}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.tagRow}>
            {categories.map((c) => (
              <Pressable
                key={c.id}
                style={[styles.tag, skills.includes(c.id) ? styles.tagAccent : styles.tagOutline]}
                onPress={() => {
                  toggleSkill(c.id);
                  persist({ skills: skills.includes(c.id) ? skills.filter((s) => s !== c.id) : [...skills, c.id] });
                }}
              >
                <Text style={[styles.tagText, skills.includes(c.id) && styles.tagTextAccent]}>{c.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.s2 }}>
          <Text style={styles.sectionTitle}>Service pincodes</Text>
          <TextInput
            style={styles.input}
            placeholder="560034, 560037, 560095"
            value={pincodes}
            onChangeText={(v) => {
              setSaved(false);
              setPincodes(v);
            }}
            onEndEditing={() => persist({ pincodesText: pincodes })}
          />
          <Text style={styles.hint}>Jobs are matched only within these pincodes.</Text>
        </View>

        <View style={styles.hr} />

        <View style={{ gap: spacing.s2 }}>
          <Text style={styles.sectionTitle}>Today</Text>
          {!stats ? (
            <ActivityIndicator />
          ) : (
            <View style={styles.statsGrid}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{stats.jobsToday}</Text>
                <Text style={styles.statLabel}>Jobs done</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>₹{stats.earningsToday}</Text>
                <Text style={styles.statLabel}>Earnings</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{profile?.avgRating ? profile.avgRating.toFixed(1) : '—'}</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            </View>
          )}
        </View>

        {saving && <ActivityIndicator style={{ marginTop: spacing.s2 }} />}
        {saved && !saving && <Text style={styles.savedText}>Saved ✓</Text>}
      </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.s4, paddingTop: 60, gap: spacing.s4, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  greeting: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text, opacity: 0.65 },
  name: { fontFamily: fontFamily.heading, fontSize: 21, color: colors.text },
  avatar: { width: 36, height: 36, backgroundColor: colors.neutral900, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fontFamily.heading, fontSize: 12, color: colors.bg },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  statusKicker: { fontFamily: fontFamily.heading, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.accent700 },
  statusValue: { fontFamily: fontFamily.heading, fontSize: 16, color: colors.text, marginTop: 2 },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: 14, color: colors.text },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  tag: { paddingHorizontal: spacing.s3, paddingVertical: 6, borderWidth: 1 },
  tagOutline: { borderColor: colors.divider, backgroundColor: 'transparent' },
  tagAccent: { borderColor: colors.accent, backgroundColor: colors.accent },
  tagText: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: colors.text },
  tagTextAccent: { color: colors.bg },
  input: { borderWidth: 1, borderColor: colors.divider, padding: spacing.s3, fontFamily: fontFamily.body, fontSize: 14, color: colors.text },
  hint: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.text, opacity: 0.6 },
  hr: { height: 2, backgroundColor: colors.divider },
  statsGrid: { flexDirection: 'row', gap: 1, backgroundColor: colors.divider, borderWidth: 1, borderColor: colors.divider },
  statCell: { flex: 1, backgroundColor: colors.bg, padding: spacing.s3, gap: 2 },
  statValue: { fontFamily: fontFamily.heading, fontSize: 18, color: colors.text },
  statLabel: { fontFamily: fontFamily.body, fontSize: 10.5, color: colors.text, opacity: 0.6 },
  savedText: { fontFamily: fontFamily.bodyMedium, fontSize: 12.5, color: '#2e7d32' },
});

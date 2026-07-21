import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontFamily, spacing } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { profile, logOut } = useAuth();

  return (
    <View style={styles.container}>
      <View style={{ gap: 2 }}>
        <Text style={styles.name}>{profile?.name}</Text>
        <Text style={styles.meta}>{profile?.email}</Text>
        {profile?.phone && <Text style={styles.meta}>{profile.phone}</Text>}
      </View>

      <Pressable style={styles.logout} onPress={logOut}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.s4, paddingTop: 60, gap: spacing.s6 },
  name: { fontFamily: fontFamily.heading, fontSize: 22, color: colors.text },
  meta: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.65 },
  logout: { marginTop: 'auto', alignItems: 'center', paddingVertical: spacing.s4 },
  logoutText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.accent700 },
});

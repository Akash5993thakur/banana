import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, MapPin } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, fontFamily, spacing } from '@banana/shared';
import type { ProfileStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const { profile, logOut } = useAuth();

  return (
    <View style={styles.container}>
      <View style={{ gap: 2 }}>
        <Text style={styles.name}>{profile?.name}</Text>
        <Text style={styles.meta}>{profile?.email}</Text>
        {profile?.phone && <Text style={styles.meta}>{profile.phone}</Text>}
      </View>

      <Pressable style={styles.row} onPress={() => navigation.navigate('Addresses')}>
        <MapPin size={16} color={colors.accent700} />
        <Text style={styles.rowText}>Addresses</Text>
        <ChevronRight size={16} color={colors.text} style={{ opacity: 0.4 }} />
      </Pressable>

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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
  },
  rowText: { flex: 1, fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.text },
  logout: { marginTop: 'auto', alignItems: 'center', paddingVertical: spacing.s4 },
  logoutText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.accent700 },
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function CustomerHomeScreen() {
  const { profile, logOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi {profile?.name} 👋</Text>
      <Text style={styles.subtitle}>What do you need help with today?</Text>

      {/* TODO: service category grid, request-a-service flow */}

      <Pressable style={styles.logout} onPress={logOut}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 80, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 8 },
  logout: { marginTop: 'auto', marginBottom: 40, alignItems: 'center' },
  logoutText: { color: '#c0392b', fontSize: 16 },
});

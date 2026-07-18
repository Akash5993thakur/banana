import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function WorkerHomeScreen() {
  const { profile, logOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome {profile?.name} 👷</Text>
      <Text style={styles.subtitle}>No job requests yet. We'll notify you when one comes in.</Text>

      {/* TODO: incoming job request list, availability toggle */}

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

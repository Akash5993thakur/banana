import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowRight, Mail, Smartphone } from 'lucide-react-native';
import { colors, fontFamily, spacing } from '../theme';
import { KeyboardDismissView } from './KeyboardDismissView';

interface AuthScreenProps {
  appName: string;
  taglineLogin: string;
  taglineSignup: string;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (params: { name: string; email: string; phone: string; password: string }) => Promise<void>;
}

export function AuthScreen({ appName, taglineLogin, taglineSignup, onLogin, onSignup }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const isSignup = mode === 'signup';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      if (isSignup) {
        await onSignup({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
      } else {
        await onLogin(email.trim(), password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardDismissView style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.kicker}>{appName}</Text>
          <Text style={styles.title}>{isSignup ? 'Create your account' : 'Welcome back'}</Text>
          <Text style={styles.subtitle}>{isSignup ? taglineSignup : taglineLogin}</Text>
        </View>

        <View style={styles.seg}>
          <Pressable style={[styles.segOpt, !isSignup && styles.segOptActive]} onPress={() => setMode('login')}>
            <Text style={[styles.segText, !isSignup && styles.segTextActive]}>Log in</Text>
          </Pressable>
          <Pressable style={[styles.segOpt, isSignup && styles.segOptActive]} onPress={() => setMode('signup')}>
            <Text style={[styles.segText, isSignup && styles.segTextActive]}>Sign up</Text>
          </Pressable>
        </View>

        <View style={styles.fields}>
          {isSignup && (
            <View style={styles.field}>
              <Text style={styles.label}>Full name</Text>
              <TextInput style={styles.input} placeholder="Priya Nair" value={name} onChangeText={setName} />
            </View>
          )}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="priya@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          {isSignup && (
            <View style={styles.field}>
              <Text style={styles.label}>Phone number</Text>
              <TextInput
                style={styles.input}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          )}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
          {isSignup && (
            <View style={styles.field}>
              <Text style={styles.label}>Confirm password</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>
          )}
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.primaryButton} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <>
              <Text style={styles.primaryButtonText}>{isSignup ? 'Create account' : 'Log in'}</Text>
              <ArrowRight size={14} color={colors.bg} style={styles.primaryButtonIcon} />
            </>
          )}
        </Pressable>

        <Pressable onPress={() => setMode(isSignup ? 'login' : 'signup')}>
          <Text style={styles.switchText}>
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Text style={styles.switchLink}>{isSignup ? 'Log in' : 'Create an account'}</Text>
          </Text>
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.secondaryRow}>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => Alert.alert('Coming soon', 'Email link sign-in is not available yet.')}
          >
            <Mail size={16} color={colors.text} />
            <Text style={styles.secondaryButtonText}>Email</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => Alert.alert('Coming soon', 'OTP sign-in is not available yet.')}
          >
            <Smartphone size={16} color={colors.text} />
            <Text style={styles.secondaryButtonText}>OTP</Text>
          </Pressable>
        </View>

        <Text style={styles.terms}>By continuing you agree to our Terms of Service and Privacy Policy.</Text>
      </ScrollView>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: spacing.s6, paddingTop: 76, gap: spacing.s6 },
  header: { gap: 2 },
  kicker: {
    fontFamily: fontFamily.heading,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.accent700,
  },
  title: { fontFamily: fontFamily.heading, fontSize: 22, color: colors.text, marginTop: 4 },
  subtitle: { fontFamily: fontFamily.body, fontSize: 13, color: colors.text, opacity: 0.65 },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: colors.divider },
  segOpt: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segOptActive: { backgroundColor: colors.text },
  segText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  segTextActive: { color: colors.bg },
  fields: { gap: spacing.s4 },
  field: { gap: 4 },
  label: { fontFamily: fontFamily.heading, fontSize: 11, color: colors.text },
  input: {
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.s3,
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.text,
  },
  error: { fontFamily: fontFamily.body, fontSize: 12, color: colors.accent700 },
  primaryButton: {
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.s4,
  },
  primaryButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 14, color: colors.bg },
  primaryButtonIcon: { marginLeft: 'auto' },
  switchText: { fontFamily: fontFamily.body, fontSize: 12, color: colors.text },
  switchLink: { color: colors.accent700, fontFamily: fontFamily.bodyMedium },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.divider },
  dividerText: { fontFamily: fontFamily.body, fontSize: 11, color: colors.text, opacity: 0.55 },
  secondaryRow: { flexDirection: 'row', gap: spacing.s2 },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingVertical: 12,
    paddingHorizontal: spacing.s3,
  },
  secondaryButtonText: { fontFamily: fontFamily.bodyMedium, fontSize: 13, color: colors.text },
  terms: { fontFamily: fontFamily.body, fontSize: 11, color: colors.text, opacity: 0.55, lineHeight: 16 },
});

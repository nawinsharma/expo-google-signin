import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/hooks/use-auth';

export default function DashboardScreen() {
  const router = useRouter();
  const { isLoading, isSignedIn, session, signOut } = useAuth();

  useEffect(() => {
    if (!isLoading && !isSignedIn) {
      router.replace('/(tabs)' as never);
    }
  }, [isLoading, isSignedIn, router]);

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Checking session...</ThemedText>
      </ThemedView>
    );
  }

  if (!isSignedIn) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.card}>
          <ThemedText type="title">Dashboard</ThemedText>
          <ThemedText style={styles.subtitle}>You are not signed in.</ThemedText>
          <Pressable style={styles.button} onPress={() => router.replace('/(tabs)' as never)}>
            <ThemedText type="defaultSemiBold">Go to Home</ThemedText>
          </Pressable>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.card}>
        <ThemedText type="title">Dashboard</ThemedText>
        <ThemedText style={styles.subtitle}>Welcome, {session?.user?.name ?? 'User'}</ThemedText>
        <ThemedText>Role: {session?.user?.role ?? 'CUSTOMER'}</ThemedText>

        <Pressable style={styles.button} onPress={() => router.replace('/(tabs)' as never)}>
          <ThemedText type="defaultSemiBold">Back to Home</ThemedText>
        </Pressable>
        <Pressable
          style={styles.button}
          onPress={() => {
            void signOut();
            router.replace('/(tabs)' as never);
          }}>
          <ThemedText type="defaultSemiBold">Sign out</ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    gap: 8,
    borderRadius: 14,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#9aa0a6',
  },
  subtitle: {
    opacity: 0.85,
  },
  button: {
    marginTop: 8,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#9aa0a6',
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

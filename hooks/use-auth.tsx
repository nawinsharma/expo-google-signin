import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

const AUTH_STORAGE_KEY = 'auth-session';

type AuthUser = {
  id?: string;
  name?: string;
  role?: string;
  phone?: string | null;
};

type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

type AuthContextValue = {
  session: AuthSession | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signIn: (session: AuthSession) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readStoredSession(): Promise<AuthSession | null> {
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    }
    const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

async function writeStoredSession(next: AuthSession | null): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage === 'undefined') return;
      if (next) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      return;
    }
    if (next) {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    } else {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Storage failures are non-fatal; session remains in memory.
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await readStoredSession();
      if (!cancelled && stored) {
        setSession(stored);
      }
      if (!cancelled) {
        setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    isLoading,
    isSignedIn: Boolean(session?.accessToken),
    signIn: async (nextSession) => {
      setSession(nextSession);
      await writeStoredSession(nextSession);
    },
    signOut: async () => {
      setSession(null);
      await writeStoredSession(null);
    },
  }), [isLoading, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

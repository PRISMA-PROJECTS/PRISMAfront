import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider, isFirebaseConfigured } from './firebase.ts';
import {
  buildApiUrl,
  buildAuthHeaders,
  getApiCredentialsMode,
} from './api.ts';
import type { MemberRole, SipTier } from './sip-catalog.ts';

export interface MemberProfile {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  companyName: string;
  documentId: string;
  phone: string;
  role: MemberRole;
  sipTier: SipTier;
}

interface AuthContextValue {
  firebaseUser: User | null;
  member: MemberProfile | null;
  loading: boolean;
  unregisteredEmail: string | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function requestSessionProfile(
  user: User,
  forceRefresh = false
): Promise<Response> {
  const token = await user.getIdToken(forceRefresh);
  const targetUrl = buildApiUrl('/api/me');
  return fetch(targetUrl, {
    credentials: getApiCredentialsMode(targetUrl),
    headers: buildAuthHeaders(token),
  });
}

async function parseResponsePayload(
  response: Response
): Promise<{ json: Record<string, unknown> | null; text: string }> {
  const text = await response.text().catch(() => '');
  if (!text) {
    return { json: null, text: '' };
  }
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object') {
      return { json: parsed as Record<string, unknown>, text };
    }
    return { json: null, text };
  } catch {
    return { json: null, text };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [unregisteredEmail, setUnregisteredEmail] = useState<string | null>(
    null
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchMemberProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setMember(null);
      setUnregisteredEmail(null);
      setAuthError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setAuthError(null);
    try {
      let response = await requestSessionProfile(user, false);

      if (
        response.status === 401 ||
        response.status === 502 ||
        response.status === 503 ||
        response.status === 504
      ) {
        if (response.status >= 500) {
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
        response = await requestSessionProfile(user, response.status === 401);
      }

      const { json: payload, text: rawText } =
        await parseResponsePayload(response);

      if (response.status === 403 && payload?.error === 'unregistered_member') {
        setMember(null);
        setUnregisteredEmail(
          typeof payload.email === 'string'
            ? payload.email
            : (user.email ?? '')
        );
        return;
      }

      if (!response.ok) {
        const serverMsg =
          typeof payload?.message === 'string' ? payload.message : null;
        if (!serverMsg && rawText) {
          console.warn(
            `Unexpected non-JSON auth response (${response.status}):`,
            rawText.slice(0, 240)
          );
        }
        throw new Error(
          serverMsg ??
            `No fue posible validar tu acceso (código ${response.status}).`
        );
      }

      if (!payload || !payload.member) {
        throw new Error('Respuesta inesperada al validar tu membresía.');
      }

      setMember(payload.member as MemberProfile);
      setUnregisteredEmail(null);
    } catch (error) {
      console.error('Error loading member session:', error);
      setMember(null);
      setAuthError(
        error instanceof Error
          ? error.message
          : 'No pudimos conectar con el portal en este momento.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!auth || !isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      void fetchMemberProfile(user);
    });
    return () => unsubscribe();
  }, [fetchMemberProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    if (!auth || !isFirebaseConfigured) {
      setAuthError(
        'Configura las variables de entorno de autenticación para habilitar el acceso.'
      );
      return;
    }
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error) {
      console.error('Google sign-in failed:', error);
      setAuthError(
        'No se completó el inicio de sesión. Verifica la ventana emergente e intenta de nuevo.'
      );
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    if (auth) {
      await signOut(auth);
    }
    setMember(null);
    setUnregisteredEmail(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await fetchMemberProfile(auth?.currentUser ?? null);
  }, [fetchMemberProfile]);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        throw new Error('Debes iniciar sesión primero.');
      }
      const token = await currentUser.getIdToken();
      const targetUrl = buildApiUrl(input);
      const headers = buildAuthHeaders(token, init.headers);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(targetUrl, {
        ...init,
        credentials: getApiCredentialsMode(targetUrl),
        headers,
      });
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        member,
        loading,
        unregisteredEmail,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

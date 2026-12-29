import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AUTH_CLEARED_EVENT,
  AUTH_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  authApi,
  clearAuthHeader,
  getApiErrorMessage,
  getStoredToken,
  setStoredToken,
  userApi,
} from '../api/apiClient';
import { toApiLanguage, toLangCode } from '../utils/languages';
import { AppDataContext } from './contexts';

const VALID_ROLES = new Set(['customer', 'admin']);

const LEGACY_SESSION_KEYS = [
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  'vm_profile',
  'vm_saved_schemes',
  'vm_usr_profile',
  'vm_usr_business',
  'vm_usr_feedbacks',
  'vm_usr_account_password',
];

function isValidUserSnapshot(u) {
  return Boolean(u && u.id && typeof u.role === 'string' && VALID_ROLES.has(u.role));
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidUserSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredUser(nextUser) {
  try {
    if (isValidUserSnapshot(nextUser)) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function purgeAllSessionStorage() {
  setStoredToken('');
  clearAuthHeader();
  try {
    for (const key of LEGACY_SESSION_KEYS) {
      localStorage.removeItem(key);
    }
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Centralized authentication & session provider connected directly to the Express/Prisma backend.
 * Role is always hydrated from PostgreSQL via /api/auth/login or /api/users/profile.
 */
export function AppDataProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => (getStoredToken() ? readStoredUser() : null));
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const clearSession = useCallback((notice = '') => {
    purgeAllSessionStorage();
    setToken('');
    setUser(null);
    setAuthNotice(notice);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(AUTH_CLEARED_EVENT));
    }
  }, []);

  // Listen for global 401 expiration events from apiClient
  useEffect(() => {
    const onExpired = (event) => {
      clearSession(event?.detail?.message || 'Your session has expired. Please login again.');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [clearSession]);

  // Hydrate authoritative user & role from backend on boot / refresh
  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      purgeAllSessionStorage();
      setIsAuthLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    (async () => {
      try {
        const res = await userApi.getProfile({ signal: controller.signal });
        if (!active) return;
        if (isValidUserSnapshot(res?.user)) {
          setUser(res.user);
          writeStoredUser(res.user);
          if (res.user.preferredLanguage) {
            const langCode = toLangCode(res.user.preferredLanguage);
            try {
              localStorage.setItem('vm_language', langCode);
            } catch {
              // ignore storage errors
            }
            window.dispatchEvent(new CustomEvent('vm:sync-language', { detail: { code: langCode } }));
          }
        } else {
          // Reject malformed or invalid role returned by unexpected payload
          clearSession('Invalid account role. Please sign in again.');
        }
      } catch (err) {
        if (!active) return;
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          clearSession(err?.response?.data?.message || 'Session expired. Please login again.');
        }
      } finally {
        if (active) setIsAuthLoading(false);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [clearSession]);

  const applyAuthSuccess = useCallback((data) => {
    // Always clear any prior account's cached data before applying the new session
    purgeAllSessionStorage();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(AUTH_CLEARED_EVENT));
    }

    if (!data?.token || !isValidUserSnapshot(data?.user)) {
      throw new Error('Authentication response did not include a valid user role.');
    }

    setIsLoggingOut(false);
    setAuthNotice('');
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    writeStoredUser(data.user);

    if (data.user.preferredLanguage) {
      const langCode = toLangCode(data.user.preferredLanguage);
      try {
        localStorage.setItem('vm_language', langCode);
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent('vm:sync-language', { detail: { code: langCode } }));
    }
    return data.user;
  }, []);

  /**
   * Calls POST /api/auth/login.
   * When requiredRole is passed (e.g. 'admin' from AdminAuthScreen), rejects mismatches
   * BEFORE storing any token, user snapshot, or language preference.
   */
  const loginUser = useCallback(
    async ({ email, password, requiredRole } = {}) => {
      const data = await authApi.login({
        email: String(email || '').trim(),
        password: String(password || ''),
      });

      if (!isValidUserSnapshot(data?.user)) {
        const err = new Error('Invalid account role returned by server.');
        err.code = 'INVALID_ROLE';
        throw err;
      }

      if (requiredRole && data.user.role !== requiredRole) {
        purgeAllSessionStorage();
        setToken('');
        setUser(null);
        const err = new Error(
          requiredRole === 'admin'
            ? 'Access denied. Administrator credentials are required to sign in here.'
            : 'Please use the Admin login page for administrator accounts.'
        );
        err.code = 'ROLE_MISMATCH';
        throw err;
      }

      return applyAuthSuccess(data);
    },
    [applyAuthSuccess]
  );

  /** Calls POST /api/auth/register (customer role only on backend). */
  const registerUser = useCallback(
    async ({ name, email, password, phone }) => {
      const data = await authApi.register({
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        password: String(password || ''),
        phone: String(phone || '').trim(),
      });
      return applyAuthSuccess(data);
    },
    [applyAuthSuccess]
  );

  const refreshProfile = useCallback(async () => {
    if (!getStoredToken()) return null;
    const res = await userApi.getProfile();
    if (isValidUserSnapshot(res?.user)) {
      setUser(res.user);
      writeStoredUser(res.user);
      return res.user;
    }
    return null;
  }, []);

  const updateUserLocal = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      // Never allow frontend code to mutate the authoritative account role
      const { role: _ignoredRole, ...safePartial } = partial || {};
      const next = { ...prev, ...safePartial };
      writeStoredUser(next);
      return next;
    });
  }, []);

  const persistPreferredLanguage = useCallback(
    async (langCode) => {
      if (!getStoredToken() || !user) return;
      try {
        const res = await userApi.updateOnboarding({
          preferredLanguage: toApiLanguage(langCode),
        });
        if (res?.onboarding) {
          updateUserLocal({
            preferredLanguage: res.onboarding.preferredLanguage,
            onboardingJourney: res.onboarding.onboardingJourney ?? user.onboardingJourney,
            onboardingCompletedAt: res.onboarding.onboardingCompletedAt ?? user.onboardingCompletedAt,
          });
        }
      } catch {
        // Non-blocking: UI language still updates locally
      }
    },
    [user, updateUserLocal]
  );

  const logoutUser = useCallback(() => {
    setIsLoggingOut(true);
    clearSession('');
  }, [clearSession]);

  const clearLogoutFlag = useCallback(() => setIsLoggingOut(false), []);
  const clearAuthNotice = useCallback(() => setAuthNotice(''), []);

  const isAuthenticated = Boolean(token && isValidUserSnapshot(user));

  const hasRole = useCallback(
    (allowedRoles = []) => {
      if (!isAuthenticated) return false;
      if (!allowedRoles || allowedRoles.length === 0) return true;
      return allowedRoles.includes(user.role);
    },
    [isAuthenticated, user]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      isAuthLoading,
      isLoggingOut,
      authNotice,
      hasRole,
      loginUser,
      registerUser,
      logoutUser,
      refreshProfile,
      updateUserLocal,
      persistPreferredLanguage,
      clearLogoutFlag,
      clearAuthNotice,
      getApiErrorMessage,
    }),
    [
      token,
      user,
      isAuthenticated,
      isAuthLoading,
      isLoggingOut,
      authNotice,
      hasRole,
      loginUser,
      registerUser,
      logoutUser,
      refreshProfile,
      updateUserLocal,
      persistPreferredLanguage,
      clearLogoutFlag,
      clearAuthNotice,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

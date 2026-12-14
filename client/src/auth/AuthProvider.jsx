import client from '@/api/client';
import useNavigateToPage from '@/hooks/useNavigateToPage';
import {
  GET_LOGGED_IN_USER_API,
  LOGIN_EMAIL_API,
  SIGNOUT_API,
} from '@/utils/constants/apiRoutes';
import { HOME_PAGE_URL } from '@/utils/constants/routes';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getStoredItem, removeStoredItem, setStoredItem } from '@/utils/functions/safeStorage';

const IS_LOGGED_IN_KEY = 'isLoggedIn';

export function AuthProvider({ children }) {
  const navigateToPage = useNavigateToPage();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // useCallback keeps these the same between renders, so the context value
  // below only changes when the login state does
  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const res = await client.get(GET_LOGGED_IN_USER_API, true);
      const s = res?.data || null;

      const u =
        s?.data?.user ||
        s?.data?.session?.user ||
        s?.session?.user ||
        s?.user ||
        null;

      const foundSession = s?.data?.session || s?.session || null;

      setSession(foundSession);
      setUser(u);
      setIsAuthenticated(Boolean(u));

      if (u) {
        setStoredItem(IS_LOGGED_IN_KEY, 'true');
      } else {
        removeStoredItem(IS_LOGGED_IN_KEY);
      }

      return { ok: true, user: u, session: foundSession };
    } catch (e) {
      setSession(null);
      setUser(null);
      setIsAuthenticated(false);
      removeStoredItem(IS_LOGGED_IN_KEY);

      return { ok: false, error: e };
    } finally {
      setLoading(false);
    }
  }, []);

  // rememberMe false: better-auth's cookie lasts until the browser closes
  const login = useCallback(async (email, password, rememberMe = true) => {
    try {
      await client.post(LOGIN_EMAIL_API, { email, password, rememberMe }, true);

      setStoredItem(IS_LOGGED_IN_KEY, 'true');
      await refresh();

      return { ok: true };
    } catch (e) {
      removeStoredItem(IS_LOGGED_IN_KEY);
      setSession(null);
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);

      return {
        ok: false,
        error: e?.friendlyMessage || 'Unable to sign in.',
      };
    }
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await client.post(SIGNOUT_API, {}, true);
    } catch (e) {
      console.log('logout:error', e);
    }

    removeStoredItem(IS_LOGGED_IN_KEY);

    // Leave the admin page first: clearing the user while still on it would
    // make its guard send us to /login instead of home
    await navigateToPage(HOME_PAGE_URL);

    setSession(null);
    setUser(null);
    setIsAuthenticated(false);
    setLoading(false);
  }, [navigateToPage]);

  useEffect(() => {
    const isLoggedIn = getStoredItem(IS_LOGGED_IN_KEY) === 'true';

    if (isLoggedIn) {
      refresh();
    } else {
      setLoading(false);
    }
  }, [refresh]);

  const value = useMemo(() => {
    return {
      user,
      session,
      loading,
      isAuthenticated,
      refresh,
      login,
      logout,
    };
  }, [user, session, loading, isAuthenticated, refresh, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

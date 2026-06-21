import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/features/auth/api/authApi';
import { tokenStorage } from '@/lib/storage/tokenStorage';
import { registerAuthHandlers } from '@/lib/http/httpClient';
import { logger } from '@/lib/logger/logger';
import type { LoginInput } from '@/features/auth/schemas/auth.schema';
import type { AuthState, Permission, Role, User } from '@/features/auth/types';
import { AuthContext, type AuthContextValue } from './authContext';


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ user: null, status: 'loading' });

  const setSession = useCallback((user: User, accessToken: string) => {
    tokenStorage.set(accessToken);
    setState({ user, status: 'authenticated' });
  }, []);

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    queryClient.clear();
    setState({ user: null, status: 'unauthenticated' });
  }, [queryClient]);

  // Register refresh handlers for the HTTP interceptor (single source of truth).
  useEffect(() => {
    registerAuthHandlers({
      refresh: async () => {
        const { accessToken } = await authApi.refresh();
        tokenStorage.set(accessToken);
        return accessToken;
      },
      onFailure: clearSession,
    });
  }, [clearSession]);

  // Silent session restore on first load.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { accessToken } = await authApi.refresh();
        tokenStorage.set(accessToken);
        const user = await authApi.me();
        if (active) setSession(user, accessToken);
      } catch {
        if (active) setState({ user: null, status: 'unauthenticated' });
      }
    })();
    return () => {
      active = false;
    };
  }, [setSession]);

  const login = useCallback(
    async (credentials: LoginInput) => {
      const { user, accessToken } = await authApi.login(credentials);
      setSession(user, accessToken);
    },
    [setSession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      logger.warn('Logout request failed; clearing client session anyway', { error });
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const hasRole = useCallback((role: Role) => state.user?.roles.includes(role) ?? false, [state.user]);
  const hasPermission = useCallback(
    (permission: Permission) => state.user?.permissions.includes(permission) ?? false,
    [state.user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, logout, hasRole, hasPermission }),
    [state, login, logout, hasRole, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

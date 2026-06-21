import { createContext } from 'react';
import type { AuthState, Permission, Role } from '@/features/auth/types';
import type { LoginInput } from '@/features/auth/schemas/auth.schema';

export interface AuthContextValue extends AuthState {
  login: (credentials: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: Role) => boolean;
  hasPermission: (permission: Permission) => boolean;
}


export const AuthContext = createContext<AuthContextValue | null>(null);

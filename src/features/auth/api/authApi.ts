import { httpClient } from '@/lib/http/httpClient';
import type { LoginInput } from '@/features/auth/schemas/auth.schema';
import type { LoginResponse, AuthTokens, User } from '@/features/auth/types';


export const authApi = {
  login(credentials: LoginInput): Promise<LoginResponse> {
    return httpClient.post<LoginResponse>('/auth/login', credentials).then((r) => r.data);
  },

  
  refresh(): Promise<AuthTokens> {
    return httpClient.post<AuthTokens>('/auth/refresh').then((r) => r.data);
  },

  
  logout(): Promise<void> {
    return httpClient.post('/auth/logout').then(() => undefined);
  },

  
  me(): Promise<User> {
    return httpClient.get<User>('/auth/me').then((r) => r.data);
  },
};

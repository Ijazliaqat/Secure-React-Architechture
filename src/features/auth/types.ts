


export enum Role {
  Admin = 'ADMIN',
  Manager = 'MANAGER',
  Member = 'MEMBER',
}


export type Permission =
  | 'billing:read'
  | 'billing:write'
  | 'users:read'
  | 'users:write';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: Role[];
  permissions: Permission[];
}

export interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
}


export interface AuthTokens {
  accessToken: string;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

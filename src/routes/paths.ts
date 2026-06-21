
export const paths = {
  home: '/',
  login: '/login',
  dashboard: '/dashboard',
  billing: '/billing',
  admin: '/admin',
  forbidden: '/403',
  notFound: '*',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];

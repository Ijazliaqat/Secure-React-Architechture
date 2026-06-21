import { Outlet } from 'react-router-dom';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';


export function RootLayout() {
  return (
    <ErrorBoundary>
      <Outlet />
    </ErrorBoundary>
  );
}

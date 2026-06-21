import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '@/lib/logger/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}
interface State {
  hasError: boolean;
}


export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('Uncaught render error', error, { componentStack: info.componentStack });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div role="alert">
            <h1>Something went wrong</h1>
            <p>Please refresh the page. If the problem persists, contact support.</p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

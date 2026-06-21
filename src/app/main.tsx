import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppProviders } from './AppProviders';
import { env } from '@/config/env';
import '@/styles/globals.css';

async function bootstrap() {
  // Optional: start the Mock Service Worker in dev when enabled.
  if (env.enableMockApi && !env.isProd) {
    const { worker } = await import('@/test/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }

  const rootEl = document.getElementById('root');
  if (!rootEl) throw new Error('Root element #root not found');

  createRoot(rootEl).render(
    <StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();

import './i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './hooks/AuthProvider';
import { ThemeProvider } from './hooks/theme';
import { App } from './App';
import { LanguageRemount } from './i18n/LanguageRemount';
import './index.css';
import { registerServiceWorker } from './lib/registerServiceWorker';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <LanguageRemount>
              <App />
            </LanguageRemount>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}

registerServiceWorker();

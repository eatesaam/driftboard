import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { initErrorReporter } from '@/lib/errorReporter';

export default function App({ Component, pageProps }: AppProps) {
  const [qc] = useState(() => new QueryClient());
  useEffect(() => { initErrorReporter(); }, []);
  return (
    <QueryClientProvider client={qc}>
      <AppLayout>
        <Component {...pageProps} />
      </AppLayout>
    </QueryClientProvider>
  );
}
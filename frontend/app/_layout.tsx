import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../lib/store/useAuthStore';

const queryClient = new QueryClient();

export default function RootLayout() {
  const loadToken = useAuthStore((s) => s.loadToken);
  useEffect(() => { loadToken(); }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}

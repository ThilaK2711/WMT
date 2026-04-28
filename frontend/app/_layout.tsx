import '../global.css';
import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../lib/store/useAuthStore';
import { useThemeStore } from '../lib/store/useThemeStore';
import { View } from 'react-native';

const queryClient = new QueryClient();

export default function RootLayout() {
  const loadToken = useAuthStore((s) => s.loadToken);
  const isDark = useThemeStore((s) => s.isDark);
  
  useEffect(() => { loadToken(); }, []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <View className={`flex-1 ${isDark ? 'dark' : ''}`}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </QueryClientProvider>
  );
}

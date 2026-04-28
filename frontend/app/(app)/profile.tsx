import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../lib/store/useAuthStore';
import { useThemeStore } from '../../lib/store/useThemeStore';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { Reveal, PressableScale, SlideIn, FadeIn } from '../../components/ui/Motion';
import { logoutApi } from '../../lib/api/auth';

function Row({ icon, label, value, isDark }: { icon: string; label: string; value: string; isDark: boolean }) {
  return (
    <View className={`flex-row items-center gap-3 py-3.5 border-b ${isDark ? 'border-slate-700' : 'border-slate-50'}`}>
      <View className={`w-8 h-8 rounded-lg items-center justify-center ${isDark ? 'bg-blue-900' : 'bg-blue-50'}`}>
        <Ionicons name={icon as any} size={16} color={isDark ? '#60a5fa' : '#2563eb'} />
      </View>
      <View className="flex-1">
        <Text className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{label}</Text>
        <Text className={`text-sm font-medium mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, clearToken } = useAuthStore();
  const isDark = useThemeStore((s) => s.isDark);

  async function handleLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out', style: 'destructive',
        onPress: async () => { await logoutApi().catch(() => {}); await clearToken(); router.replace('/(auth)/login'); },
      },
    ]);
  }

  const displayName = profile?.fullName || profile?.username || 'Citizen';
  const initials = (() => {
    const parts = displayName.trim().split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  })();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Reveal delay={0} distance={8}>
          <View className="px-5 pt-6 pb-4">
            <Text className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Profile</Text>
          </View>
        </Reveal>

        {/* Avatar + name */}
        <SlideIn delay={100} from="top">
          <View className="items-center pb-6">
            <View className={`w-20 h-20 rounded-full items-center justify-center mb-3 ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`}>
              <Text className={`font-bold text-2xl ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>{initials}</Text>
            </View>
            <Text className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{displayName}</Text>
            <Text className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>@{profile?.username || '—'}</Text>
          </View>
        </SlideIn>

        {/* Details card */}
        <SlideIn delay={150} from="bottom">
          <View className={`mx-5 rounded-2xl px-4 border mb-4 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
            <Row icon="mail-outline"     label="Email"    value={profile?.email || ''} isDark={isDark} />
            <Row icon="location-outline" label="District" value={profile?.residenceDistrictName || ''} isDark={isDark} />
            <Row icon="shield-outline"   label="Account"  value="Citizen" isDark={isDark} />
          </View>
        </SlideIn>

        {/* Theme Toggle */}
        <SlideIn delay={200} from="bottom">
          <View className="mx-5 mb-4">
            <ThemeToggle />
          </View>
        </SlideIn>

        {/* Logout */}
        <SlideIn delay={250} from="bottom">
          <View className="mx-5">
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.85}
            className={`h-14 rounded-2xl items-center justify-center border flex-row gap-2 ${isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}
          >
            <Ionicons name="log-out-outline" size={18} color={isDark ? '#fca5a5' : '#ef4444'} />
            <Text className={`font-semibold text-base ${isDark ? 'text-red-300' : 'text-red-500'}`}>Log out</Text>
          </TouchableOpacity>
        </View>
        </SlideIn>
      </ScrollView>
    </SafeAreaView>
  );
}

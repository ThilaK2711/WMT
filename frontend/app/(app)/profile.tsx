import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../lib/store/useAuthStore';
import { logoutApi } from '../../lib/api/auth';

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View className="flex-row items-center gap-3 py-3.5 border-b border-slate-50">
      <View className="w-8 h-8 rounded-lg bg-blue-50 items-center justify-center">
        <Ionicons name={icon as any} size={16} color="#2563eb" />
      </View>
      <View className="flex-1">
        <Text className="text-xs text-slate-400 font-medium">{label}</Text>
        <Text className="text-sm text-slate-800 font-medium mt-0.5">{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, clearToken } = useAuthStore();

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
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-5 pt-6 pb-4">
          <Text className="text-xl font-bold text-slate-900">Profile</Text>
        </View>

        {/* Avatar + name */}
        <View className="items-center pb-6">
          <View className="w-20 h-20 rounded-full bg-blue-100 items-center justify-center mb-3">
            <Text className="text-blue-700 font-bold text-2xl">{initials}</Text>
          </View>
          <Text className="text-lg font-bold text-slate-900">{displayName}</Text>
          <Text className="text-sm text-slate-400 mt-0.5">@{profile?.username || '—'}</Text>
        </View>

        {/* Details card */}
        <View className="mx-5 bg-white rounded-2xl px-4 border border-slate-100 mb-4">
          <Row icon="mail-outline"     label="Email"    value={profile?.email || ''} />
          <Row icon="location-outline" label="District" value={profile?.residenceDistrictName || ''} />
          <Row icon="shield-outline"   label="Account"  value="Citizen" />
        </View>

        {/* Logout */}
        <View className="mx-5">
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.85}
            className="h-14 rounded-2xl items-center justify-center border border-red-200 bg-red-50 flex-row gap-2"
          >
            <Ionicons name="log-out-outline" size={18} color="#ef4444" />
            <Text className="text-red-500 font-semibold text-base">Log out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

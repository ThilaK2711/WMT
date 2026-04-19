import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { getMyComplaints } from '../../lib/api/complaints';
import { useAuthStore } from '../../lib/store/useAuthStore';
import type { ComplaintDto, ComplaintStatus } from '../../lib/api/types';

/* ─── Constants ───────────────────────────────────────────── */
const CATEGORY_LABELS: Record<string, string> = {
  road_infrastructure: 'Road & Infrastructure',
  water_supply: 'Water Supply',
  electricity: 'Electricity',
  waste_management: 'Waste Management',
  public_health: 'Public Health',
  education: 'Education',
  police_security: 'Police & Security',
  environment: 'Environment',
  land_housing: 'Land & Housing',
  other: 'Other',
};

const CATEGORY_ICONS: Record<string, string> = {
  road_infrastructure: 'construct-outline',
  water_supply: 'water-outline',
  electricity: 'flash-outline',
  waste_management: 'trash-outline',
  public_health: 'medkit-outline',
  education: 'school-outline',
  police_security: 'shield-outline',
  environment: 'leaf-outline',
  land_housing: 'home-outline',
  other: 'help-circle-outline',
};

const IN_PROGRESS: ComplaintStatus[] = ['under_review', 'assigned', 'awaiting_citizen_details', 'action_taken'];
const RESOLVED: ComplaintStatus[] = ['resolved', 'closed'];

/* ─── Helpers ────────────────────────────────────────────── */
function greeting(fullName: string) {
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const first = fullName.trim().split(' ')[0] || fullName;
  return `Good ${part}, ${first}`;
}

function statusMeta(status: ComplaintStatus): { label: string; bg: string; text: string } {
  if (IN_PROGRESS.includes(status)) return { label: 'IN PROGRESS', bg: 'bg-blue-100', text: 'text-blue-700' };
  if (RESOLVED.includes(status))   return { label: 'RESOLVED',    bg: 'bg-green-100', text: 'text-green-700' };
  if (status === 'rejected')        return { label: 'REJECTED',    bg: 'bg-red-100',   text: 'text-red-600' };
  return                                   { label: 'SUBMITTED',   bg: 'bg-amber-100', text: 'text-amber-700' };
}

function timeAgo(iso: string) {
  try { return formatDistanceToNow(new Date(iso), { addSuffix: true }); }
  catch { return ''; }
}

function initials(name: string) {
  const parts = name.trim().split(' ');
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

/* ─── Sub-components ─────────────────────────────────────── */
function ComplaintCard({ item }: { item: ComplaintDto }) {
  const router = useRouter();
  const meta = statusMeta(item.status);
  const icon = (CATEGORY_ICONS[item.categoryCode] ?? 'help-circle-outline') as any;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push(`/(app)/complaints/${item.id}`)}
      className="bg-white border border-slate-100 rounded-2xl px-4 py-3.5 mb-3"
    >
      <View className="flex-row items-start gap-3">
        <View className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center mt-0.5">
          <Ionicons name={icon} size={20} color="#64748b" />
        </View>
        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2 mb-1">
            <Text className="text-sm font-semibold text-slate-900 flex-1" numberOfLines={2}>
              {CATEGORY_LABELS[item.categoryCode] ?? item.categoryCode}
            </Text>
            <View className={`px-2 py-0.5 rounded-full ${meta.bg}`}>
              <Text className={`text-[10px] font-bold ${meta.text}`}>{meta.label}</Text>
            </View>
          </View>
          <Text className="text-xs text-slate-500 mb-2" numberOfLines={1}>{item.descriptionText}</Text>
          <Text className="text-xs text-slate-400">{timeAgo(item.createdAt)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

/* ─── Screen ─────────────────────────────────────────────── */
export default function HomeScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);

  const [refreshing, setRefreshing] = useState(false);

  const { data: complaints = [], refetch } = useQuery({
    queryKey: ['complaints', 'mine'],
    queryFn: getMyComplaints,
  });

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  const submittedCount  = complaints.filter((c) => c.status === 'submitted').length;
  const inProgressCount = complaints.filter((c) => IN_PROGRESS.includes(c.status)).length;
  const resolvedCount   = complaints.filter((c) => RESOLVED.includes(c.status)).length;
  const recent          = [...complaints].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);

  const displayName = profile?.fullName || profile?.username || 'Citizen';
  const district    = profile?.residenceDistrictName || '';
  const userInitials = initials(displayName);

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      {/* ── Header bar ── */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-3 bg-slate-50">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center">
            <Text className="text-blue-700 font-bold text-sm">{userInitials}</Text>
          </View>
          <View>
            <Text className="text-blue-700 font-bold text-base leading-tight">GovConnect</Text>
            {district ? (
              <View className="flex-row items-center gap-1">
                <Ionicons name="location-outline" size={11} color="#64748b" />
                <Text className="text-slate-500 text-xs">{district}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="notifications-outline" size={24} color="#1d4ed8" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* ── Greeting ── */}
        <View className="mt-4 mb-5">
          <Text className="text-2xl font-bold text-slate-900">{greeting(displayName)}</Text>
          <Text className="text-slate-500 text-sm mt-0.5">Your civic dashboard is up to date.</Text>
        </View>

        {/* ── File a Complaint CTA ── */}
        <TouchableOpacity
          onPress={() => router.push('/(app)/complaints/new/category')}
          activeOpacity={0.88}
          className="bg-blue-700 rounded-2xl px-5 py-4 flex-row items-center justify-between mb-4"
        >
          <View>
            <Text className="text-blue-200 text-xs font-medium mb-0.5">New Request</Text>
            <Text className="text-white text-lg font-bold">File a Complaint</Text>
          </View>
          <View className="w-11 h-11 rounded-full bg-white/20 items-center justify-center">
            <Ionicons name="add" size={26} color="white" />
          </View>
        </TouchableOpacity>

        {/* ── Stats strip ── */}
        <View className="bg-white border border-slate-100 rounded-2xl flex-row mb-6" style={{ overflow: 'hidden' }}>
          {[
            { label: 'SUBMITTED',   count: submittedCount,  accent: '#94a3b8' },
            { label: 'IN PROGRESS', count: inProgressCount, accent: '#3b82f6' },
            { label: 'RESOLVED',    count: resolvedCount,   accent: '#22c55e' },
          ].map((stat, i) => (
            <View
              key={stat.label}
              className="flex-1 items-center py-4"
              style={i > 0 ? { borderLeftWidth: 1, borderLeftColor: '#f1f5f9' } : undefined}
            >
              <Text className="text-xl font-bold text-slate-900">{stat.count}</Text>
              <Text className="text-[10px] font-semibold text-slate-400 mt-0.5 text-center">{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Recent complaints ── */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-base font-bold text-slate-900">Recent complaints</Text>
          <TouchableOpacity onPress={() => router.push('/(app)/complaints/')}>
            <Text className="text-blue-700 font-semibold text-sm">View All</Text>
          </TouchableOpacity>
        </View>

        {recent.length === 0 ? (
          <View className="bg-white border border-slate-100 rounded-2xl items-center py-10 mb-4">
            <Ionicons name="document-outline" size={32} color="#cbd5e1" />
            <Text className="text-slate-400 text-sm mt-2">No complaints yet</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/complaints/new/category')} className="mt-3">
              <Text className="text-blue-700 text-sm font-medium">File your first complaint</Text>
            </TouchableOpacity>
          </View>
        ) : (
          recent.map((c) => <ComplaintCard key={c.id} item={c} />)
        )}

        {/* ── Government notice ── */}
        <View className="bg-white border border-slate-100 rounded-2xl p-4 mt-2">
          <View className="flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full bg-blue-700 items-center justify-center mt-0.5">
              <Ionicons name="megaphone-outline" size={18} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-blue-700 text-[10px] font-bold tracking-widest mb-1">GOVERNMENT NOTICE</Text>
              <Text className="text-slate-900 font-bold text-sm mb-1">New Digital ID registration begins Monday</Text>
              <Text className="text-slate-500 text-xs leading-relaxed">
                Starting next week, all citizens in Sri Lanka can apply for the new unified digital identification cards through the online portal.
              </Text>
              <TouchableOpacity className="mt-2 flex-row items-center gap-1">
                <Text className="text-blue-700 text-xs font-semibold">Read more</Text>
                <Ionicons name="arrow-forward" size={12} color="#1d4ed8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

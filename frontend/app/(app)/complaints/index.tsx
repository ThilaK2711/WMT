import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { getMyComplaints } from '../../../lib/api/complaints';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import type { ComplaintDto, ComplaintStatus } from '../../../lib/api/types';

const CATEGORY_LABELS: Record<string, string> = {
  road_infrastructure: 'Road & Infrastructure', water_supply: 'Water Supply',
  electricity: 'Electricity', waste_management: 'Waste Management', public_health: 'Public Health',
  education: 'Education', police_security: 'Police & Security', environment: 'Environment',
  land_housing: 'Land & Housing', other: 'Other',
};

export default function MyComplaintsScreen() {
  const router = useRouter();
  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints', 'mine'], queryFn: getMyComplaints,
  });

  if (isLoading) return (
    <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center">
      <Text className="text-slate-400">Loading...</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="px-5 pt-6 pb-3 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-slate-900">My Complaints</Text>
        <TouchableOpacity onPress={() => router.push('/(app)/complaints/new/category')}>
          <Text className="text-blue-700 font-medium text-sm">+ New</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={data} keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        renderItem={({ item }: { item: ComplaintDto }) => (
          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push(`/(app)/complaints/${item.id}`)}>
            <Card className="mb-3">
              <View className="flex-row items-start justify-between gap-2 mb-2">
                <Text className="text-xs font-mono text-slate-400">{item.complaintCode}</Text>
                <Badge variant={item.status as ComplaintStatus} />
              </View>
              <Text className="text-sm font-semibold text-slate-800 mb-1">{CATEGORY_LABELS[item.categoryCode] ?? item.categoryCode}</Text>
              <Text className="text-sm text-slate-500 mb-2" numberOfLines={1}>{item.descriptionText}</Text>
              <Text className="text-xs text-slate-400">{item.createdAt ? format(new Date(item.createdAt), 'dd MMM yyyy') : '—'}</Text>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-20 gap-3">
            <Text className="text-4xl">📋</Text>
            <Text className="text-slate-500 font-medium">No complaints yet</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/complaints/new/category')}>
              <Text className="text-blue-700 text-sm font-medium">Submit your first complaint</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

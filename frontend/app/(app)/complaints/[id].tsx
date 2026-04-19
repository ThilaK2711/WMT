import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  Image, Linking, Alert, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { getComplaintTimeline, provideDetails } from '../../../lib/api/complaints';
import { apiClient } from '../../../lib/api/client';
import { PriorityCard } from '../../../components/complaints/PriorityCard';
import type { AttachmentDto, ComplaintStatus, ComplaintTimelineItem, GeminiAnalysis } from '../../../lib/api/types';

/* ─── Constants ────────────────────────────────────────────── */
const CATEGORY_LABELS: Record<string, string> = {
  road_infrastructure: 'Road & Infrastructure', water_supply: 'Water Supply',
  electricity: 'Electricity', waste_management: 'Waste Management',
  public_health: 'Public Health', education: 'Education',
  police_security: 'Police & Security', environment: 'Environment',
  land_housing: 'Land & Housing', other: 'Other',
};
const CATEGORY_ICONS: Record<string, string> = {
  road_infrastructure: 'construct-outline', water_supply: 'water-outline',
  electricity: 'flash-outline', waste_management: 'trash-outline',
  public_health: 'medkit-outline', education: 'school-outline',
  police_security: 'shield-outline', environment: 'leaf-outline',
  land_housing: 'home-outline', other: 'help-circle-outline',
};

/* ─── Helpers ───────────────────────────────────────────────── */
function statusMeta(status: ComplaintStatus) {
  switch (status) {
    case 'submitted':               return { label: 'Submitted',              bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' };
    case 'under_review':            return { label: 'Under Review',           bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' };
    case 'assigned':                return { label: 'Assigned',               bg: '#ede9fe', text: '#5b21b6', dot: '#7c3aed' };
    case 'awaiting_citizen_details':return { label: 'Your Input Needed',      bg: '#fce7f3', text: '#9d174d', dot: '#ec4899' };
    case 'action_taken':            return { label: 'Action Taken',           bg: '#d1fae5', text: '#065f46', dot: '#10b981' };
    case 'resolved':                return { label: 'Resolved',               bg: '#d1fae5', text: '#065f46', dot: '#10b981' };
    case 'closed':                  return { label: 'Closed',                 bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' };
    case 'rejected':                return { label: 'Rejected',               bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' };
    default:                        return { label: status,                   bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' };
  }
}

function timelineIcon(type: ComplaintTimelineItem['type']): { name: string; color: string; bg: string } {
  switch (type) {
    case 'status_change':            return { name: 'git-branch-outline',   color: '#3b82f6', bg: '#dbeafe' };
    case 'authority_response':       return { name: 'chatbubble-outline',    color: '#059669', bg: '#d1fae5' };
    case 'authority_details_request':return { name: 'help-circle-outline',  color: '#d97706', bg: '#fef3c7' };
    case 'citizen_details':          return { name: 'person-outline',        color: '#7c3aed', bg: '#ede9fe' };
    default:                         return { name: 'ellipse-outline',       color: '#94a3b8', bg: '#f1f5f9' };
  }
}

function timelineTitle(item: ComplaintTimelineItem): string {
  switch (item.type) {
    case 'status_change':
      return `Status changed to ${statusMeta(item.toStatus as ComplaintStatus).label}`;
    case 'authority_response':       return 'Authority Response';
    case 'authority_details_request':return 'Authority Requested More Information';
    case 'citizen_details':          return 'You Provided Additional Details';
    default:                         return item.type;
  }
}

/* ─── Screen ────────────────────────────────────────────────── */
export default function ComplaintDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [detailsText, setDetailsText] = useState('');
  const [aiDismissed, setAiDismissed] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['complaint-timeline', id],
    queryFn: () => getComplaintTimeline(id),
    enabled: !!id,
  });

  const { data: attachments = [] } = useQuery<AttachmentDto[]>({
    queryKey: ['complaint-attachments', id],
    queryFn: async () => (await apiClient.get(`/api/complaints/${id}/attachments`)).data,
    enabled: !!id,
  });

  const provideDetailsMutation = useMutation({
    mutationFn: () => provideDetails(id, detailsText.trim()),
    onSuccess: () => {
      setDetailsText('');
      queryClient.invalidateQueries({ queryKey: ['complaint-timeline', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints', 'mine'] });
      Alert.alert('Submitted', 'Your details have been sent to the authority.');
    },
    onError: () => Alert.alert('Error', 'Failed to submit details. Please try again.'),
  });

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#1d4ed8" />
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <Ionicons name="alert-circle-outline" size={48} color="#94a3b8" />
        <Text className="text-slate-500 text-sm mt-3 text-center">Could not load complaint details.</Text>
        <TouchableOpacity onPress={() => refetch()} className="mt-4">
          <Text className="text-blue-700 font-semibold">Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { complaint, timeline } = data;
  const meta = statusMeta(complaint.status);
  const categoryIcon = (CATEGORY_ICONS[complaint.categoryCode] ?? 'help-circle-outline') as any;
  const categoryLabel = CATEGORY_LABELS[complaint.categoryCode] ?? complaint.categoryCode;
  const needsDetails = complaint.status === 'awaiting_citizen_details';
  const aiAnalysis: GeminiAnalysis | null =
    complaint.priority && complaint.aiSummary
      ? { priority: complaint.priority as GeminiAnalysis['priority'], summary: complaint.aiSummary, routing_hint: '' }
      : null;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top', 'bottom']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* Header */}
        <View className="flex-row items-center gap-3 px-4 py-3 bg-white border-b border-slate-100">
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center"
          >
            <Ionicons name="arrow-back" size={18} color="#475569" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-xs font-mono text-slate-400">{complaint.complaintCode}</Text>
            <Text className="text-base font-bold text-slate-900" numberOfLines={1}>{categoryLabel}</Text>
          </View>
          <View className="px-3 py-1 rounded-full" style={{ backgroundColor: meta.bg }}>
            <Text className="text-xs font-bold" style={{ color: meta.text }}>{meta.label}</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Complaint card ── */}
          <View className="bg-white rounded-2xl border border-slate-100 p-4 mt-4">
            <View className="flex-row items-center gap-3 mb-3">
              <View className="w-10 h-10 rounded-xl bg-blue-50 items-center justify-center">
                <Ionicons name={categoryIcon} size={20} color="#1d4ed8" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900">{categoryLabel}</Text>
                <Text className="text-xs text-slate-400">
                  {format(new Date(complaint.createdAt), 'dd MMM yyyy · HH:mm')}
                </Text>
              </View>
            </View>
            <Text className="text-sm text-slate-700 leading-relaxed">{complaint.descriptionText}</Text>
          </View>

          {/* ── AI Analysis ── */}
          {aiAnalysis && !aiDismissed && (
            <View className="mt-3">
              <PriorityCard analysis={aiAnalysis} onDismiss={() => setAiDismissed(true)} />
            </View>
          )}

          {/* ── Needs input alert ── */}
          {needsDetails && (
            <View className="bg-pink-50 border border-pink-200 rounded-2xl p-4 mt-3 flex-row gap-3 items-start">
              <Ionicons name="alert-circle" size={20} color="#ec4899" style={{ marginTop: 1 }} />
              <View className="flex-1">
                <Text className="text-sm font-bold text-pink-800 mb-1">Action Required</Text>
                <Text className="text-xs text-pink-700 leading-relaxed">
                  The authority has requested additional information. Please provide your response below.
                </Text>
              </View>
            </View>
          )}

          {/* ── Attachments ── */}
          {attachments.length > 0 && (
            <View className="mt-4">
              <Text className="text-sm font-bold text-slate-700 mb-2">Evidence</Text>
              <View className="gap-2">
                {attachments.map((att) => {
                  const isImage = att.mimeType.startsWith('image/');
                  return (
                    <TouchableOpacity
                      key={att.id}
                      onPress={() => Linking.openURL(att.downloadUrl)}
                      activeOpacity={0.8}
                      className="bg-white border border-slate-100 rounded-2xl p-3 flex-row items-center gap-3"
                    >
                      {isImage ? (
                        <Image
                          source={{ uri: att.downloadUrl }}
                          className="w-14 h-14 rounded-xl bg-slate-200"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-14 h-14 rounded-xl bg-slate-100 items-center justify-center">
                          <Ionicons name="document-text-outline" size={24} color="#64748b" />
                        </View>
                      )}
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-slate-800" numberOfLines={1}>
                          {att.originalName}
                        </Text>
                        <Text className="text-xs text-slate-400 mt-0.5">
                          {att.uploaderType === 'AUTHORITY' ? 'Added by authority' : 'Your upload'} ·{' '}
                          {(att.fileSizeBytes / 1024).toFixed(0)} KB
                        </Text>
                      </View>
                      <Ionicons name="download-outline" size={18} color="#94a3b8" />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* ── Timeline ── */}
          <View className="mt-4">
            <Text className="text-sm font-bold text-slate-700 mb-3">Activity Timeline</Text>
            {timeline.length === 0 ? (
              <View className="bg-white border border-slate-100 rounded-2xl p-4 items-center">
                <Text className="text-slate-400 text-sm">No activity yet</Text>
              </View>
            ) : (
              <View>
                {[...timeline].reverse().map((item, index) => {
                  const icon = timelineIcon(item.type);
                  const isAuthResponse = item.type === 'authority_response';
                  const isDetailsRequest = item.type === 'authority_details_request';
                  const isLast = index === timeline.length - 1;
                  return (
                    <View key={index} className="flex-row gap-3">
                      {/* Line + dot */}
                      <View className="items-center" style={{ width: 36 }}>
                        <View
                          className="w-9 h-9 rounded-full items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: icon.bg }}
                        >
                          <Ionicons name={icon.name as any} size={16} color={icon.color} />
                        </View>
                        {!isLast && <View className="flex-1 w-0.5 bg-slate-100 my-1" />}
                      </View>

                      {/* Content */}
                      <View className="flex-1 pb-4">
                        <Text className="text-xs font-bold text-slate-700">{timelineTitle(item)}</Text>
                        <Text className="text-xs text-slate-400 mt-0.5">
                          {format(new Date(item.createdAt), 'dd MMM yyyy · HH:mm')}
                        </Text>
                        {item.message ? (
                          <View
                            className="mt-2 rounded-xl p-3"
                            style={{
                              backgroundColor: isAuthResponse ? '#f0fdf4'
                                : isDetailsRequest ? '#fefce8'
                                : '#f8fafc',
                            }}
                          >
                            <Text className="text-sm text-slate-700 leading-relaxed">{item.message}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* ── Provide details form ── */}
          {needsDetails && (
            <View className="mt-2 bg-white border border-pink-200 rounded-2xl p-4">
              <Text className="text-sm font-bold text-slate-800 mb-3">Your Response</Text>
              <TextInput
                value={detailsText}
                onChangeText={setDetailsText}
                placeholder="Provide the requested information here..."
                multiline
                textAlignVertical="top"
                placeholderTextColor="#94a3b8"
                android_includeFontPadding={false}
                style={{ minHeight: 120, fontSize: 14, color: '#0f172a' }}
                className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 mb-3"
              />
              <TouchableOpacity
                onPress={() => {
                  if (!detailsText.trim()) return;
                  provideDetailsMutation.mutate();
                }}
                disabled={!detailsText.trim() || provideDetailsMutation.isPending}
                activeOpacity={0.85}
                className={`h-12 rounded-xl items-center justify-center flex-row gap-2
                  ${detailsText.trim() && !provideDetailsMutation.isPending ? 'bg-blue-700' : 'bg-blue-300'}`}
              >
                {provideDetailsMutation.isPending
                  ? <ActivityIndicator size="small" color="white" />
                  : <Ionicons name="send-outline" size={16} color="white" />
                }
                <Text className="text-white font-semibold text-sm">
                  {provideDetailsMutation.isPending ? 'Sending...' : 'Submit Response'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

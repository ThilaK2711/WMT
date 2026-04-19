import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import type { ComplaintDto, ComplaintStatus } from '../../lib/api/types';

const CATEGORY_LABELS: Record<string, string> = {
  road_infrastructure: 'Road & Infrastructure', water_supply: 'Water Supply',
  electricity: 'Electricity', waste_management: 'Waste Management',
  public_health: 'Public Health', education: 'Education',
  police_security: 'Police & Security', environment: 'Environment',
  land_housing: 'Land & Housing', other: 'Other',
};

const TARGET_LABELS: Record<string, string> = {
  department: 'Department', statutory_board: 'Statutory Board',
  district: 'Public / Civilian', official: 'Official Complaint',
};

type StatusMeta = { label: string; dot: string; text: string };

function statusMeta(s: ComplaintStatus): StatusMeta {
  switch (s) {
    case 'submitted':                return { label: 'Submitted',         dot: '#f59e0b', text: '#92400e' };
    case 'under_review':             return { label: 'Under Review',      dot: '#3b82f6', text: '#1e40af' };
    case 'assigned':                 return { label: 'Assigned',          dot: '#7c3aed', text: '#5b21b6' };
    case 'awaiting_citizen_details': return { label: 'Your Input Needed', dot: '#ec4899', text: '#9d174d' };
    case 'action_taken':             return { label: 'Action Taken',      dot: '#10b981', text: '#065f46' };
    case 'resolved':                 return { label: 'Resolved',          dot: '#10b981', text: '#065f46' };
    case 'closed':                   return { label: 'Closed',            dot: '#94a3b8', text: '#475569' };
    case 'rejected':                 return { label: 'Rejected',          dot: '#ef4444', text: '#991b1b' };
    default:                         return { label: s,                   dot: '#94a3b8', text: '#475569' };
  }
}

function statusProgress(s: ComplaintStatus): { pct: number; color: string } {
  switch (s) {
    case 'submitted':                return { pct: 0.05, color: '#f59e0b' };
    case 'under_review':             return { pct: 0.25, color: '#3b82f6' };
    case 'assigned':                 return { pct: 0.40, color: '#7c3aed' };
    case 'awaiting_citizen_details': return { pct: 0.55, color: '#ec4899' };
    case 'action_taken':             return { pct: 0.75, color: '#6366f1' };
    case 'resolved':                 return { pct: 1.00, color: '#10b981' };
    case 'closed':                   return { pct: 1.00, color: '#94a3b8' };
    case 'rejected':                 return { pct: 1.00, color: '#ef4444' };
    default:                         return { pct: 0.05, color: '#94a3b8' };
  }
}

const PRIORITY_STYLE: Record<string, { bg: string; text: string }> = {
  HIGH:   { bg: '#fee2e2', text: '#dc2626' },
  MEDIUM: { bg: '#fef3c7', text: '#d97706' },
  LOW:    { bg: '#dcfce7', text: '#16a34a' },
};

export function ComplaintCard({ item }: { item: ComplaintDto }) {
  const router = useRouter();
  const sm = statusMeta(item.status);
  const prog = statusProgress(item.status);
  const priorityStyle = item.priority ? PRIORITY_STYLE[item.priority] : null;
  const displayText = item.aiSummary || item.descriptionText;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push(`/(app)/complaints/${item.id}`)}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
      }}
    >
      {/* ── Row 1: code + status ── */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ fontSize: 11, fontFamily: 'monospace', color: '#94a3b8', letterSpacing: 0.3 }}>
          {item.complaintCode}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: sm.dot }} />
          <Text style={{ fontSize: 11, fontWeight: '600', color: sm.text }}>{sm.label}</Text>
        </View>
      </View>

      {/* ── Row 2: description ── */}
      <Text
        numberOfLines={2}
        style={{ fontSize: 14, fontWeight: '700', color: '#0f172a', lineHeight: 20, marginBottom: 10 }}
      >
        {displayText}
      </Text>

      {/* ── Row 3: priority pill ── */}
      {priorityStyle && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 4,
            backgroundColor: priorityStyle.bg, borderRadius: 20,
            paddingHorizontal: 10, paddingVertical: 3,
          }}>
            <Text style={{ fontSize: 11, color: priorityStyle.text }}>→</Text>
            <Text style={{ fontSize: 11, fontWeight: '600', color: priorityStyle.text }}>
              {item.priority!.charAt(0) + item.priority!.slice(1).toLowerCase()}
            </Text>
          </View>
        </View>
      )}

      {/* ── Row 4: progress bar ── */}
      <View style={{ height: 4, backgroundColor: '#f1f5f9', borderRadius: 2, marginBottom: 12, overflow: 'hidden' }}>
        <View style={{ height: 4, width: `${prog.pct * 100}%`, backgroundColor: prog.color, borderRadius: 2 }} />
      </View>

      {/* ── Row 5: footer ── */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="person-outline" size={12} color="#94a3b8" />
          <Text style={{ fontSize: 11, color: '#94a3b8' }}>
            {TARGET_LABELS[item.targetType] ?? item.targetType}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="calendar-outline" size={12} color="#94a3b8" />
          <Text style={{ fontSize: 11, color: '#94a3b8' }}>
            {format(new Date(item.createdAt), 'MMM dd, yyyy')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

import { View, Text, TouchableOpacity } from 'react-native';
import type { GeminiAnalysis } from '../../lib/api/types';

const P = {
  HIGH:   { bg: 'bg-red-50',   border: 'border-red-200',   text: 'text-red-700',   badge: 'bg-red-100' },
  MEDIUM: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100' },
  LOW:    { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', badge: 'bg-green-100' },
};

export function PriorityCard({ analysis, onDismiss }: { analysis: GeminiAnalysis; onDismiss: () => void }) {
  const s = P[analysis.priority];
  return (
    <View className={`rounded-xl border p-3 gap-2 ${s.bg} ${s.border}`}>
      <View className="flex-row items-center justify-between">
        <View className={`px-2 py-0.5 rounded-full ${s.badge}`}>
          <Text className={`text-xs font-semibold ${s.text}`}>{analysis.priority} PRIORITY</Text>
        </View>
        <TouchableOpacity onPress={onDismiss}><Text className="text-slate-400 text-xs">Dismiss</Text></TouchableOpacity>
      </View>
      <Text className="text-sm text-slate-700">{analysis.summary}</Text>
      <Text className="text-xs text-slate-500 italic">{analysis.routing_hint}</Text>
    </View>
  );
}

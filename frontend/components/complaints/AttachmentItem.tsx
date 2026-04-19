import { View, Text, TouchableOpacity } from 'react-native';
import type { PendingFile } from '../../lib/store/useComplaintDraftStore';

export function AttachmentItem({ file, onRemove, isChecking }: { file: PendingFile; onRemove: () => void; isChecking?: boolean }) {
  const ext = file.name.split('.').pop()?.toUpperCase() ?? 'FILE';
  return (
    <View className="flex-row items-center gap-3 py-2.5 border-b border-slate-100">
      <View className="w-10 h-10 bg-slate-100 rounded-lg items-center justify-center">
        <Text className="text-xs font-bold text-slate-500">{ext}</Text>
      </View>
      <View className="flex-1 gap-1">
        <Text className="text-sm font-medium text-slate-800" numberOfLines={1}>{file.name}</Text>
        {isChecking && <Text className="text-xs text-blue-500">Checking image...</Text>}
        {!isChecking && file.aiLabel && (
          <View className="flex-row items-center gap-1">
            <View className={`w-2 h-2 rounded-full ${file.aiLabel === 'AI GENERATED' ? 'bg-red-500' : 'bg-green-500'}`} />
            <Text className={`text-xs font-medium ${file.aiLabel === 'AI GENERATED' ? 'text-red-600' : 'text-green-600'}`}>
              {file.aiLabel} ({Math.round((file.aiProbability ?? 0) * 100)}%)
            </Text>
          </View>
        )}
      </View>
      <TouchableOpacity onPress={onRemove} className="p-1">
        <Text className="text-slate-400 text-lg">×</Text>
      </TouchableOpacity>
    </View>
  );
}

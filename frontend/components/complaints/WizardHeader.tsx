import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function WizardHeader({
  onClose, step, total = 5,
}: { onClose: () => void; step: number; total?: number }) {
  return (
    <>
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={22} color="#1d4ed8" />
        </TouchableOpacity>
        <Text className="text-blue-700 font-bold text-base">File a Complaint</Text>
        <View className="bg-slate-100 px-2.5 py-1 rounded-full">
          <Text className="text-xs text-slate-600 font-semibold">Step {step} of {total}</Text>
        </View>
      </View>
      {/* 5-dash progress */}
      <View className="flex-row gap-1.5 px-5 pb-3">
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            className={`flex-1 h-1 rounded-full ${i < step ? 'bg-blue-700' : 'bg-slate-200'}`}
          />
        ))}
      </View>
    </>
  );
}

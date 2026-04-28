import { TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../lib/store/useThemeStore';

export function ThemeToggle() {
  const isDark = useThemeStore((s) => s.isDark);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  return (
    <TouchableOpacity
      className={`flex-row items-center justify-between px-4 py-3 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}
      onPress={toggleTheme}
    >
      <View className="flex-row items-center gap-3">
        <Ionicons
          name={isDark ? 'moon' : 'sunny'}
          size={20}
          color={isDark ? '#fbbf24' : '#f59e0b'}
        />
        <Text className={`text-base font-medium ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </Text>
      </View>
      <View
        className={`w-12 h-6 rounded-full ${isDark ? 'bg-blue-600' : 'bg-slate-300'} justify-center ${isDark ? 'items-end' : 'items-start'} px-1`}
      >
        <View className="w-5 h-5 rounded-full bg-white" />
      </View>
    </TouchableOpacity>
  );
}

import { TextInput, Text, View, TextInputProps, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../lib/store/useThemeStore';

interface InputProps extends TextInputProps { label?: string; error?: string; secureToggle?: boolean; }

export function Input({ label, error, secureToggle, style, ...props }: InputProps) {
  const [visible, setVisible] = useState(false);
  const isDark = useThemeStore((s) => s.isDark);
  const bgColor = isDark ? '#1f2937' : '#ffffff';
  const textColor = isDark ? '#f3f4f6' : '#0f172a';
  const borderColor = error ? '#f87171' : (isDark ? '#374151' : '#e2e8f0');
  const iconColor = isDark ? '#9ca3af' : '#64748b';
  
  return (
    <View className="gap-1.5">
      {label && <Text className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{label}</Text>}
      <View>
        <TextInput
          {...props}
          secureTextEntry={secureToggle ? !visible : props.secureTextEntry}
          className={`border rounded-xl px-4 py-3.5 ${isDark ? 'bg-slate-700 dark:bg-slate-700' : 'bg-white'} ${error ? 'border-red-400' : (isDark ? 'border-slate-600' : 'border-slate-200')} ${secureToggle ? 'pr-12' : ''}`}
          placeholderTextColor={isDark ? '#9ca3af' : '#94a3b8'}
          android_includeFontPadding={false}
          style={[{ fontSize: 16, color: textColor }, style]}
        />
        {secureToggle && (
          <TouchableOpacity
            className="absolute right-4 top-0 bottom-0 justify-center"
            onPress={() => setVisible((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={iconColor} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text className="text-xs text-red-500">{error}</Text>}
    </View>
  );
}

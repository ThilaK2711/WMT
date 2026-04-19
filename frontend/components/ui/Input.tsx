import { TextInput, Text, View, TextInputProps, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps { label?: string; error?: string; secureToggle?: boolean; }

export function Input({ label, error, secureToggle, style, ...props }: InputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <View className="gap-1.5">
      {label && <Text className="text-sm font-semibold text-slate-700">{label}</Text>}
      <View>
        <TextInput
          {...props}
          secureTextEntry={secureToggle ? !visible : props.secureTextEntry}
          className={`border rounded-xl px-4 py-3.5 bg-white ${error ? 'border-red-400' : 'border-slate-200'} ${secureToggle ? 'pr-12' : ''}`}
          placeholderTextColor="#94a3b8"
          android_includeFontPadding={false}
          style={[{ fontSize: 16, color: '#0f172a' }, style]}
        />
        {secureToggle && (
          <TouchableOpacity
            className="absolute right-4 top-0 bottom-0 justify-center"
            onPress={() => setVisible((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color="#64748b" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text className="text-xs text-red-500">{error}</Text>}
    </View>
  );
}

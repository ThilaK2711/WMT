import { View, Text, TouchableOpacity, Modal, FlatList, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { useThemeStore } from '../../lib/store/useThemeStore';

interface SelectOption { id: string; name: string; }
interface SelectProps {
  label?: string; placeholder?: string; options: SelectOption[];
  value: string; onChange: (id: string) => void; disabled?: boolean; searchable?: boolean;
}

export function Select({ label, placeholder = 'Select...', options, value, onChange, disabled, searchable }: SelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const isDark = useThemeStore((s) => s.isDark);
  const selected = options.find((o) => o.id === value);
  const filtered = searchable ? options.filter((o) => o.name.toLowerCase().includes(query.toLowerCase())) : options;

  return (
    <View className="gap-1.5">
      {label && <Text className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{label}</Text>}
      <TouchableOpacity
        className={`border rounded-xl px-4 py-3.5 flex-row justify-between items-center ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-200'} ${disabled ? 'opacity-50' : ''}`}
        onPress={() => !disabled && setOpen(true)} activeOpacity={0.8}
      >
        <Text className={selected ? (isDark ? 'text-slate-100 text-base' : 'text-slate-900 text-base') : (isDark ? 'text-slate-400 text-base' : 'text-slate-400 text-base')}>{selected?.name ?? placeholder}</Text>
        <Text className={isDark ? 'text-slate-400' : 'text-slate-400'}>▾</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
        <View className={`flex-1 ${isDark ? 'bg-black/60' : 'bg-black/40'} justify-end`}>
          <View className={`${isDark ? 'bg-slate-800' : 'bg-white'} rounded-t-3xl max-h-[70%]`}>
            <View className={`p-4 ${isDark ? 'border-b border-slate-700' : 'border-b border-slate-100'} flex-row justify-between items-center`}>
              <Text className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{label ?? 'Select'}</Text>
              <TouchableOpacity onPress={() => { setOpen(false); setQuery(''); }}>
                <Text className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Close</Text>
              </TouchableOpacity>
            </View>
            {searchable && (
              <View className="px-4 py-2">
                <TextInput value={query} onChangeText={setQuery} placeholder="Search..."
                  className={`border rounded-xl px-3 py-2.5 text-base ${isDark ? 'bg-slate-700 border-slate-600 text-slate-100' : 'bg-white border-slate-200'}`}
                  placeholderTextColor={isDark ? '#9ca3af' : '#94a3b8'} autoFocus />
              </View>
            )}
            <FlatList
              data={filtered} keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  className={`px-4 py-3.5 ${isDark ? 'border-b border-slate-700' : 'border-b border-slate-50'} ${item.id === value ? (isDark ? 'bg-blue-900' : 'bg-blue-50') : ''}`}
                  onPress={() => { onChange(item.id); setOpen(false); setQuery(''); }}
                >
                  <Text className={`text-base ${item.id === value ? (isDark ? 'text-blue-400 font-medium' : 'text-blue-700 font-medium') : (isDark ? 'text-slate-200' : 'text-slate-800')}`}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

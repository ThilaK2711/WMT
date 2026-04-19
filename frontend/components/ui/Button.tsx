import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';

interface ButtonProps {
  label: string; onPress: () => void; disabled?: boolean;
  loading?: boolean; variant?: 'primary' | 'outline' | 'ghost'; fullWidth?: boolean;
}

export function Button({ label, onPress, disabled, loading, variant = 'primary', fullWidth }: ButtonProps) {
  const base = 'rounded-xl py-3.5 px-6 items-center justify-center flex-row gap-2';
  const variants = { primary: 'bg-blue-700', outline: 'border border-blue-700 bg-transparent', ghost: 'bg-transparent' };
  const textVariants = { primary: 'text-white font-semibold text-base', outline: 'text-blue-700 font-semibold text-base', ghost: 'text-slate-600 font-medium text-base' };
  return (
    <TouchableOpacity
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? 'opacity-50' : ''}`}
      onPress={onPress} disabled={disabled || loading} activeOpacity={0.8}
    >
      {loading && <ActivityIndicator size="small" color={variant === 'primary' ? '#fff' : '#1d4ed8'} />}
      <Text className={textVariants[variant]}>{label}</Text>
    </TouchableOpacity>
  );
}

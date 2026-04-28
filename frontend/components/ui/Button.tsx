import { TouchableOpacity, Text, ActivityIndicator, Animated } from 'react-native';
import { useRef, useEffect } from 'react';

interface ButtonProps {
  label: string; onPress: () => void; disabled?: boolean;
  loading?: boolean; variant?: 'primary' | 'outline' | 'ghost'; fullWidth?: boolean;
}

export function Button({ label, onPress, disabled, loading, variant = 'primary', fullWidth }: ButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    onPress();
  };

  const base = 'rounded-xl py-3.5 px-6 items-center justify-center flex-row gap-2';
  const variants = { 
    primary: 'bg-blue-700 dark:bg-blue-600', 
    outline: 'border border-blue-700 bg-transparent dark:border-blue-500', 
    ghost: 'bg-transparent' 
  };
  const textVariants = { 
    primary: 'text-white font-semibold text-base', 
    outline: 'text-blue-700 dark:text-blue-400 font-semibold text-base', 
    ghost: 'text-slate-600 dark:text-slate-300 font-medium text-base' 
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? 'opacity-50' : ''}`}
        onPress={handlePress} 
        disabled={disabled || loading} 
        activeOpacity={0.8}
      >
        {loading && <ActivityIndicator size="small" color={variant === 'primary' ? '#fff' : '#1d4ed8'} />}
        <Text className={textVariants[variant]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

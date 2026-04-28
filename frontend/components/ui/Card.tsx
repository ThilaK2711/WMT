import { View, ViewProps, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { Easing } from 'react-native';

interface CardProps extends ViewProps {
  className?: string;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <View 
      className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 ${className}`} 
      {...props}
    >
      {children}
    </View>
  );
}

// Animated Card with entrance animation
interface AnimatedCardProps extends ViewProps {
  className?: string;
  delay?: number;
  animated?: boolean;
}

export function AnimatedCard({ 
  children, 
  className = '', 
  delay = 0,
  animated = true,
  ...props 
}: AnimatedCardProps) {
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [scaleAnim, opacityAnim, delay, animated]);

  return (
    <Animated.View
      style={[
        {
          opacity: animated ? opacityAnim : 1,
          transform: [{ scale: animated ? scaleAnim : 1 }],
        },
      ]}
    >
      <View 
        className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 ${className}`} 
        {...props}
      >
        {children}
      </View>
    </Animated.View>
  );
}

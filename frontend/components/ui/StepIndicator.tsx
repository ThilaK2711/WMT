import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const LABELS = ['Details', 'Location', 'Verify'];

export function StepIndicator({ total, current }: { total: number; current: number }) {
  const steps = Array.from({ length: total }, (_, i) => i + 1);

  const stepAnimationsRef = useRef<Animated.Value[]>([]);
  if (stepAnimationsRef.current.length !== total) {
    stepAnimationsRef.current = steps.map(
      (_, index) => stepAnimationsRef.current[index] ?? new Animated.Value(0)
    );
  }

  const stepAnimations = stepAnimationsRef.current;
  const activePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    stepAnimations.forEach((anim) => anim.setValue(0));

    Animated.stagger(
      75,
      stepAnimations.map((anim) =>
        Animated.spring(anim, {
          toValue: 1,
          speed: 12,
          bounciness: 6,
          useNativeDriver: true,
        })
      )
    ).start();
  }, [stepAnimations, total]);

  useEffect(() => {
    activePulse.setValue(1);
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(activePulse, {
          toValue: 1.08,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(activePulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [activePulse, current]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center' }}>
      {steps.map((step) => {
        const done = step < current;
        const active = step === current;
        const reveal = stepAnimations[step - 1];
        const circleScale = active
          ? activePulse
          : reveal.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

        return (
          <React.Fragment key={step}>
            {step > 1 && (
              <Animated.View
                className={`flex-1 h-0.5 ${step <= current ? 'bg-blue-700' : 'bg-slate-200'}`}
                style={{
                  marginTop: 18,
                  opacity: reveal,
                  transform: [{ scaleX: reveal }],
                }}
              />
            )}
            <Animated.View
              style={{
                alignItems: 'center',
                width: 64,
                opacity: reveal,
                transform: [
                  {
                    translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }),
                  },
                ],
              }}
            >
              <Animated.View
                className={`w-9 h-9 rounded-full items-center justify-center
                  ${done || active ? 'bg-blue-700' : 'bg-slate-100'}`}
                style={{ transform: [{ scale: circleScale }] }}
              >
                {done ? (
                  <Ionicons name="checkmark" size={18} color="white" />
                ) : (
                  <Text className={`text-sm font-bold ${active ? 'text-white' : 'text-slate-400'}`}>
                    {step}
                  </Text>
                )}
              </Animated.View>
              <Text
                className={`text-xs mt-1 font-medium text-center ${
                  done || active ? 'text-blue-700' : 'text-slate-400'
                }`}
              >
                {LABELS[step - 1]}
              </Text>
            </Animated.View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

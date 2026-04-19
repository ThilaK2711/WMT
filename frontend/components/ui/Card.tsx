import { View, ViewProps } from 'react-native';
export function Card({ children, className = '', ...props }: ViewProps & { className?: string }) {
  return <View className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-4 ${className}`} {...props}>{children}</View>;
}

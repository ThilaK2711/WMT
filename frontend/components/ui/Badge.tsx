import { View, Text } from 'react-native';
import { useThemeStore } from '../../lib/store/useThemeStore';

type Variant = 'submitted'|'under_review'|'assigned'|'awaiting_citizen_details'|'action_taken'|'resolved'|'closed'|'rejected'|'high'|'medium'|'low'|'ai'|'real';
const S_LIGHT: Record<Variant, {bg: string; text: string}> = {
  submitted:                {bg:'bg-slate-100',  text:'text-slate-600'},
  under_review:             {bg:'bg-blue-100',   text:'text-blue-700'},
  assigned:                 {bg:'bg-indigo-100', text:'text-indigo-700'},
  awaiting_citizen_details: {bg:'bg-amber-100',  text:'text-amber-700'},
  action_taken:             {bg:'bg-orange-100', text:'text-orange-700'},
  resolved:                 {bg:'bg-green-100',  text:'text-green-700'},
  closed:                   {bg:'bg-slate-100',  text:'text-slate-500'},
  rejected:                 {bg:'bg-red-100',    text:'text-red-700'},
  high:                     {bg:'bg-red-100',    text:'text-red-700'},
  medium:                   {bg:'bg-amber-100',  text:'text-amber-700'},
  low:                      {bg:'bg-green-100',  text:'text-green-700'},
  ai:                       {bg:'bg-red-100',    text:'text-red-700'},
  real:                     {bg:'bg-green-100',  text:'text-green-700'},
};

const S_DARK: Record<Variant, {bg: string; text: string}> = {
  submitted:                {bg:'bg-slate-700',  text:'text-slate-300'},
  under_review:             {bg:'bg-blue-900',   text:'text-blue-300'},
  assigned:                 {bg:'bg-indigo-900', text:'text-indigo-300'},
  awaiting_citizen_details: {bg:'bg-amber-900',  text:'text-amber-300'},
  action_taken:             {bg:'bg-orange-900', text:'text-orange-300'},
  resolved:                 {bg:'bg-green-900',  text:'text-green-300'},
  closed:                   {bg:'bg-slate-700',  text:'text-slate-400'},
  rejected:                 {bg:'bg-red-900',    text:'text-red-300'},
  high:                     {bg:'bg-red-900',    text:'text-red-300'},
  medium:                   {bg:'bg-amber-900',  text:'text-amber-300'},
  low:                      {bg:'bg-green-900',  text:'text-green-300'},
  ai:                       {bg:'bg-red-900',    text:'text-red-300'},
  real:                     {bg:'bg-green-900',  text:'text-green-300'},
};
const LABELS: Partial<Record<Variant,string>> = {
  submitted:'Submitted', under_review:'Under Review', assigned:'Assigned',
  awaiting_citizen_details:'Awaiting Details', action_taken:'Action Taken',
  resolved:'Resolved', closed:'Closed', rejected:'Rejected',
};
export function Badge({ variant, label }: { variant: Variant; label?: string }) {
  const isDark = useThemeStore((s) => s.isDark);
  const styles = isDark ? S_DARK : S_LIGHT;
  const s = styles[variant] ?? {bg:isDark ? 'bg-slate-700' : 'bg-slate-100', text:isDark ? 'text-slate-300' : 'text-slate-600'};
  return (
    <View className={`self-start px-2.5 py-1 rounded-full ${s.bg}`}>
      <Text className={`text-xs font-medium ${s.text}`}>{label ?? LABELS[variant] ?? variant}</Text>
    </View>
  );
}

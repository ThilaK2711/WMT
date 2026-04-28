# Quick Reference - Converting Screens to Dark Mode

This is a quick reference guide for converting existing light-only screens to support dark mode.

## Pattern 1: Simple Background & Text

### Before (Light Only)
```typescript
<View className="bg-white px-4 py-3">
  <Text className="text-slate-900">Hello</Text>
</View>
```

### After (Dark Mode Support)
```typescript
const isDark = useThemeStore((s) => s.isDark);

<View className={`px-4 py-3 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
  <Text className={isDark ? 'text-slate-100' : 'text-slate-900'}>Hello</Text>
</View>
```

---

## Pattern 2: Bordered Elements

### Before
```typescript
<View className="border border-slate-200 rounded-lg bg-white">
  {children}
</View>
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

<View className={`border rounded-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
  {children}
</View>
```

---

## Pattern 3: Status Colors/Badges

### Before
```typescript
const colors = {
  success: 'bg-green-100',
  error: 'bg-red-100',
  warning: 'bg-yellow-100',
};
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

const colors = isDark ? {
  success: 'bg-green-900',
  error: 'bg-red-900',
  warning: 'bg-yellow-900',
} : {
  success: 'bg-green-100',
  error: 'bg-red-100',
  warning: 'bg-yellow-100',
};
```

---

## Pattern 4: Interactive Elements (Buttons, Pressables)

### Before
```typescript
<TouchableOpacity className="bg-blue-100 rounded-lg px-4 py-2">
  <Text className="text-blue-700">Click me</Text>
</TouchableOpacity>
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

<TouchableOpacity className={`rounded-lg px-4 py-2 ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`}>
  <Text className={isDark ? 'text-blue-400' : 'text-blue-700'}>Click me</Text>
</TouchableOpacity>
```

---

## Pattern 5: Dividers & Separators

### Before
```typescript
<View className="h-px bg-slate-200 w-full" />
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

<View className={`h-px w-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
```

---

## Pattern 6: Icons (Ionicons)

### Before
```typescript
<Ionicons name="bell-outline" size={24} color="#64748b" />
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

<Ionicons 
  name="bell-outline" 
  size={24} 
  color={isDark ? '#9ca3af' : '#64748b'} 
/>
```

---

## Pattern 7: Shadows & Elevations

### Before
```typescript
<View className="shadow-sm bg-white rounded-lg">
  {children}
</View>
```

### After
```typescript
const isDark = useThemeStore((s) => s.isDark);

<View className={`shadow-sm rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
  {children}
</View>
```

---

## Pattern 8: Passing isDark to Child Components

### Before - Single Component
```typescript
export function Card({ children }) {
  return <View className="bg-white">{children}</View>;
}
```

### After - Accept isDark Prop
```typescript
export function Card({ children, isDark }) {
  return (
    <View className={isDark ? 'bg-slate-800' : 'bg-white'}>
      {children}
    </View>
  );
}

// Usage
<Card isDark={isDark}>{children}</Card>
```

---

## Pattern 9: Complex Status Elements

### Before
```typescript
function StatusIndicator({ status }) {
  const styles = {
    pending: 'bg-yellow-50 text-yellow-700',
    complete: 'bg-green-50 text-green-700',
    error: 'bg-red-50 text-red-700',
  };
  
  return <View className={styles[status]}>{status}</View>;
}
```

### After
```typescript
function StatusIndicator({ status, isDark }) {
  const styles = isDark ? {
    pending: 'bg-yellow-900 text-yellow-300',
    complete: 'bg-green-900 text-green-300',
    error: 'bg-red-900 text-red-300',
  } : {
    pending: 'bg-yellow-50 text-yellow-700',
    complete: 'bg-green-50 text-green-700',
    error: 'bg-red-50 text-red-700',
  };
  
  return <View className={styles[status]}>{status}</View>;
}
```

---

## Pattern 10: Conditional Styling (Short Form)

### Quick Dark Mode Ternaries
```typescript
// Text color
className={isDark ? 'text-white' : 'text-black'}

// Background with border
className={`rounded-lg ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}

// Multiple color properties
className={`${isDark ? 'bg-slate-800 text-white border-slate-700' : 'bg-white text-black border-slate-200'} border rounded-lg p-4`}
```

---

## Color Palette Quick Reference

### Grays
```
Light Mode:
- text: #0f172a (slate-900)
- subtle: #94a3b8 (slate-400)
- bg: #f1f5f9 (slate-100)
- border: #e2e8f0 (slate-200)

Dark Mode:
- text: #f1f5f9 (slate-100)
- subtle: #cbd5e1 (slate-300)
- bg: #1f2937 (gray-800)
- border: #374151 (gray-700)
```

### Primary Colors
```
Blue:
- Light: #1d4ed8 (blue-700)
- Dark: #3b82f6 (blue-500)

Green:
- Light: #15803d (green-700)
- Dark: #22c55e (green-500)

Red:
- Light: #b91c1c (red-700)
- Dark: #ef4444 (red-500)
```

---

## Testing Your Dark Mode Updates

```bash
# 1. Run the app
npm run dev

# 2. Open Profile screen
# 3. Toggle dark mode
# 4. Navigate to your updated screen
# 5. Verify all text is readable
# 6. Check colors match the palette
# 7. Test on different screen sizes
```

---

## Common Mistakes to Avoid

❌ **Hardcoding colors** - Always check `isDark` first
```typescript
// ❌ BAD
className="bg-white"

// ✅ GOOD
className={isDark ? 'bg-slate-800' : 'bg-white'}
```

❌ **Forgetting to import** - Always import the store
```typescript
// ❌ BAD - forget import
const isDark = useThemeStore(...) // Error!

// ✅ GOOD
import { useThemeStore } from '../../lib/store/useThemeStore';
```

❌ **Not passing isDark to children** - Pass it down
```typescript
// ❌ BAD - child doesn't know about dark mode
<Card>{children}</Card>

// ✅ GOOD
<Card isDark={isDark}>{children}</Card>
```

❌ **Using wrong color contrast** - Check readability
```typescript
// ❌ BAD - low contrast
className="text-slate-400 bg-slate-500"

// ✅ GOOD - good contrast
className={isDark ? 'text-slate-200 bg-slate-800' : 'text-slate-600 bg-slate-100'}
```

---

## Need Help?

- **Full guide**: See `DARK_MODE_GUIDE.md`
- **Examples**: Check `app/(app)/index.tsx` (updated home page)
- **Components**: Look at `components/ui/` folder
- **Testing**: Use Profile screen theme toggle

That's it! Follow these patterns and you'll have dark mode working across your entire app. 🌙

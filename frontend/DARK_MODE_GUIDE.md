# Dark Mode Implementation Guide

## Overview
Your GovConnect Mobile app now has full dark mode support. Users can toggle between light and dark themes, and their preference is persisted across app sessions.

## Features

✅ **Full Dark Mode Support** - All UI components updated
✅ **Persistent User Preference** - Theme preference saved to AsyncStorage
✅ **Easy Toggle** - Simple theme toggle component
✅ **Consistent Design** - Dark colors carefully chosen for readability

## How Dark Mode Works

### Theme Store
The theme is managed using Zustand store at `lib/store/useThemeStore.ts`:

```typescript
import { useThemeStore } from '../../lib/store/useThemeStore';

// Inside your component
const isDark = useThemeStore((s) => s.isDark);
const toggleTheme = useThemeStore((s) => s.toggleTheme);
```

### Updated UI Components
All components in `components/ui/` now support dark mode:
- **Button** - Primary, outline, and ghost variants
- **Card** - Dark background with proper borders
- **Input** - Dark text input with proper contrast
- **Badge** - Status badges with dark theme colors
- **Select** - Dropdown with dark mode modal
- **ThemeToggle** - New theme toggle switch component

## Adding Dark Mode to Your Pages

### Step 1: Import the Theme Store
```typescript
import { useThemeStore } from '../../lib/store/useThemeStore';
```

### Step 2: Get the Dark Mode State
```typescript
const isDark = useThemeStore((s) => s.isDark);
```

### Step 3: Apply Dark Classes to Components
Use Tailwind's dark mode utilities:

```typescript
// Light background, dark in dark mode
<View className="bg-white dark:bg-slate-800">
  <Text className="text-slate-900 dark:text-slate-100">Content</Text>
</View>

// With colors
<View className={`bg-slate-100 ${isDark ? 'dark:bg-slate-700' : ''}`}>
  {/* Or using ternary for more control */}
  <Text className={isDark ? 'text-slate-100' : 'text-slate-900'}>
    Dynamic content
  </Text>
</View>
```

## Dark Mode Color Palette

### Backgrounds
- **Light**: `#ffffff` (white)
- **Dark**: `#1a1a1a` (almost black)
- **Dark Secondary**: `#2d2d2d` (dark gray)
- **Dark Tertiary**: `#3a3a3a` (lighter dark gray)

### Text
- **Light**: `#000000` (black)
- **Light Secondary**: `#64748b` (gray)
- **Dark**: `#ffffff` (white)
- **Dark Secondary**: `#d1d5db` (light gray)

### Borders
- **Light**: `#e2e8f0` (light gray)
- **Dark**: `#404040` (dark gray)

## Using ThemeToggle Component

Add the theme toggle to your profile or settings screen:

```typescript
import { ThemeToggle } from '../../components/ui/ThemeToggle';

export default function SettingsScreen() {
  return (
    <ScrollView>
      <View className="p-4">
        <ThemeToggle />
      </View>
    </ScrollView>
  );
}
```

## Example: Updating a Page for Dark Mode

**Before:**
```typescript
<View className="bg-slate-50 p-4">
  <Text className="text-slate-900">Hello</Text>
</View>
```

**After:**
```typescript
const isDark = useThemeStore((s) => s.isDark);

<View className={`p-4 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
  <Text className={isDark ? 'text-slate-100' : 'text-slate-900'}>Hello</Text>
</View>
```

## Tailwind Dark Mode in Classes

The app uses Tailwind's class-based dark mode. Use these patterns:

```typescript
// Automatic dark variants
className="bg-white dark:bg-slate-800"
className="text-slate-900 dark:text-slate-100"
className="border border-slate-200 dark:border-slate-700"

// Conditional
className={isDark ? 'bg-slate-800' : 'bg-white'}
```

## Status Indicators in Dark Mode

Update status-related displays (badges, cards showing status):

**Light Mode**: Light backgrounds with dark text
**Dark Mode**: Dark backgrounds with light text

Example from Badge component:
```typescript
const S_LIGHT = { submitted: {bg:'bg-slate-100', text:'text-slate-600'} };
const S_DARK = { submitted: {bg:'bg-slate-700', text:'text-slate-300'} };
const styles = isDark ? S_DARK : S_LIGHT;
```

## Testing Dark Mode

1. Open the app
2. Navigate to Profile screen
3. Tap the Theme Toggle (Moon/Sun icon)
4. Theme updates immediately
5. Close and reopen app - theme preference persists

## Troubleshooting

**Components not respecting dark mode?**
- Ensure `useThemeStore` is imported
- Check that the component uses `isDark` variable
- Verify Tailwind classes follow dark mode syntax

**Colors not contrasting well?**
- Use the provided color palette
- Ensure text color changes with background
- Test readability on actual devices

**Theme not persisting?**
- Verify AsyncStorage is installed: `npm install @react-native-async-storage/async-storage`
- Check that zustand middleware is properly configured

## Implementation Checklist

- [ ] Import `useThemeStore` in pages that need dark mode
- [ ] Add dark mode classes to all UI elements
- [ ] Test all pages in both light and dark modes
- [ ] Add `ThemeToggle` to settings/profile screen
- [ ] Verify theme persists after app restart
- [ ] Test on multiple devices/screen sizes

## Future Enhancements

- [ ] System theme detection (auto dark mode based on device settings)
- [ ] Scheduled theme switching (dark mode after sunset)
- [ ] Custom theme colors
- [ ] Different color schemes/themes (blue, purple, green, etc.)

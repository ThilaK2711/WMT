# Dark Mode Setup Checklist

## Required Dependencies
Your dark mode implementation requires these packages. They should already be installed, but verify with:

```bash
npm list @react-native-async-storage/async-storage zustand date-fns
```

### If any are missing, install with:
```bash
npm install @react-native-async-storage/async-storage zustand date-fns
```

## Installation Steps

1. **Verify dependencies** (run in `frontend/` directory):
   ```bash
   npm install
   ```

2. **Clear cache and rebuild** (if you encounter issues):
   ```bash
   # For Expo
   npx expo start --clear
   
   # For React Native
   npm start -- --reset-cache
   ```

## Testing Dark Mode

1. Run your app:
   ```bash
   npm run dev    # or npx expo start
   ```

2. Navigate to Profile screen
3. Tap the "Dark Mode" toggle (sun/moon icon)
4. Watch as the entire app switches to dark theme
5. Close and reopen the app - your preference is saved!

## What Has Been Updated

✅ **Updated Files:**
- `frontend/tailwind.config.js` - Added dark mode configuration
- `frontend/app/_layout.tsx` - Root layout now supports dark mode
- `frontend/app/(app)/profile.tsx` - Added theme toggle and dark styling
- `frontend/components/ui/Button.tsx` - Dark mode support
- `frontend/components/ui/Card.tsx` - Dark mode support
- `frontend/components/ui/Input.tsx` - Dark mode support
- `frontend/components/ui/Badge.tsx` - Dark mode support
- `frontend/components/ui/Select.tsx` - Dark mode support

✅ **New Files Created:**
- `frontend/lib/store/useThemeStore.ts` - Theme state management
- `frontend/components/ui/ThemeToggle.tsx` - Theme toggle component
- `frontend/DARK_MODE_GUIDE.md` - Complete implementation guide

## Next Steps - Update Remaining Pages

To get dark mode working on all pages, follow this pattern:

```typescript
import { useThemeStore } from '../../lib/store/useThemeStore';

export default function YourScreen() {
  const isDark = useThemeStore((s) => s.isDark);
  
  return (
    <View className={`bg-white ${isDark ? 'dark:bg-slate-900' : ''}`}>
      <Text className={isDark ? 'text-white' : 'text-black'}>
        Your content
      </Text>
    </View>
  );
}
```

### Priority Pages to Update:
1. `app/(app)/index.tsx` - Home page
2. `app/(auth)/login.tsx` - Login page (update LinearGradient colors)
3. `app/(app)/complaints/` - Complaint screens
4. Any other custom screens

## Troubleshooting

**Q: Dark mode not working?**
A: Make sure:
- You've run `npm install` to install dependencies
- App is restarted after changes
- Theme store is properly imported in components

**Q: Colors not looking right?**
A: Check that you're using the color palette from DARK_MODE_GUIDE.md

**Q: Theme not persisting?**
A: Verify AsyncStorage is properly installed and working

## Support

For detailed information, see: `frontend/DARK_MODE_GUIDE.md`

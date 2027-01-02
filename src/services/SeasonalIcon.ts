export const CHRISTMAS_ICON = 'Christmas';

// 1 to 29 December. The icon is checked when the app opens, so it changes the next time the app is used.
export const isChristmasSeason = (now: Date): boolean => now.getMonth() === 11 && now.getDate() <= 29;

export const wantedIcon = (now: Date): string | null => (isChristmasSeason(now) ? CHRISTMAS_ICON : null);

type IconModule = typeof import('expo-alternate-app-icons');

// iOS shows its own "You have changed the icon" notice, so the icon is only touched when it is not already right.
export async function applySeasonalIcon(now: Date = new Date()): Promise<void> {
  try {
    const icons = require('expo-alternate-app-icons') as IconModule;
    if (!icons.supportsAlternateIcons) return;
    const wanted = wantedIcon(now);
    if ((icons.getAppIconName() ?? null) === wanted) return;
    await icons.setAlternateAppIcon(wanted);
  } catch {
    // Build without the native module, or the system refused: keep the current icon.
  }
}

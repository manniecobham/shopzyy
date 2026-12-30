// All of January, from 00:00 on the 1st. Checked each time the splash screen opens.
// EXPO_PUBLIC_FORCE_NEW_YEAR=1 previews it in development builds only (__DEV__ is false in release builds).
export const isNewYearSeason = (now: Date): boolean =>
  now.getMonth() === 0 || (__DEV__ && process.env.EXPO_PUBLIC_FORCE_NEW_YEAR === '1');

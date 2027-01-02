// The recap for a year is on show from 25 November that year until 30 January the year after.
export function recapYear(now: Date): number | null {
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 10 && d >= 25) return now.getFullYear();
  if (m === 11) return now.getFullYear();
  if (m === 0 && d <= 30) return now.getFullYear() - 1;
  return null;
}

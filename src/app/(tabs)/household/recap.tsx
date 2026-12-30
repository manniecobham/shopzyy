import { Stack, useLocalSearchParams } from 'expo-router';
import { RecapScreen } from '../../../features/insights/RecapScreen';
import { useAppState, useStoreVersion } from '../../../runtime/RuntimeProvider';

export default function RecapRoute() {
  const runtime = useAppState();
  useStoreVersion();
  const { year } = useLocalSearchParams<{ year?: string }>();
  const household = runtime.currentHousehold;
  if (!household) return null;
  return (
    <>
      <Stack.Screen options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
      <RecapScreen key={household.id} household={household} year={Number(year) || new Date().getFullYear()} />
    </>
  );
}

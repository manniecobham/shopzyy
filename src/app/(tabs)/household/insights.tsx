import { InsightsScreen } from '../../../features/insights/InsightsScreen';
import { useAppState, useStoreVersion } from '../../../runtime/RuntimeProvider';

export default function InsightsTab() {
  const runtime = useAppState();
  useStoreVersion();
  const household = runtime.currentHousehold;
  return household ? <InsightsScreen key={household.id} household={household} /> : null;
}

import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Glyph } from '../../components/Glyph';
import { t } from '../../i18n';
import { useRuntime } from '../../runtime/RuntimeProvider';
import { StorageKeys } from '../../services/storageKeys';
import { RecapModal, useRecapYear } from './RecapScreen';

export function RecapBanner() {
  const year = useRecapYear();
  const { prefs } = useRuntime();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(() => prefs.getString(StorageKeys.recapSeenYear));
  if (year === null || (seen === String(year) && !open)) return null;
  const close = () => { prefs.setString(StorageKeys.recapSeenYear, String(year)); setSeen(String(year)); setOpen(false); };
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={s.wrap}>
        <LinearGradient colors={['#5E5CE6', '#BF5AF2']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.banner}>
          <Text style={{ fontSize: 28 }}>🎉</Text>
          <Text style={s.text}>
            <Text style={s.title}>{`${t('Your {year} recap is ready', { year })}\n`}</Text>
            {t('See how your year in shopping went.')}
          </Text>
          <Glyph name="chevron.right" size={16} color="#fff" />
        </LinearGradient>
      </Pressable>
      {open ? <RecapModal year={year} onClose={close} /> : null}
    </>
  );
}

const s = StyleSheet.create({
  wrap: { marginHorizontal: 16, marginTop: 12 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
  text: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.9)' },
  title: { fontSize: 16, fontWeight: '800', color: '#fff' },
});

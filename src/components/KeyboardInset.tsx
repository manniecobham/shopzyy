import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import { keyboardOverlap } from '../lib/keyboardOverlap';

// Android with edge-to-edge does not always resize the window for the keyboard, and the stock avoiding view
// guesses from coordinates relative to its parent. This measures where the view really is on screen.
export function KeyboardInset({ children }: { children: ReactNode }) {
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const measure = (keyboardTop: number) => frame.current?.measureInWindow((_x, y, _w, h) => setInset(keyboardOverlap(y, h, keyboardTop)));
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      measure(e.endCoordinates.screenY);
      setTimeout(() => measure(e.endCoordinates.screenY), 150);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => setInset(0));
    return () => { show.remove(); hide.remove(); };
  }, []);

  return (
    <View ref={frame} collapsable={false} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingBottom: inset }}>{children}</View>
    </View>
  );
}

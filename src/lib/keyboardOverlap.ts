// How far the bottom of a view reaches below the top of the keyboard. Zero when the window was already resized for it.
export const keyboardOverlap = (viewY: number, viewHeight: number, keyboardTop: number): number =>
  keyboardTop > 0 ? Math.max(0, Math.round(viewY + viewHeight - keyboardTop)) : 0;

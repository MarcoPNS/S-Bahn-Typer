/**
 * Picks a readable text color for a given background fill.
 *
 * S-Bahn line colors come from the real network and vary wildly in lightness
 * (S4 amber sits next to S3 violet), so a single white foreground fails
 * contrast on the lighter ones. This returns whichever of white or the
 * project's ink color has the higher contrast, only settling for white when
 * it actually clears WCAG AA for the small sizes these labels use.
 */

const WHITE = { r: 255, g: 255, b: 255 };
const INK = { r: 26, g: 26, b: 26 }; // --foreground

export function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function relativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickTextOn(backgroundHex: string): string {
  const bg = parseHex(backgroundHex);
  if (!bg) return '#ffffff';
  const onWhite = contrast(bg, WHITE);
  const onInk = contrast(bg, INK);
  if (onWhite >= 4.5 && onWhite >= onInk) return '#ffffff';
  if (onInk >= 4.5) return '#1a1a1a';
  return onWhite >= onInk ? '#ffffff' : '#1a1a1a';
}

/**
 * Convert an emoji string into a Twemoji-compatible SVG URL.
 *
 * This uses the public Twemoji CDN. It does not require any runtime library,
 * just basic code point handling.
 */
export function getEmojiImageUrl(emoji: string): string | null {
  if (!emoji) return null;

  const codePoints: string[] = [];

  // Spread into iterable of Unicode code points
  for (const char of [...emoji.trim()]) {
    const cp = char.codePointAt(0);
    if (cp !== undefined) {
      codePoints.push(cp.toString(16));
    }
  }

  if (codePoints.length === 0) {
    return null;
  }

  const id = codePoints.join("-");

  // Twemoji SVG CDN
  return `https://twemoji.maxcdn.com/v/latest/svg/${id}.svg`;
}

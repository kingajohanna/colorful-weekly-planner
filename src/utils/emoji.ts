/**
 * Simple in-memory cache so we don't re-render the same emoji to canvas.
 */
const emojiCache = new Map<string, string>();

/**
 * Convert an emoji string into an image URL that will render and print reliably.
 *
 * Preference:
 * - On Apple devices (and any browser with color emoji fonts), we first try to
 *   render to an offscreen canvas using Apple-style emoji fonts, then return
 *   a data: URL. This preserves the native emoji look in both preview and PDF.
 * - If canvas is not available (or something fails), we fall back to a
 *   Twemoji SVG URL from the public CDN.
 */
export function getEmojiImageUrl(emoji: string): string | null {
  const trimmed = emoji?.trim();
  if (!trimmed) return null;

  const cached = emojiCache.get(trimmed);
  if (cached) return cached;

  try {
    if (typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      // Slightly larger canvas with smaller font so tall emojis don't get clipped
      const size = 120;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.clearRect(0, 0, size, size);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fontSize = size * 0.85;
        ctx.font = `${fontSize}px "Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji",system-ui,sans-serif`;
        // Nudge down a bit to keep tops from touching the edge
        const centerY = size / 2 + size * 0.05;
        ctx.fillText(trimmed, size / 2, centerY);

        const url = canvas.toDataURL("image/png");
        emojiCache.set(trimmed, url);
        return url;
      }
    }
  } catch {
    // Ignore and fall through to Twemoji.
  }

  // Fallback: Twemoji SVG from CDN (non-Apple style, but reliable).
  const codePoints: string[] = [];
  for (const char of [...trimmed]) {
    const cp = char.codePointAt(0);
    if (cp !== undefined) {
      codePoints.push(cp.toString(16));
    }
  }

  if (codePoints.length === 0) {
    return null;
  }

  const id = codePoints.join("-");
  const url = `https://twemoji.maxcdn.com/v/latest/svg/${id}.svg`;
  emojiCache.set(trimmed, url);
  return url;
}
